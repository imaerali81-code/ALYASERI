import { connection } from "next/server";
import { NextResponse } from "next/server";
import pool from "@/lib/db";
import {
  requireFounder,
  AuthorizationError,
} from "@/lib/session";


export async function GET() {
  await connection();
  try {
    await requireFounder();

    const result = await pool.query(`
      SELECT
        (SELECT COUNT(*) FROM users) AS total_users,
        (SELECT COUNT(*) FROM users WHERE is_active = TRUE) AS active_users,
        (SELECT COUNT(*) FROM agent_applications WHERE status = 'pending') AS pending_applications,
        (SELECT COUNT(*) FROM agent_profiles WHERE status = 'approved') AS approved_agents,
        (SELECT COUNT(*) FROM agent_profiles WHERE status = 'approved' AND agent_type = 'master') AS master_agents,
        (SELECT COUNT(*) FROM agent_profiles WHERE status = 'approved' AND agent_type = 'sub_agent') AS sub_agents,
        (SELECT COUNT(*) FROM agent_profiles WHERE status = 'approved' AND agent_type = 'merchant') AS merchants
    `);

    return NextResponse.json(
      {
        success: true,
        overview: result.rows[0],
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  } catch (error: unknown) {
    if (error instanceof AuthorizationError) {
      return NextResponse.json(
        { success: false, message: "غير مصرح لك بالوصول." },
        { status: error.status }
      );
    }

    console.error("Founder overview API error:", error);

    return NextResponse.json(
      { success: false, message: "تعذر تحميل إحصائيات المؤسس." },
      { status: 500 }
    );
  }
}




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
        a.id,
        a.applicant_user_id,
        u.full_name,
        u.phone,
        a.requested_type,
        a.parent_agent_id,
        a.business_name,
        a.country_code,
        a.region,
        a.contact_phone,
        a.application_note,
        a.status,
        a.created_at
      FROM agent_applications a
      INNER JOIN users u
        ON u.id = a.applicant_user_id
      WHERE a.status = 'pending'
      ORDER BY a.created_at ASC
    `);

    return NextResponse.json(
      {
        success: true,
        applications: result.rows,
        total: result.rows.length,
      },
      {
        status: 200,
        headers: { "Cache-Control": "no-store, max-age=0" },
      }
    );
  } catch (error: unknown) {
    if (error instanceof AuthorizationError) {
      return NextResponse.json(
        { success: false, message: "غير مصرح لك بالوصول." },
        { status: error.status }
      );
    }

    console.error("Founder applications API error:", error);

    return NextResponse.json(
      { success: false, message: "تعذر تحميل طلبات الانضمام." },
      { status: 500 }
    );
  }
}



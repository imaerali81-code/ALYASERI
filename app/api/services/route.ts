import { connection, NextResponse } from "next/server";
import pool from "@/lib/db";

export async function GET() {
  await connection();

  try {
    const result = await pool.query(`
      SELECT id, name, description, price
      FROM services
      WHERE is_active = TRUE
      ORDER BY id DESC
    `);

    return NextResponse.json(
      { success: true, services: result.rows },
      { headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch (error) {
    console.error("Public services API error:", error);
    return NextResponse.json(
      { success: false, message: "تعذر تحميل الخدمات حالياً." },
      { status: 500 }
    );
  }
}

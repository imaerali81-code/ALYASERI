import { NextResponse } from "next/server";
import pool from "@/lib/db";

export async function GET() {
  try {
    const result = await pool.query(
      "SELECT current_database() AS database, NOW() AS server_time"
    );

    return NextResponse.json({
      status: "ok",
      project: "ALYASERI",
      database: "connected",
      details: result.rows[0],
    });
  } catch {
    return NextResponse.json(
      {
        status: "error",
        project: "ALYASERI",
        database: "disconnected",
      },
      { status: 503 }
    );
  }
}

import { connection, NextResponse } from "next/server";
import pool from "@/lib/db";
import { requireFounder, AuthorizationError } from "@/lib/session";

export async function GET() {
  await connection();

  try {
    await requireFounder();

    const result = await pool.query(`
      SELECT id, name, description, price, is_active, created_at
      FROM services
      ORDER BY id DESC
    `);

    return NextResponse.json(
      { success: true, services: result.rows },
      { headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch (error: unknown) {
    if (error instanceof AuthorizationError) {
      return NextResponse.json(
        { success: false, message: "غير مصرح لك بالوصول." },
        { status: error.status }
      );
    }

    console.error("Founder services GET:", error);
    return NextResponse.json(
      { success: false, message: "تعذر تحميل الخدمات." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  await connection();

  try {
    await requireFounder();

    const body = await request.json();
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const description =
      typeof body.description === "string" ? body.description.trim() : "";
    const price = Number(body.price);

    if (!name || name.length > 150) {
      return NextResponse.json(
        { success: false, message: "أدخل اسماً صحيحاً للخدمة." },
        { status: 400 }
      );
    }

    if (!Number.isFinite(price) || price < 0) {
      return NextResponse.json(
        { success: false, message: "السعر غير صحيح." },
        { status: 400 }
      );
    }

    const result = await pool.query(
      `INSERT INTO services (name, description, price, is_active)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, description, price, is_active, created_at`,
      [name, description || null, price, body.is_active !== false]
    );

    return NextResponse.json(
      { success: true, service: result.rows[0] },
      { status: 201 }
    );
  } catch (error: unknown) {
    if (error instanceof AuthorizationError) {
      return NextResponse.json(
        { success: false, message: "غير مصرح لك بالوصول." },
        { status: error.status }
      );
    }

    console.error("Founder services POST:", error);
    return NextResponse.json(
      { success: false, message: "تعذرت إضافة الخدمة." },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from "next/server";
import { hash } from "bcryptjs";
import { z } from "zod";
import pool from "@/lib/db";


const registerSchema = z.object({
  fullName: z.string().trim().min(3).max(150),
  phone: z.string().trim().min(7).max(30),
  email: z.union([z.string().trim().email().max(255), z.literal("")]).optional(),
  password: z.string().min(10).max(128),
});

export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json();
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: "بيانات التسجيل غير صحيحة." },
        { status: 400 }
      );
    }

    const { fullName, phone, email, password } = parsed.data;
    const normalizedEmail = email?.trim() ? email.trim().toLowerCase() : null;

    const passwordHash = await hash(password, 12);

    const result = await pool.query(
      `INSERT INTO users (full_name, phone, email, password_hash, role)
       VALUES ($1, $2, $3, $4, 'customer')
       RETURNING id, full_name, phone, email, role, created_at`,
      [fullName, phone, normalizedEmail, passwordHash]
    );

    return NextResponse.json(
      {
        success: true,
        message: "تم إنشاء الحساب بنجاح.",
        user: result.rows[0],
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    const dbError = error as { code?: string };

    if (dbError.code === "23505") {
      return NextResponse.json(
        { success: false, message: "رقم الهاتف أو البريد الإلكتروني مستخدم مسبقاً." },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { success: false, message: "تعذر إنشاء الحساب حالياً." },
      { status: 500 }
    );
  }
}


import { NextRequest, NextResponse } from "next/server";
import { compare } from "bcryptjs";
import pool from "@/lib/db";
import { createSessionToken } from "@/lib/auth";
import { z } from "zod";

const loginSchema = z.object({
  phone: z.string().trim().min(7).max(30),
  password: z.string().min(1).max(128),
});

export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json();
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: "بيانات الدخول غير صحيحة." },
        { status: 400 }
      );
    }

    const { phone, password } = parsed.data;

    const result = await pool.query(
      `SELECT id, full_name, phone, password_hash, is_active
       FROM users
       WHERE phone = $1
       LIMIT 1`,
      [phone]
    );

    if (result.rows.length === 0 || !result.rows[0].is_active) {
      return NextResponse.json(
        { success: false, message: "رقم الهاتف أو كلمة المرور غير صحيحة." },
        { status: 401 }
      );
    }

    const user = result.rows[0];
    const passwordMatches = await compare(password, user.password_hash);

    if (!passwordMatches) {
      return NextResponse.json(
        { success: false, message: "رقم الهاتف أو كلمة المرور غير صحيحة." },
        { status: 401 }
      );
    }

    const token = await createSessionToken(String(user.id));

    const response = NextResponse.json({
      success: true,
      message: "تم تسجيل الدخول بنجاح.",
      user: {
        id: user.id,
        fullName: user.full_name,
        phone: user.phone,
      },
    });

    response.cookies.set("alyaseri_session", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error) {
    console.error("LOGIN_ROUTE_ERROR:", error);

    return NextResponse.json(
      { success: false, message: "تعذر تسجيل الدخول حالياً." },
      { status: 500 }
    );
  }
}

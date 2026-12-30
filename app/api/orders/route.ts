import { connection, NextResponse } from "next/server";
import pool from "@/lib/db";
import { AuthorizationError, getCurrentUser } from "@/lib/session";

export async function GET() {
  await connection();

  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "يرجى تسجيل الدخول." },
        { status: 401 }
      );
    }

    const result = await pool.query(
      `SELECT
         o.id,
         o.service_id,
         s.name AS service_name,
         o.amount,
         o.status,
         o.created_at
       FROM orders o
       INNER JOIN services s ON s.id = o.service_id
       WHERE o.user_id = $1
       ORDER BY o.created_at DESC, o.id DESC`,
      [user.id]
    );

    return NextResponse.json(
      { success: true, orders: result.rows },
      { headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch (error) {
    console.error("Customer orders GET:", error);
    return NextResponse.json(
      { success: false, message: "تعذر تحميل الطلبات." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  await connection();

  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "يرجى تسجيل الدخول." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const serviceId = Number(body.serviceId);

    if (!Number.isSafeInteger(serviceId) || serviceId <= 0) {
      return NextResponse.json(
        { success: false, message: "الخدمة المحددة غير صحيحة." },
        { status: 400 }
      );
    }

    const service = await pool.query(
      `SELECT id, price
       FROM services
       WHERE id = $1 AND is_active = TRUE
       LIMIT 1`,
      [serviceId]
    );

    if (service.rows.length !== 1) {
      return NextResponse.json(
        { success: false, message: "الخدمة غير متاحة حالياً." },
        { status: 404 }
      );
    }

    const amount = service.rows[0].price;

    const result = await pool.query(
      `INSERT INTO orders (user_id, service_id, amount, status)
       VALUES ($1, $2, $3, 'pending')
       RETURNING id, service_id, amount, status, created_at`,
      [user.id, serviceId, amount]
    );

    return NextResponse.json(
      {
        success: true,
        message: "تم تسجيل طلبك بنجاح، وهو قيد المراجعة.",
        order: result.rows[0]
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    if (error instanceof AuthorizationError) {
      return NextResponse.json(
        { success: false, message: "غير مصرح لك." },
        { status: error.status }
      );
    }

    console.error("Customer orders POST:", error);
    return NextResponse.json(
      { success: false, message: "تعذر تسجيل الطلب." },
      { status: 500 }
    );
  }
}

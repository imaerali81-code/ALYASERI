import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import pool from "@/lib/db";
import { getCurrentUser } from "@/lib/session";

const applicationSchema = z.object({
  requestedType: z.enum(["master", "sub_agent", "merchant"]),
  parentAgentId: z.string().regex(/^[0-9]+$/).optional().nullable(),
  businessName: z.string().trim().max(150).optional().nullable(),
  countryCode: z.string().trim().regex(/^[A-Za-z]{2,3}$/).default("IQ"),
  region: z.string().trim().max(120).optional().nullable(),
  contactPhone: z.string().trim().max(30).optional().nullable(),
  applicationNote: z.string().trim().max(1000).optional().nullable(),
});

export async function POST(request: NextRequest) {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    return NextResponse.json(
      { success: false, message: "يجب تسجيل الدخول أولاً." },
      { status: 401 }
    );
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, message: "صيغة الطلب غير صحيحة." },
      { status: 400 }
    );
  }

  const parsed = applicationSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { success: false, message: "يرجى مراجعة بيانات الطلب." },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const parentAgentId = data.parentAgentId || null;

  if (data.requestedType === "master" && parentAgentId) {
    return NextResponse.json(
      { success: false, message: "طلب الوكيل الرئيسي لا يحتاج وكيلاً أباً." },
      { status: 400 }
    );
  }

  if (data.requestedType === "sub_agent" && !parentAgentId) {
    return NextResponse.json(
      { success: false, message: "يجب تحديد الوكيل الرئيسي." },
      { status: 400 }
    );
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const userResult = await client.query(
      `SELECT id, is_active
       FROM users
       WHERE id = $1
       FOR UPDATE`,
      [currentUser.id]
    );

    if (
      userResult.rows.length === 0 ||
      !userResult.rows[0].is_active
    ) {
      await client.query("ROLLBACK");

      return NextResponse.json(
        { success: false, message: "الحساب غير نشط." },
        { status: 403 }
      );
    }

    const profileResult = await client.query(
      `SELECT id
       FROM agent_profiles
       WHERE user_id = $1
       LIMIT 1`,
      [currentUser.id]
    );

    if (profileResult.rows.length > 0) {
      await client.query("ROLLBACK");

      return NextResponse.json(
        { success: false, message: "لديك ملف وكيل مسجل بالفعل." },
        { status: 409 }
      );
    }

    const pendingResult = await client.query(
      `SELECT id
       FROM agent_applications
       WHERE applicant_user_id = $1
         AND status = 'pending'
       LIMIT 1`,
      [currentUser.id]
    );

    if (pendingResult.rows.length > 0) {
      await client.query("ROLLBACK");

      return NextResponse.json(
        { success: false, message: "لديك طلب انضمام قيد المراجعة بالفعل." },
        { status: 409 }
      );
    }

    const insertResult = await client.query(
      `INSERT INTO agent_applications (
        applicant_user_id,
        requested_type,
        parent_agent_id,
        business_name,
        country_code,
        region,
        contact_phone,
        application_note,
        status,
        created_at,
        updated_at
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'pending', NOW(), NOW())
      RETURNING id, requested_type, status, created_at`,
      [
        currentUser.id,
        data.requestedType,
        parentAgentId,
        data.businessName || null,
        data.countryCode.toUpperCase(),
        data.region || null,
        data.contactPhone || null,
        data.applicationNote || null,
      ]
    );

    const application = insertResult.rows[0];

    await client.query(
      `INSERT INTO audit_logs (
        actor_user_id,
        action,
        entity_type,
        entity_id,
        details
      )
      VALUES ($1, $2, $3, $4, $5::jsonb)`,
      [
        currentUser.id,
        "agent_application.created",
        "agent_application",
        String(application.id),
        JSON.stringify({
          requestedType: application.requested_type,
        }),
      ]
    );

    await client.query("COMMIT");

    return NextResponse.json(
      {
        success: true,
        message: "تم استلام طلبك بنجاح، وهو الآن قيد المراجعة.",
        application: {
          id: String(application.id),
          requestedType: application.requested_type,
          status: application.status,
          createdAt: application.created_at,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);

    const databaseError = error as { code?: string };

    if (databaseError.code === "23505") {
      return NextResponse.json(
        { success: false, message: "لديك طلب قيد المراجعة أو سجل وكيل موجود." },
        { status: 409 }
      );
    }

    if (
      databaseError.code === "23503" ||
      databaseError.code === "23514"
    ) {
      return NextResponse.json(
        { success: false, message: "بيانات الوكيل الرئيسي أو نوع الطلب غير صالح." },
        { status: 400 }
      );
    }

    console.error("Agent application creation failed:", error);

    return NextResponse.json(
      { success: false, message: "تعذر إرسال طلب الانضمام حالياً." },
      { status: 500 }
    );
  } finally {
    client.release();
  }
}

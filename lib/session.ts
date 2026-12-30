import { cookies } from "next/headers";
import pool from "@/lib/db";
import { verifySessionToken } from "@/lib/auth";

export type CurrentUser = {
  id: string;
  fullName: string;
  phone: string;
  role: string;
  isActive: boolean;
};

export class AuthorizationError extends Error {
  status: 401 | 403;

  constructor(status: 401 | 403, message: string) {
    super(message);
    this.name = "AuthorizationError";
    this.status = status;
  }
}

export async function getCurrentUser(): Promise<CurrentUser | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("alyaseri_session")?.value;

    if (!token) {
      return null;
    }

    const session = await verifySessionToken(token);

    if (!session) {
      return null;
    }

    const result = await pool.query(
      `SELECT id, full_name, phone, role, is_active
       FROM users
       WHERE id = $1
       LIMIT 1`,
      [session.userId]
    );

    if (result.rows.length !== 1) {
      return null;
    }

    const user = result.rows[0];

    if (!user.is_active) {
      return null;
    }

    return {
      id: String(user.id),
      fullName: user.full_name,
      phone: user.phone,
      role: user.role,
      isActive: user.is_active,
    };
  } catch (error) {
    console.error("Session verification failed:", error);
    return null;
  }
}

export async function requireRole(
  ...allowedRoles: string[]
): Promise<CurrentUser> {
  const user = await getCurrentUser();

  if (!user) {
    throw new AuthorizationError(401, "Authentication required.");
  }

  if (!allowedRoles.includes(user.role)) {
    throw new AuthorizationError(403, "Access denied.");
  }

  return user;
}

export async function requireFounder(): Promise<CurrentUser> {
  return requireRole("founder");
}

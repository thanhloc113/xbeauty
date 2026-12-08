export const runtime = "nodejs";

import { sql } from "@/lib/db";
import { cookies, headers } from "next/headers";
import crypto from "crypto";
import {
  authenticateAdminCredentials,
  createAdminSession,
} from "@/lib/auth/admin-login.mjs";
import {
  INVALID_ADMIN_CREDENTIALS,
  isValidAdminLoginInput,
} from "@/lib/auth/admin-password.mjs";
import {
  ADMIN_SESSION_COOKIE_NAME,
  createAdminSessionExpiresAt,
  getAdminSessionCookieOptions,
} from "@/lib/auth/admin-session-cookie.mjs"
import { isSameOriginRequest } from "@/lib/auth/admin-sessions.mjs"

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export async function POST(req: Request) {
  if (!isSameOriginRequest(req)) {
    return Response.json({ error: "Forbidden" }, { status: 403 })
  }

  try {
    let payload: unknown;
    try {
      payload = await req.json();
    } catch {
      return Response.json(INVALID_ADMIN_CREDENTIALS, { status: 401 });
    }

    if (!isRecord(payload)) {
      return Response.json(INVALID_ADMIN_CREDENTIALS, { status: 401 });
    }

    const username = payload.username;
    const password = payload.password;
    const deviceId =
      typeof payload.deviceId === "string" ? payload.deviceId : "";

    if (
      typeof username !== "string" ||
      typeof password !== "string" ||
      !isValidAdminLoginInput(username, password)
    ) {
      return Response.json(INVALID_ADMIN_CREDENTIALS, { status: 401 });
    }

    const admin = await authenticateAdminCredentials(sql, username, password);
    if (!admin) {
      return Response.json(INVALID_ADMIN_CREDENTIALS, { status: 401 });
    }

    const sessionToken = crypto.randomUUID();

    const headerList = await headers();
    const userAgent = headerList.get("user-agent") || "unknown";
    const ip = headerList.get("x-forwarded-for") || "unknown";
    const expires = createAdminSessionExpiresAt()

    await createAdminSession(sql, {
      username: admin.username,
      sessionToken,
      deviceId,
      userAgent,
      ipAddress: ip,
      expiresAt: expires,
    });

    const cookieStore = await cookies();
    cookieStore.set(
      ADMIN_SESSION_COOKIE_NAME,
      sessionToken,
      getAdminSessionCookieOptions(expires)
    )

    return Response.json({ success: true });
  } catch (error) {
    console.error(
      "ADMIN_LOGIN_ERROR:",
      error instanceof Error ? error.name : "UnknownError"
    );
    return Response.json(
      {
        success: false,
        error: "Server error",
      },
      { status: 500 }
    );
  }
}
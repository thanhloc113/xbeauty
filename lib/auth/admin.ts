import "server-only"

import { cookies } from "next/headers"
import { sql } from "@/lib/db"
import { authorizeAdminSession } from "@/lib/auth/admin-session-auth.mjs"

type AdminAuthResult =
  | {
      authenticated: true
      admin: { username: string }
    }
  | {
      authenticated: false
      response: Response
    }

export async function requireAdmin(): Promise<AdminAuthResult> {
  try {
    const cookieStore = await cookies()
    const sessionToken = cookieStore.get("admin_session")?.value

    return await authorizeAdminSession(sql, sessionToken)
  } catch (error) {
    console.error(
      "ADMIN_AUTH_ERROR:",
      error instanceof Error ? error.name : "UnknownError"
    )

    return {
      authenticated: false,
      response: Response.json(
        { error: "Internal server error" },
        { status: 500 }
      ),
    }
  }
}

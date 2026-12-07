import "server-only"

import { cookies } from "next/headers"
import { sql } from "@/lib/db"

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

    if (!sessionToken) {
      return {
        authenticated: false,
        response: Response.json({ error: "Unauthorized" }, { status: 401 }),
      }
    }

    const sessions = await sql`
      SELECT session.admin_username
      FROM admin_sessions AS session
      INNER JOIN admin_users AS admin
        ON admin.username = session.admin_username
      WHERE session.session_token = ${sessionToken}
        AND session.expires_at > NOW()
      LIMIT 1
    `

    if (!sessions[0]) {
      return {
        authenticated: false,
        response: Response.json({ error: "Unauthorized" }, { status: 401 }),
      }
    }

    return {
      authenticated: true,
      admin: { username: sessions[0].admin_username },
    }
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

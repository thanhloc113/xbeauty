import { cookies } from "next/headers"
import { sql } from "@/lib/db"
import { requireAdmin } from "@/lib/auth/admin"
import {
  isSameOriginRequest,
  revokeOtherAdminSessions,
} from "@/lib/auth/admin-sessions.mjs"

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return Response.json({ error: "Forbidden" }, { status: 403 })
  }

  const auth = await requireAdmin()
  if (!auth.authenticated) return auth.response

  try {
    const currentSessionToken = (await cookies()).get("admin_session")?.value
    if (!currentSessionToken) {
      return Response.json({ error: "Unauthorized" }, { status: 401 })
    }

    const revokedCount = await revokeOtherAdminSessions(sql, {
      adminUsername: auth.admin.username,
      currentSessionToken,
    })

    return Response.json({ success: true, revokedCount })
  } catch (error) {
    console.error(
      "ADMIN_SESSIONS_REVOKE_OTHERS_ERROR:",
      error instanceof Error ? error.name : "UnknownError"
    )
    return Response.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

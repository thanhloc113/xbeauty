import { cookies } from "next/headers"
import { sql } from "@/lib/db"
import { requireAdmin } from "@/lib/auth/admin"
import { listAdminSessions } from "@/lib/auth/admin-sessions.mjs"

export async function GET() {
  const auth = await requireAdmin()
  if (!auth.authenticated) return auth.response

  try {
    const currentSessionToken = (await cookies()).get("admin_session")?.value
    if (!currentSessionToken) {
      return Response.json({ error: "Unauthorized" }, { status: 401 })
    }

    const sessions = await listAdminSessions(
      sql,
      auth.admin.username,
      currentSessionToken
    )

    return Response.json(
      { sessions },
      { headers: { "Cache-Control": "no-store" } }
    )
  } catch (error) {
    console.error(
      "ADMIN_SESSIONS_LIST_ERROR:",
      error instanceof Error ? error.name : "UnknownError"
    )
    return Response.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

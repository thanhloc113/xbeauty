import { cookies } from "next/headers"
import { sql } from "@/lib/db"
import { requireAdmin } from "@/lib/auth/admin"
import {
  isSameOriginRequest,
  revokeAdminSession,
} from "@/lib/auth/admin-sessions.mjs"

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!isSameOriginRequest(request)) {
    return Response.json({ error: "Forbidden" }, { status: 403 })
  }

  const auth = await requireAdmin()
  if (!auth.authenticated) return auth.response

  const { id } = await params
  if (!id || id.length > 256) {
    return Response.json({ error: "Session not found" }, { status: 404 })
  }

  try {
    const currentSessionToken = (await cookies()).get("admin_session")?.value
    if (!currentSessionToken) {
      return Response.json({ error: "Unauthorized" }, { status: 401 })
    }

    const revoked = await revokeAdminSession(sql, {
      adminUsername: auth.admin.username,
      currentSessionToken,
      sessionId: id,
    })

    if (!revoked) {
      return Response.json({ error: "Session not found" }, { status: 404 })
    }

    return Response.json({ success: true })
  } catch (error) {
    console.error(
      "ADMIN_SESSION_REVOKE_ERROR:",
      error instanceof Error ? error.name : "UnknownError"
    )
    return Response.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

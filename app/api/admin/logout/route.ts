import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { sql } from "@/lib/db"
import { requireAdmin } from "@/lib/auth/admin"
import {
  isSameOriginRequest,
  logoutAdminSession,
} from "@/lib/auth/admin-sessions.mjs"

function clearedSessionResponse() {
  const response = new NextResponse(null, { status: 204 })
  response.cookies.set("admin_session", "", {
    httpOnly: true,
    secure: true,
    path: "/",
    expires: new Date(0),
  })
  return response
}

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return Response.json({ error: "Forbidden" }, { status: 403 })
  }

  const auth = await requireAdmin()
  if (!auth.authenticated) {
    if (auth.response.status === 401) return clearedSessionResponse()
    return auth.response
  }

  try {
    const currentSessionToken = (await cookies()).get("admin_session")?.value
    if (!currentSessionToken) return clearedSessionResponse()

    await logoutAdminSession(sql, {
      adminUsername: auth.admin.username,
      currentSessionToken,
    })

    return clearedSessionResponse()
  } catch (error) {
    console.error(
      "ADMIN_LOGOUT_ERROR:",
      error instanceof Error ? error.name : "UnknownError"
    )
    return Response.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

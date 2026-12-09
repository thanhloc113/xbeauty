export async function getAdminForSession(sql, sessionToken) {
  const admins = await sql`
    SELECT admin.username
    FROM admin_sessions AS session
    INNER JOIN admin_users AS admin
      ON admin.username = session.admin_username
    WHERE session.session_token = ${sessionToken}
      AND session.expires_at > NOW()
    LIMIT 1
  `

  if (!Array.isArray(admins)) {
    throw new TypeError("Admin session lookup returned an invalid result.")
  }

  if (admins.length === 0) return null
  const admin = admins[0]
  if (
    typeof admin !== "object" ||
    admin === null ||
    typeof admin.username !== "string"
  ) {
    throw new TypeError("Admin session lookup returned an invalid account.")
  }

  return { username: admin.username }
}

/**
 * @returns {Promise<
 *   | { authenticated: true, admin: { username: string } }
 *   | { authenticated: false, response: Response }
 * >}
 */
export async function authorizeAdminSession(sql, sessionToken) {
  if (!sessionToken) {
    return {
      authenticated: false,
      response: Response.json({ error: "Unauthorized" }, { status: 401 }),
    }
  }

  const admin = await getAdminForSession(sql, sessionToken)
  if (!admin) {
    return {
      authenticated: false,
      response: Response.json({ error: "Unauthorized" }, { status: 401 }),
    }
  }

  return { authenticated: true, admin }
}

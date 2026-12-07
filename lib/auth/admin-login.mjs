import { verifyAdminPassword } from "./admin-password.mjs"

export async function authenticateAdminCredentials(sql, username, password) {
  const users = await sql`
    SELECT username, password_hash
    FROM admin_users
    WHERE username = ${username}
  `

  if (!Array.isArray(users)) {
    throw new TypeError("Admin lookup returned an invalid result.")
  }

  if (users.length !== 1) {
    return null
  }

  const user = users[0]
  if (typeof user.username !== "string") {
    throw new TypeError("Admin lookup returned an invalid account.")
  }

  if (!(await verifyAdminPassword(password, user.password_hash))) {
    return null
  }

  return { username: user.username }
}

export async function createAdminSession(
  sql,
  { username, sessionToken, deviceId, userAgent, ipAddress, expiresAt }
) {
  await sql`
    INSERT INTO admin_sessions
    (admin_username, session_token, device_id, user_agent, ip_address, expires_at)
    VALUES
    (${username}, ${sessionToken}, ${deviceId}, ${userAgent}, ${ipAddress}, ${expiresAt})
  `
}

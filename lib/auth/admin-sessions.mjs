const PRODUCTION_ORIGINS = new Set([
  "https://dearmydarling.com",
  "https://www.dearmydarling.com",
])
const DEVELOPMENT_ORIGINS = new Set([
  "http://localhost:3000",
  "http://127.0.0.1:3000",
])

function parsePreviewAllowedOrigins(value) {
  if (!value) return new Set()

  const origins = new Set()
  for (const entry of value.split(",")) {
    const configuredOrigin = entry.trim()
    if (!configuredOrigin || configuredOrigin.includes("*")) return new Set()

    try {
      const parsedOrigin = new URL(configuredOrigin)
      if (
        parsedOrigin.protocol !== "https:" ||
        configuredOrigin !== parsedOrigin.origin
      ) {
        return new Set()
      }

      origins.add(parsedOrigin.origin)
    } catch {
      return new Set()
    }
  }

  return origins
}

function getAllowedOrigins() {
  const vercelEnvironment = process.env.VERCEL_ENV
  const productionEnvironment =
    vercelEnvironment === "production" ||
    (vercelEnvironment !== "preview" &&
      process.env.NODE_ENV === "production")

  if (productionEnvironment) return PRODUCTION_ORIGINS
  if (vercelEnvironment === "preview") {
    return parsePreviewAllowedOrigins(process.env.ADMIN_ALLOWED_ORIGINS)
  }
  if (process.env.NODE_ENV !== "production") return DEVELOPMENT_ORIGINS

  return new Set()
}

export function isSameOriginRequest(request) {
  const origin = request.headers.get("origin")
  if (!origin) return false

  try {
    const parsedOrigin = new URL(origin)
    if (origin !== parsedOrigin.origin) return false
    return getAllowedOrigins().has(parsedOrigin.origin)
  } catch {
    return false
  }
}

export async function listAdminSessions(sql, adminUsername, currentSessionToken) {
  const rows = await sql`
    SELECT
      session.id::text AS id,
      session.device_id,
      session.user_agent,
      session.created_at,
      session.expires_at,
      (session.session_token = ${currentSessionToken}) AS is_current
    FROM admin_sessions AS session
    WHERE session.admin_username = ${adminUsername}
      AND session.expires_at > NOW()
    ORDER BY session.created_at DESC
  `

  return rows.map((row) => {
    if (row.id === null || row.id === undefined) {
      throw new TypeError("Admin session lookup returned an invalid session.")
    }

    return {
      id: String(row.id),
      device_id: typeof row.device_id === "string" ? row.device_id : null,
      user_agent: typeof row.user_agent === "string" ? row.user_agent : null,
      created_at: row.created_at,
      expires_at: row.expires_at,
      is_current: row.is_current === true,
    }
  })
}

export async function revokeAdminSession(
  sql,
  { adminUsername, currentSessionToken, sessionId }
) {
  const rows = await sql`
    WITH current_session AS MATERIALIZED (
      SELECT session.session_token
      FROM admin_sessions AS session
      WHERE session.admin_username = ${adminUsername}
        AND session.session_token = ${currentSessionToken}
        AND session.expires_at > NOW()
      FOR UPDATE
    ),
    revoked_session AS (
      DELETE FROM admin_sessions AS session
      USING current_session
      WHERE session.id::text = ${sessionId}
        AND session.admin_username = ${adminUsername}
        AND session.session_token <> current_session.session_token
        AND session.expires_at > NOW()
      RETURNING session.id
    )
    SELECT id FROM revoked_session
  `

  return rows.length > 0
}

export async function logoutAdminSession(
  sql,
  { adminUsername, currentSessionToken }
) {
  const rows = await sql`
    DELETE FROM admin_sessions AS session
    WHERE session.admin_username = ${adminUsername}
      AND session.session_token = ${currentSessionToken}
      AND session.expires_at > NOW()
    RETURNING session.id
  `

  return rows.length > 0
}

export async function revokeOtherAdminSessions(
  sql,
  { adminUsername, currentSessionToken }
) {
  const rows = await sql`
    WITH current_session AS MATERIALIZED (
      SELECT session.session_token
      FROM admin_sessions AS session
      WHERE session.admin_username = ${adminUsername}
        AND session.session_token = ${currentSessionToken}
        AND session.expires_at > NOW()
      FOR UPDATE
    ),
    revoked_sessions AS (
      DELETE FROM admin_sessions AS session
      USING current_session
      WHERE session.admin_username = ${adminUsername}
        AND session.session_token <> current_session.session_token
      RETURNING session.id
    )
    SELECT COUNT(*)::int AS revoked_count FROM revoked_sessions
  `

  const count = Number(rows[0]?.revoked_count)
  if (!Number.isSafeInteger(count) || count < 0) {
    throw new TypeError("Admin session revocation returned an invalid count.")
  }

  return count
}

const SESSION_DURATION_MILLISECONDS = 7 * 24 * 60 * 60 * 1000

export const ADMIN_SESSION_COOKIE_NAME = "admin_session"

export function createAdminSessionExpiresAt(now = Date.now()) {
  return new Date(now + SESSION_DURATION_MILLISECONDS)
}

/**
 * @param {Date} expires
 * @returns {{ httpOnly: true, secure: true, sameSite: "lax", path: "/", expires: Date }}
 */
export function getAdminSessionCookieOptions(expires) {
  return {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    expires,
  }
}

export function getExpiredAdminSessionCookieOptions() {
  return getAdminSessionCookieOptions(new Date(0))
}

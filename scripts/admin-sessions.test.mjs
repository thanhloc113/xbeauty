import assert from "node:assert/strict"
import test from "node:test"
import {
  isSameOriginRequest,
  listAdminSessions,
  logoutAdminSession,
  revokeAdminSession,
  revokeOtherAdminSessions,
} from "../lib/auth/admin-sessions.mjs"

function createFakeSql(result = []) {
  const statements = []
  const sql = async (strings, ...values) => {
    statements.push({ text: strings.join("?"), values })
    return result
  }

  return { sql, statements }
}

test("same-origin state changes require an exact matching Origin", () => {
  assert.equal(
    isSameOriginRequest(
      new Request("https://dearmydarling.com/api/admin/logout", {
        headers: { origin: "https://dearmydarling.com" },
      })
    ),
    true
  )
  assert.equal(
    isSameOriginRequest(
      new Request("https://dearmydarling.com/api/admin/logout", {
        headers: { origin: "https://attacker.example" },
      })
    ),
    false
  )
  assert.equal(
    isSameOriginRequest(
      new Request("https://dearmydarling.com/api/admin/logout")
    ),
    false
  )
})

test("session listing is scoped to the authenticated admin and active sessions", async () => {
  const { sql, statements } = createFakeSql([
    {
      id: 8,
      device_id: "fake-device",
      user_agent: "fake-agent",
      created_at: new Date("2030-01-01T00:00:00.000Z"),
      expires_at: new Date("2030-01-08T00:00:00.000Z"),
      is_current: true,
      session_token: "must-not-be-returned",
      password_hash: "must-not-be-returned",
      ip_address: "must-not-be-returned",
    },
  ])

  const sessions = await listAdminSessions(sql, "admin-a", "fake-current-token")

  assert.equal(statements.length, 1)
  assert.match(statements[0].text, /session\.admin_username = \?/i)
  assert.match(statements[0].text, /session\.expires_at > NOW\(\)/i)
  assert.deepEqual(statements[0].values, ["fake-current-token", "admin-a"])
  assert.deepEqual(sessions[0], {
    id: "8",
    device_id: "fake-device",
    user_agent: "fake-agent",
    created_at: new Date("2030-01-01T00:00:00.000Z"),
    expires_at: new Date("2030-01-08T00:00:00.000Z"),
    is_current: true,
  })
  assert.equal(JSON.stringify(sessions).includes("session_token"), false)
  assert.equal(JSON.stringify(sessions).includes("password_hash"), false)
  assert.equal(JSON.stringify(sessions).includes("ip_address"), false)
})

test("expired sessions are excluded and only the authenticated username is queried", async () => {
  const { sql, statements } = createFakeSql([])

  assert.deepEqual(await listAdminSessions(sql, "admin-a", "a-token"), [])
  assert.deepEqual(statements[0].values, ["a-token", "admin-a"])
  assert.match(statements[0].text, /WHERE session\.admin_username = \?/i)
  assert.match(statements[0].text, /session\.expires_at > NOW\(\)/i)
  assert.doesNotMatch(statements[0].text, /ip_address|password_hash/i)
})

test("single-session revocation requires the target and current session to belong to the admin", async () => {
  const { sql, statements } = createFakeSql([])

  const revoked = await revokeAdminSession(sql, {
    adminUsername: "admin-a",
    currentSessionToken: "a-current-token",
    sessionId: "session-owned-by-admin-b",
  })

  assert.equal(revoked, false)
  assert.equal(statements.length, 1)
  assert.match(statements[0].text, /session\.id::text = \?/i)
  assert.match(statements[0].text, /session\.admin_username = \?/i)
  assert.match(statements[0].text, /session\.session_token <> current_session\.session_token/i)
  assert.match(statements[0].text, /FOR UPDATE/i)
  assert.deepEqual(statements[0].values, [
    "admin-a",
    "a-current-token",
    "session-owned-by-admin-b",
    "admin-a",
  ])
})

test("a successful single-session revocation deletes only its scoped target", async () => {
  const { sql, statements } = createFakeSql([{ id: "other-session" }])

  assert.equal(
    await revokeAdminSession(sql, {
      adminUsername: "admin-a",
      currentSessionToken: "a-current-token",
      sessionId: "other-session",
    }),
    true
  )
  assert.equal((statements[0].text.match(/DELETE FROM/g) || []).length, 1)
  assert.match(statements[0].text, /session\.admin_username = \?/i)
})

test("logout deletes only the current active session for the authenticated admin", async () => {
  const { sql, statements } = createFakeSql([{ id: 1 }])

  assert.equal(
    await logoutAdminSession(sql, {
      adminUsername: "admin-a",
      currentSessionToken: "a-current-token",
    }),
    true
  )
  assert.match(statements[0].text, /session\.admin_username = \?/i)
  assert.match(statements[0].text, /session\.session_token = \?/i)
  assert.match(statements[0].text, /session\.expires_at > NOW\(\)/i)
  assert.deepEqual(statements[0].values, ["admin-a", "a-current-token"])
})

test("revoking other sessions preserves the current session and scopes deletion", async () => {
  const { sql, statements } = createFakeSql([{ revoked_count: 2 }])

  assert.equal(
    await revokeOtherAdminSessions(sql, {
      adminUsername: "admin-a",
      currentSessionToken: "a-current-token",
    }),
    2
  )
  assert.match(statements[0].text, /session\.admin_username = \?/i)
  assert.match(
    statements[0].text,
    /session\.session_token <> current_session\.session_token/i
  )
  assert.match(statements[0].text, /FOR UPDATE/i)
  assert.deepEqual(statements[0].values, [
    "admin-a",
    "a-current-token",
    "admin-a",
  ])
})

test("database failures propagate instead of becoming authorization failures", async () => {
  const databaseError = new Error("fake database failure")
  const sql = async () => {
    throw databaseError
  }

  await assert.rejects(
    listAdminSessions(sql, "admin-a", "fake-current-token"),
    (error) => error === databaseError
  )
})

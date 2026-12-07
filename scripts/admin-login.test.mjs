import assert from "node:assert/strict"
import test from "node:test"
import bcrypt from "bcrypt"
import {
  authenticateAdminCredentials,
  createAdminSession,
} from "../lib/auth/admin-login.mjs"

function createFakeSql({ users = [], lookupError, insertError } = {}) {
  const statements = []
  const sql = async (strings, ...values) => {
    const text = strings.join("?")
    statements.push({ text, values })

    if (text.includes("SELECT username, password_hash")) {
      if (lookupError) throw lookupError
      return users
    }

    if (text.includes("INSERT INTO admin_sessions")) {
      if (insertError) throw insertError
      return []
    }

    throw new Error("Unexpected SQL statement in test.")
  }

  return { sql, statements }
}

test("unknown username is rejected", async () => {
  const { sql } = createFakeSql()

  assert.equal(await authenticateAdminCredentials(sql, "missing-user", "fake-pass"), null)
})

test("duplicate usernames are rejected without selecting an account", async () => {
  const { sql, statements } = createFakeSql({
    users: [
      { username: "duplicate-user", password_hash: "not-read-for-duplicate" },
      { username: "duplicate-user", password_hash: "not-read-for-duplicate" },
    ],
  })

  assert.equal(
    await authenticateAdminCredentials(sql, "duplicate-user", "fake-pass"),
    null
  )
  assert.equal(statements.length, 1)
  assert.doesNotMatch(statements[0].text, /\bLIMIT\b/i)
})

test("one matching username and correct password authenticate", async () => {
  const password = "fake-correct-password"
  const passwordHash = await bcrypt.hash(password, 4)
  const { sql } = createFakeSql({
    users: [{ username: "unique-user", password_hash: passwordHash }],
  })

  assert.deepEqual(
    await authenticateAdminCredentials(sql, "unique-user", password),
    { username: "unique-user" }
  )
})

test("incorrect password is rejected for a unique username", async () => {
  const passwordHash = await bcrypt.hash("fake-correct-password", 4)
  const { sql } = createFakeSql({
    users: [{ username: "unique-user", password_hash: passwordHash }],
  })

  assert.equal(
    await authenticateAdminCredentials(sql, "unique-user", "fake-wrong-password"),
    null
  )
})

test("session insert uses the exact admin username and provided token", async () => {
  const { sql, statements } = createFakeSql()
  const expiresAt = new Date("2030-01-01T00:00:00.000Z")

  await createAdminSession(sql, {
    username: "verified-admin",
    sessionToken: "fake-session-token",
    deviceId: "fake-device-id",
    userAgent: "fake-agent",
    ipAddress: "127.0.0.1",
    expiresAt,
  })

  assert.equal(statements.length, 1)
  assert.match(statements[0].text, /INSERT INTO admin_sessions/)
  assert.doesNotMatch(statements[0].text, /\bUPDATE\b|\bDELETE\b|\bid\s*=/i)
  assert.deepEqual(statements[0].values, [
    "verified-admin",
    "fake-session-token",
    "fake-device-id",
    "fake-agent",
    "127.0.0.1",
    expiresAt,
  ])
})

test("separate logins create independent sessions, including on the same device", async () => {
  const { sql, statements } = createFakeSql()

  await createAdminSession(sql, {
    username: "verified-admin",
    sessionToken: "fake-session-token-one",
    deviceId: "same-device",
    userAgent: "fake-agent",
    ipAddress: "127.0.0.1",
    expiresAt: new Date("2030-01-01T00:00:00.000Z"),
  })
  await createAdminSession(sql, {
    username: "verified-admin",
    sessionToken: "fake-session-token-two",
    deviceId: "same-device",
    userAgent: "fake-agent",
    ipAddress: "127.0.0.1",
    expiresAt: new Date("2030-01-01T00:00:00.000Z"),
  })

  assert.equal(statements.length, 2)
  assert.ok(statements.every(({ text }) => text.includes("INSERT INTO admin_sessions")))
  assert.equal(statements[0].values[1], "fake-session-token-one")
  assert.equal(statements[1].values[1], "fake-session-token-two")
})

test("database lookup errors propagate instead of becoming invalid credentials", async () => {
  const databaseError = new Error("fake database failure")
  const { sql } = createFakeSql({ lookupError: databaseError })

  await assert.rejects(
    authenticateAdminCredentials(sql, "unique-user", "fake-password"),
    (error) => error === databaseError
  )
})

test("database session insert errors propagate", async () => {
  const databaseError = new Error("fake insert failure")
  const { sql } = createFakeSql({ insertError: databaseError })

  await assert.rejects(
    createAdminSession(sql, {
      username: "verified-admin",
      sessionToken: "fake-session-token",
      deviceId: "fake-device-id",
      userAgent: "fake-agent",
      ipAddress: "127.0.0.1",
      expiresAt: new Date("2030-01-01T00:00:00.000Z"),
    }),
    (error) => error === databaseError
  )
})

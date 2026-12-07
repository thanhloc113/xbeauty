import assert from "node:assert/strict"
import test from "node:test"
import bcrypt from "bcrypt"
import {
  INVALID_ADMIN_CREDENTIALS,
  getPasswordPolicyError,
  hashAdminPassword,
  isBcryptHash,
  isValidAdminLoginInput,
  passwordsMatch,
  verifyAdminPassword,
} from "../lib/auth/admin-password.mjs"
import {
  RESET_CONFIRMATION_PHRASE,
  assertInteractive,
  getExactlyOneAdmin,
  isResetConfirmed,
  updatePasswordAndRevokeSessions,
} from "./reset-admin-password.mjs"

test("bcrypt verification accepts the correct fake password only", async () => {
  const password = "fake-password-for-tests"
  const hash = await bcrypt.hash(password, 4)

  assert.equal(isBcryptHash(hash), true)
  assert.equal(await verifyAdminPassword(password, hash), true)
  assert.equal(await verifyAdminPassword("different-fake-password", hash), false)
})

test("plaintext legacy values are rejected by password verification", async () => {
  assert.equal(isBcryptHash("legacy-fake-password-value"), false)
  assert.equal(
    await verifyAdminPassword("legacy-fake-password-value", "legacy-fake-password-value"),
    false
  )
})

test("missing username is invalid and uses the generic login error", () => {
  assert.equal(isValidAdminLoginInput(undefined, "fake-password"), false)
  assert.deepEqual(INVALID_ADMIN_CREDENTIALS, {
    success: false,
    error: "Invalid username or password",
  })
})

test("reset password policy rejects fewer than 12 characters", () => {
  assert.match(getPasswordPolicyError("short-fake"), /12 characters/)
})

test("reset password policy rejects more than 72 UTF-8 bytes", () => {
  assert.match(getPasswordPolicyError("😀".repeat(19)), /72 UTF-8 bytes/)
  assert.equal(getPasswordPolicyError("😀".repeat(18)), null)
})

test("password confirmation must match exactly", () => {
  assert.equal(passwordsMatch("fake-new-password", "fake-new-password"), true)
  assert.equal(passwordsMatch("fake-new-password", "different-fake-password"), false)
})

test("hashing uses bcrypt cost factor 12", async () => {
  const hash = await hashAdminPassword("fake reset password 12")
  assert.equal(bcrypt.getRounds(hash), 12)
})

test("non-interactive execution is rejected", () => {
  assert.throws(
    () => assertInteractive({ isTTY: false }, { isTTY: false }),
    /interactive terminal/
  )
})

test("reset requires exactly one matching admin", () => {
  assert.throws(() => getExactlyOneAdmin([]), /exactly one admin account/)
  assert.throws(
    () => getExactlyOneAdmin([{ id: 1 }, { id: 2 }]),
    /exactly one admin account/
  )
  assert.deepEqual(getExactlyOneAdmin([{ id: 1, username: "admin" }]), {
    id: 1,
    username: "admin",
  })
})

test("reset confirmation requires the selected username and exact phrase", () => {
  assert.equal(
    isResetConfirmed("admin", "admin", RESET_CONFIRMATION_PHRASE),
    true
  )
  assert.equal(
    isResetConfirmed("admin", "other", RESET_CONFIRMATION_PHRASE),
    false
  )
})

test("password update and session revocation use one parameterized atomic statement", async () => {
  const statements = []
  const fakeSql = async (strings, ...values) => {
    statements.push({ text: strings.join("?"), values })
    return [{ updated_admin_count: 1, revoked_session_count: 3 }]
  }

  const revokedCount = await updatePasswordAndRevokeSessions(fakeSql, {
    adminId: 7,
    username: "selected-admin",
    passwordHash: "$2b$12$fake-test-hash-not-a-real-credential",
  })

  assert.equal(revokedCount, 3)
  assert.equal(statements.length, 1)
  assert.match(statements[0].text, /WITH target_admin AS MATERIALIZED/)
  assert.match(statements[0].text, /UPDATE admin_users/)
  assert.match(statements[0].text, /admin\.id = \?/)
  assert.match(statements[0].text, /admin\.username = \?/)
  assert.match(statements[0].text, /DELETE FROM admin_sessions/)
  assert.match(statements[0].text, /USING updated_admin/)
  assert.match(
    statements[0].text,
    /session\.admin_username = updated_admin\.username/
  )
  assert.deepEqual(statements[0].values, [
    "selected-admin",
    "$2b$12$fake-test-hash-not-a-real-credential",
    7,
    "selected-admin",
  ])
  assert.equal(statements[0].text.includes("selected-admin"), false)
  assert.equal(
    statements[0].text.includes("$2b$12$fake-test-hash-not-a-real-credential"),
    false
  )
})

test("reset SQL reports failure without issuing a second mutation", async () => {
  let callCount = 0
  const fakeSql = async () => {
    callCount += 1
    return [{ updated_admin_count: 0, revoked_session_count: 0 }]
  }

  await assert.rejects(
    updatePasswordAndRevokeSessions(fakeSql, {
      adminId: 7,
      username: "selected-admin",
      passwordHash: "$2b$12$fake-test-hash-not-a-real-credential",
    }),
    /did not update exactly one admin/
  )
  assert.equal(callCount, 1)
})

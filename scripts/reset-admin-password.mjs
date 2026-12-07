import nextEnv from "@next/env"
import { neon } from "@neondatabase/serverless"
import { createInterface } from "node:readline/promises"
import { emitKeypressEvents } from "node:readline"
import { resolve } from "node:path"
import { fileURLToPath } from "node:url"
import {
  getPasswordPolicyError,
  hashAdminPassword,
  passwordsMatch,
} from "../lib/auth/admin-password.mjs"

const { loadEnvConfig } = nextEnv

export const RESET_CONFIRMATION_PHRASE =
  "RESET ADMIN PASSWORD AND REVOKE SESSIONS"

class ResetError extends Error {}

export function assertInteractive(input, output) {
  if (
    !input.isTTY ||
    !output.isTTY ||
    typeof input.setRawMode !== "function"
  ) {
    throw new ResetError("An interactive terminal is required.")
  }
}

export function getExactlyOneAdmin(rows) {
  if (!Array.isArray(rows) || rows.length !== 1) {
    throw new ResetError("Expected exactly one admin account for that username.")
  }

  return rows[0]
}

export function isResetConfirmed(username, confirmedUsername, phrase) {
  return (
    confirmedUsername === username &&
    phrase === RESET_CONFIRMATION_PHRASE
  )
}

export async function readHidden(prompt, input = process.stdin, output = process.stdout) {
  assertInteractive(input, output)
  emitKeypressEvents(input)

  const wasRaw = input.isRaw
  output.write(prompt)

  return new Promise((resolveValue, reject) => {
    let value = ""
    let settled = false

    const finish = (error) => {
      if (settled) return
      settled = true
      input.off("keypress", onKeypress)
      input.setRawMode(Boolean(wasRaw))
      output.write("\n")

      if (error) {
        reject(error)
      } else {
        resolveValue(value)
      }
    }

    const onKeypress = (character, key = {}) => {
      if (key.ctrl && (key.name === "c" || key.name === "d")) {
        finish(new ResetError("Password entry was cancelled."))
        return
      }

      if (key.name === "return" || key.name === "enter") {
        finish()
        return
      }

      if (key.name === "backspace") {
        value = Array.from(value).slice(0, -1).join("")
        return
      }

      if (character && !key.ctrl && !key.meta) {
        value += character
      }
    }

    input.setRawMode(true)
    input.resume()
    input.on("keypress", onKeypress)
  })
}

async function askVisible(prompt) {
  const interfaceHandle = createInterface({
    input: process.stdin,
    output: process.stdout,
  })

  try {
    return await interfaceHandle.question(prompt)
  } finally {
    interfaceHandle.close()
  }
}

export async function updatePasswordAndRevokeSessions(
  sql,
  { adminId, username, passwordHash }
) {
  const rows = await sql`
    WITH target_admin AS MATERIALIZED (
      SELECT id, username
      FROM admin_users
      WHERE username = ${username}
      FOR UPDATE
    ),
    updated_admin AS (
      UPDATE admin_users AS admin
      SET password_hash = ${passwordHash}
      WHERE admin.id = ${adminId}
        AND admin.username = ${username}
        AND (SELECT COUNT(*) FROM target_admin) = 1
      RETURNING admin.username
    ),
    revoked_sessions AS (
      DELETE FROM admin_sessions AS session
      USING updated_admin
      WHERE session.admin_username = updated_admin.username
      RETURNING session.id
    )
    SELECT
      (SELECT COUNT(*)::int FROM updated_admin) AS updated_admin_count,
      (SELECT COUNT(*)::int FROM revoked_sessions) AS revoked_session_count
  `

  const result = rows[0]
  if (!result || Number(result.updated_admin_count) !== 1) {
    throw new ResetError("The password reset did not update exactly one admin.")
  }

  return Number(result.revoked_session_count)
}

async function runReset() {
  assertInteractive(process.stdin, process.stdout)
  loadEnvConfig(process.cwd(), false, { info() {}, error() {} })

  const connectionString = process.env.DATABASE_URL_PRODUCTION
  if (!connectionString) {
    throw new ResetError("DATABASE_URL_PRODUCTION is not configured.")
  }

  const sql = neon(connectionString)
  const username = await askVisible("Admin username: ")
  if (!username || username.trim() !== username) {
    throw new ResetError("Enter the exact admin username.")
  }

  const admins = await sql`
    SELECT id, username
    FROM admin_users
    WHERE username = ${username}
  `
  const admin = getExactlyOneAdmin(admins)

  let newPassword = ""
  let confirmation = ""
  let passwordHash = ""

  try {
    newPassword = await readHidden("New password: ")
    const policyError = getPasswordPolicyError(newPassword)
    if (policyError) throw new ResetError(policyError)

    confirmation = await readHidden("Confirm new password: ")
    if (!passwordsMatch(newPassword, confirmation)) {
      throw new ResetError("The password confirmation does not match.")
    }

    const confirmedUsername = await askVisible(
      "Re-enter the admin username to confirm: "
    )
    const phrase = await askVisible(
      `Type "${RESET_CONFIRMATION_PHRASE}" to continue: `
    )
    if (!isResetConfirmed(admin.username, confirmedUsername, phrase)) {
      throw new ResetError("Reset confirmation did not match.")
    }

    passwordHash = await hashAdminPassword(newPassword)
    await updatePasswordAndRevokeSessions(sql, {
      adminId: admin.id,
      username: admin.username,
      passwordHash,
    })

    console.log("Password updated and existing admin sessions revoked. Log in again.")
  } finally {
    newPassword = ""
    confirmation = ""
    passwordHash = ""
  }
}

const invokedPath = process.argv[1] ? resolve(process.argv[1]) : ""
if (invokedPath === fileURLToPath(import.meta.url)) {
  runReset().catch((error) => {
    console.error(
      error instanceof ResetError
        ? error.message
        : "Password reset failed because of an internal or database error."
    )
    process.exitCode = 1
  })
}

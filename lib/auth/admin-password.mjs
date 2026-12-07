import bcrypt from "bcrypt"

export const BCRYPT_COST = 12
export const INVALID_ADMIN_CREDENTIALS = Object.freeze({
  success: false,
  error: "Invalid username or password",
})

const BCRYPT_HASH_PATTERN = /^\$2[ab]\$(?:0[4-9]|[12]\d|3[01])\$[./A-Za-z0-9]{53}$/

/**
 * @param {unknown} username
 * @param {unknown} password
 */
export function isValidAdminLoginInput(username, password) {
  return (
    typeof username === "string" &&
    username.trim().length > 0 &&
    typeof password === "string" &&
    password.length > 0 &&
    Buffer.byteLength(password, "utf8") <= 72
  )
}

/**
 * @param {unknown} value
 */
export function isBcryptHash(value) {
  return typeof value === "string" && BCRYPT_HASH_PATTERN.test(value)
}

/**
 * @param {unknown} password
 * @param {unknown} passwordHash
 */
export async function verifyAdminPassword(password, passwordHash) {
  if (typeof password !== "string" || !isBcryptHash(passwordHash)) {
    return false
  }

  return bcrypt.compare(password, passwordHash)
}

/**
 * @param {unknown} password
 */
export function getPasswordPolicyError(password) {
  if (typeof password !== "string" || Array.from(password).length < 12) {
    return "Password must be at least 12 characters."
  }

  if (Buffer.byteLength(password, "utf8") > 72) {
    return "Password must not exceed 72 UTF-8 bytes."
  }

  return null
}

/**
 * @param {unknown} password
 * @param {unknown} confirmation
 */
export function passwordsMatch(password, confirmation) {
  return typeof password === "string" && password === confirmation
}

/**
 * @param {string} password
 */
export async function hashAdminPassword(password) {
  const policyError = getPasswordPolicyError(password)
  if (policyError) throw new Error(policyError)

  return bcrypt.hash(password, BCRYPT_COST)
}

import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import test from "node:test"
import { NextResponse } from "next/server.js"
import {
  isSameOriginRequest,
  listAdminSessions,
  logoutAdminSession,
  revokeAdminSession,
  revokeOtherAdminSessions,
} from "../lib/auth/admin-sessions.mjs"
import {
  ADMIN_SESSION_COOKIE_NAME,
  createAdminSessionExpiresAt,
  getAdminSessionCookieOptions,
  getExpiredAdminSessionCookieOptions,
} from "../lib/auth/admin-session-cookie.mjs"

function createFakeSql(result = []) {
  const statements = []
  const sql = async (strings, ...values) => {
    statements.push({ text: strings.join("?"), values })
    return result
  }

  return { sql, statements }
}

function withOriginEnvironment(overrides, callback) {
  const keys = ["VERCEL_ENV", "NODE_ENV", "ADMIN_ALLOWED_ORIGINS"]
  const originalValues = new Map(
    keys.map((key) => [key, process.env[key]])
  )

  for (const key of keys) {
    if (Object.hasOwn(overrides, key)) {
      if (overrides[key] === undefined) {
        delete process.env[key]
      } else {
        process.env[key] = overrides[key]
      }
    } else {
      delete process.env[key]
    }
  }

  try {
    return callback()
  } finally {
    for (const [key, value] of originalValues) {
      if (value === undefined) {
        delete process.env[key]
      } else {
        process.env[key] = value
      }
    }
  }
}

function requestWithOrigin(origin) {
  const headers = origin ? { origin } : undefined
  return new Request("https://internal-preview.invalid/api/admin/test", {
    headers,
  })
}

test("Origin validation uses explicit trusted origins, not request or proxy host headers", () => {
  withOriginEnvironment(
    { VERCEL_ENV: "production", NODE_ENV: "production" },
    () => {
      assert.equal(
        isSameOriginRequest(
          new Request("https://internal-proxy.invalid/api/admin/logout", {
            headers: {
              origin: "https://dearmydarling.com",
              host: "internal-proxy.invalid",
              "x-forwarded-host": "attacker.example",
              "x-forwarded-proto": "http",
            },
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
          new Request("https://dearmydarling.com/api/admin/logout", {
            headers: { origin: "https://dearmydarling.com.attacker.example" },
          })
        ),
        false
      )
      assert.equal(
        isSameOriginRequest(
          new Request("https://dearmydarling.com/api/admin/logout", {
            headers: { origin: "https://dearmydarling.com/" },
          })
        ),
        false
      )
      assert.equal(
        isSameOriginRequest(
          new Request("https://dearmydarling.com/api/admin/logout", {
            headers: { origin: "http://dearmydarling.com" },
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
    }
  )
})

test("Preview accepts only configured HTTPS origins", () => {
  withOriginEnvironment(
    {
      VERCEL_ENV: "preview",
      NODE_ENV: "production",
      ADMIN_ALLOWED_ORIGINS:
        "https://preview-one.vercel.app,https://preview-two.example",
    },
    () => {
      assert.equal(
        isSameOriginRequest(requestWithOrigin("https://preview-one.vercel.app")),
        true
      )
      assert.equal(
        isSameOriginRequest(requestWithOrigin("https://unlisted.vercel.app")),
        false
      )
      assert.equal(
        isSameOriginRequest(requestWithOrigin("http://preview-one.vercel.app")),
        false
      )
      assert.equal(isSameOriginRequest(requestWithOrigin(null)), false)
    }
  )
})

test("Preview rejects wildcard and non-origin ADMIN_ALLOWED_ORIGINS entries", () => {
  const invalidConfigurations = [
    "https://*.vercel.app",
    "https://preview.vercel.app/path",
    "https://preview.vercel.app?query=1",
    "https://preview.vercel.app#fragment",
    "http://preview.vercel.app",
    "https://preview.vercel.app,,https://another-preview.vercel.app",
  ]

  for (const configuredOrigins of invalidConfigurations) {
    withOriginEnvironment(
      {
        VERCEL_ENV: "preview",
        NODE_ENV: "production",
        ADMIN_ALLOWED_ORIGINS: configuredOrigins,
      },
      () => {
        assert.equal(
          isSameOriginRequest(requestWithOrigin("https://preview.vercel.app")),
          false,
          `must reject invalid configuration: ${configuredOrigins}`
        )
      }
    )
  }
})

test("Production canonical origin cannot be expanded by preview configuration", () => {
  withOriginEnvironment(
    {
      VERCEL_ENV: "production",
      NODE_ENV: "production",
      ADMIN_ALLOWED_ORIGINS: "https://preview.vercel.app",
    },
    () => {
      assert.equal(
        isSameOriginRequest(requestWithOrigin("https://dearmydarling.com")),
        true
      )
      assert.equal(
        isSameOriginRequest(requestWithOrigin("https://preview.vercel.app")),
        false
      )
    }
  )
})

test("Development retains only the two explicit localhost origins", () => {
  withOriginEnvironment(
    { NODE_ENV: "development", VERCEL_ENV: undefined },
    () => {
      assert.equal(
        isSameOriginRequest(requestWithOrigin("http://localhost:3000")),
        true
      )
      assert.equal(
        isSameOriginRequest(requestWithOrigin("http://127.0.0.1:3000")),
        true
      )
      assert.equal(
        isSameOriginRequest(requestWithOrigin("http://localhost:3001")),
        false
      )
    }
  )
})

test("all state-changing admin handlers validate Origin before authentication", async () => {
  const handlers = [
    ["../app/api/admin/login/route.ts", "POST", "req"],
    ["../app/api/admin/logout/route.ts", "POST", "request"],
    ["../app/api/admin/add-product/route.ts", "POST", "req"],
    ["../app/api/admin/sessions/[id]/route.ts", "DELETE", "request"],
    ["../app/api/admin/sessions/revoke-others/route.ts", "POST", "request"],
    ["../app/api/ingredients/route.ts", "POST", "req"],
    ["../app/api/product-reviews/route.ts", "POST", "req"],
    ["../app/api/product-reviews/[id]/route.ts", "PUT", "req"],
    ["../app/api/product-reviews/[id]/route.ts", "DELETE", "req"],
    ["../app/api/list-products/[id]/route.ts", "PUT", "req"],
  ]

  for (const [file, method, requestName] of handlers) {
    const source = await readFile(new URL(file, import.meta.url), "utf8")
    const handlerStart = source.indexOf(`export async function ${method}`)
    assert.notEqual(handlerStart, -1, `${file} must export ${method}`)

    const originCheck = source.indexOf(
      `isSameOriginRequest(${requestName})`,
      handlerStart
    )
    assert.notEqual(originCheck, -1, `${file} ${method} must validate Origin`)

    const authCheck = source.indexOf("requireAdmin()", handlerStart)
    if (authCheck !== -1) {
      assert.ok(originCheck < authCheck, `${file} must validate Origin first`)
    }
  }
})

test("deployment config redirects www and pins Node.js 22", async () => {
  const packageJson = JSON.parse(
    await readFile(new URL("../package.json", import.meta.url), "utf8")
  )
  const packageLock = JSON.parse(
    await readFile(new URL("../package-lock.json", import.meta.url), "utf8")
  )
  const nextConfig = await readFile(
    new URL("../next.config.ts", import.meta.url),
    "utf8"
  )

  assert.equal(packageJson.engines.node, "22.x")
  assert.equal(packageLock.packages[""].engines.node, "22.x")
  assert.match(nextConfig, /value:\s*"www\.dearmydarling\.com"/)
  assert.match(
    nextConfig,
    /destination:\s*"https:\/\/dearmydarling\.com\/:path\*"/
  )
})

test("admin session creation and deletion use compatible cookie attributes", () => {
  const now = Date.parse("2030-01-01T00:00:00.000Z")
  const expires = createAdminSessionExpiresAt(now)
  const creationOptions = getAdminSessionCookieOptions(expires)
  const deletionOptions = getExpiredAdminSessionCookieOptions()

  assert.equal(ADMIN_SESSION_COOKIE_NAME, "admin_session")
  assert.equal(expires.getTime() - now, 7 * 24 * 60 * 60 * 1000)
  assert.deepEqual(creationOptions, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    expires,
  })
  assert.deepEqual(deletionOptions, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    expires: new Date(0),
  })
  assert.deepEqual(
    {
      httpOnly: deletionOptions.httpOnly,
      secure: deletionOptions.secure,
      sameSite: deletionOptions.sameSite,
      path: deletionOptions.path,
    },
    {
      httpOnly: creationOptions.httpOnly,
      secure: creationOptions.secure,
      sameSite: creationOptions.sameSite,
      path: creationOptions.path,
    }
  )

  const creationResponse = new NextResponse(null)
  creationResponse.cookies.set(
    ADMIN_SESSION_COOKIE_NAME,
    "fake-session-value",
    creationOptions
  )
  const creationHeader = creationResponse.headers.get("set-cookie")
  assert.match(creationHeader, /Path=\//i)
  assert.match(creationHeader, /HttpOnly/i)
  assert.match(creationHeader, /Secure/i)
  assert.match(creationHeader, /SameSite=Lax/i)
  assert.doesNotMatch(creationHeader, /Domain=/i)

  const deletionResponse = new NextResponse(null)
  deletionResponse.cookies.set(
    ADMIN_SESSION_COOKIE_NAME,
    "",
    deletionOptions
  )
  const deletionHeader = deletionResponse.headers.get("set-cookie")
  assert.match(deletionHeader, /Path=\//i)
  assert.match(deletionHeader, /HttpOnly/i)
  assert.match(deletionHeader, /Secure/i)
  assert.match(deletionHeader, /SameSite=Lax/i)
  assert.match(deletionHeader, /Expires=Thu, 01 Jan 1970/i)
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

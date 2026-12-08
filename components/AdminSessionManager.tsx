"use client"

import { useCallback, useEffect, useRef, useState } from "react"

type AdminSession = {
  id: string
  device_id: string | null
  user_agent: string | null
  created_at: string
  expires_at: string
  is_current: boolean
}

type SessionAction = "others" | "logout" | string | null

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

function parseSessions(payload: unknown): AdminSession[] {
  if (!isRecord(payload) || !Array.isArray(payload.sessions)) {
    throw new Error("Phản hồi danh sách phiên không hợp lệ.")
  }

  return payload.sessions.map((session: unknown) => {
    if (
      !isRecord(session) ||
      typeof session.id !== "string" ||
      !(typeof session.device_id === "string" || session.device_id === null) ||
      !(typeof session.user_agent === "string" || session.user_agent === null) ||
      typeof session.created_at !== "string" ||
      typeof session.expires_at !== "string" ||
      typeof session.is_current !== "boolean"
    ) {
      throw new Error("Dữ liệu phiên đăng nhập không hợp lệ.")
    }

    return {
      id: session.id,
      device_id: session.device_id,
      user_agent: session.user_agent,
      created_at: session.created_at,
      expires_at: session.expires_at,
      is_current: session.is_current,
    }
  })
}

function describeDevice(userAgent: string | null) {
  if (!userAgent) return "Thiết bị hoặc trình duyệt không xác định"

  const browser = userAgent.includes("Edg/")
    ? "Microsoft Edge"
    : userAgent.includes("Firefox/")
      ? "Mozilla Firefox"
      : userAgent.includes("Chrome/")
        ? "Google Chrome"
        : userAgent.includes("Safari/")
          ? "Safari"
          : null
  const device = /iPhone|iPad|iPod/i.test(userAgent)
    ? "iOS"
    : /Android/i.test(userAgent)
      ? "Android"
      : /Windows/i.test(userAgent)
        ? "Windows"
        : /Mac OS/i.test(userAgent)
          ? "macOS"
          : /Linux/i.test(userAgent)
            ? "Linux"
            : null

  return [browser, device].filter(Boolean).join(" · ") ||
    "Thiết bị hoặc trình duyệt không xác định"
}

function formatDate(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "Không xác định"

  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date)
}

async function getErrorMessage(response: Response) {
  try {
    const payload: unknown = await response.json()
    if (isRecord(payload) && typeof payload.error === "string") {
      return payload.error
    }
  } catch {
    // The response may not contain JSON.
  }
  return "Yêu cầu không thành công. Vui lòng thử lại."
}

export default function AdminSessionManager() {
  const [isOpen, setIsOpen] = useState(false)
  const [sessions, setSessions] = useState<AdminSession[]>([])
  const [loading, setLoading] = useState(false)
  const [action, setAction] = useState<SessionAction>(null)
  const [error, setError] = useState("")
  const [message, setMessage] = useState("")
  const dialogRef = useRef<HTMLDivElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)

  const loadSessions = useCallback(async () => {
    setLoading(true)
    setError("")

    try {
      const response = await fetch("/api/admin/sessions", {
        cache: "no-store",
      })
      if (!response.ok) {
        throw new Error(await getErrorMessage(response))
      }

      setSessions(parseSessions(await response.json()))
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Không thể tải danh sách phiên đăng nhập."
      )
    } finally {
      setLoading(false)
    }
  }, [])

  function openManager() {
    setError("")
    setMessage("")
    setIsOpen(true)
    void loadSessions()
  }

  function closeManager() {
    setIsOpen(false)
  }

  useEffect(() => {
    if (!isOpen) return

    const previousFocus =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null
    closeButtonRef.current?.focus()

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault()
        setIsOpen(false)
        return
      }

      if (event.key !== "Tab") return

      const focusableElements =
        dialogRef.current?.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      const firstElement = focusableElements?.[0]
      const lastElement = focusableElements?.[focusableElements.length - 1]

      if (!firstElement || !lastElement) {
        event.preventDefault()
        dialogRef.current?.focus()
      } else if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault()
        lastElement.focus()
      } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault()
        firstElement.focus()
      }
    }

    document.addEventListener("keydown", handleKeyDown)
    return () => {
      document.removeEventListener("keydown", handleKeyDown)
      previousFocus?.focus()
    }
  }, [isOpen])

  async function revokeSession(session: AdminSession) {
    setAction(session.id)
    setError("")
    setMessage("")

    try {
      const response = await fetch(
        `/api/admin/sessions/${encodeURIComponent(session.id)}`,
        { method: "DELETE" }
      )
      if (!response.ok) {
        throw new Error(await getErrorMessage(response))
      }

      setMessage("Đã đăng xuất phiên trên thiết bị đã chọn.")
      await loadSessions()
    } catch (revokeError) {
      setError(
        revokeError instanceof Error
          ? revokeError.message
          : "Không thể thu hồi phiên đăng nhập."
      )
    } finally {
      setAction(null)
    }
  }

  async function revokeOthers() {
    if (!window.confirm("Đăng xuất tất cả thiết bị khác?")) return

    setAction("others")
    setError("")
    setMessage("")

    try {
      const response = await fetch("/api/admin/sessions/revoke-others", {
        method: "POST",
      })
      if (!response.ok) {
        throw new Error(await getErrorMessage(response))
      }

      const payload: unknown = await response.json()
      const revokedCount =
        isRecord(payload) && typeof payload.revokedCount === "number"
          ? payload.revokedCount
          : null
      if (revokedCount === null) {
        throw new Error("Phản hồi thu hồi phiên không hợp lệ.")
      }

      setMessage(`Đã đăng xuất ${revokedCount} phiên trên thiết bị khác.`)
      await loadSessions()
    } catch (revokeError) {
      setError(
        revokeError instanceof Error
          ? revokeError.message
          : "Không thể đăng xuất các thiết bị khác."
      )
    } finally {
      setAction(null)
    }
  }

  async function logoutCurrentSession() {
    setAction("logout")
    setError("")
    setMessage("")

    try {
      const response = await fetch("/api/admin/logout", { method: "POST" })
      if (!response.ok) {
        throw new Error(await getErrorMessage(response))
      }

      window.location.assign("/admin")
    } catch (logoutError) {
      setError(
        logoutError instanceof Error
          ? logoutError.message
          : "Không thể đăng xuất tài khoản."
      )
      setAction(null)
    }
  }

  const otherSessionCount = sessions.filter((session) => !session.is_current).length
  const busy = action !== null

  return (
    <section className="mb-8">
      <button
        type="button"
        onClick={openManager}
        className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium shadow-sm hover:bg-gray-50"
      >
        Quản lý phiên đăng nhập
      </button>

      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-6"
          onClick={(event) => {
            if (event.target === event.currentTarget) closeManager()
          }}
        >
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-sessions-title"
            tabIndex={-1}
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white p-4 shadow-xl sm:p-6"
          >
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <h2 id="admin-sessions-title" className="text-xl font-semibold">
                  Quản lý phiên đăng nhập
                </h2>
                <p className="mt-1 text-sm text-gray-600">
                  Xem và quản lý các thiết bị đang đăng nhập tài khoản Admin.
                </p>
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={closeManager}
                aria-label="Đóng quản lý phiên đăng nhập"
                className="shrink-0 rounded-lg border border-gray-300 px-3 py-2 text-sm hover:bg-gray-50"
              >
                Đóng
              </button>
            </div>

            <div className="mb-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => void loadSessions()}
                disabled={loading || busy}
                className="rounded-lg border px-3 py-2 text-sm disabled:opacity-50"
              >
                Tải lại
              </button>
              <button
                type="button"
                onClick={() => void revokeOthers()}
                disabled={loading || busy || otherSessionCount === 0}
                className="rounded-lg border border-amber-600 px-3 py-2 text-sm text-amber-800 disabled:opacity-50"
              >
                {action === "others"
                  ? "Đang đăng xuất..."
                  : "Đăng xuất tất cả thiết bị khác"}
              </button>
              <button
                type="button"
                onClick={() => void logoutCurrentSession()}
                disabled={busy}
                className="rounded-lg bg-red-600 px-3 py-2 text-sm text-white disabled:opacity-50"
              >
                {action === "logout" ? "Đang đăng xuất..." : "Đăng xuất"}
              </button>
            </div>

            {error && (
              <p
                role="alert"
                className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700"
              >
                {error}
              </p>
            )}
            {message && (
              <p
                role="status"
                className="mb-4 rounded-lg bg-green-50 p-3 text-sm text-green-700"
              >
                {message}
              </p>
            )}

            {loading ? (
              <p aria-live="polite" className="py-4 text-sm text-gray-600">
                Đang tải danh sách phiên...
              </p>
            ) : sessions.length === 0 ? (
              <p className="py-4 text-sm text-gray-600">
                Không tìm thấy phiên đăng nhập còn hiệu lực.
              </p>
            ) : (
              <ul className="grid gap-3 md:grid-cols-2">
                {sessions.map((session) => (
                  <li
                    key={session.id}
                    className="min-w-0 rounded-lg border border-gray-200 p-4"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0 space-y-1">
                        <p className="break-words font-medium">
                          {describeDevice(session.user_agent)}
                        </p>
                        {session.is_current && (
                          <span className="inline-block rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-800">
                            Thiết bị hiện tại
                          </span>
                        )}
                        <p className="text-sm text-gray-600">
                          Đăng nhập: {formatDate(session.created_at)}
                        </p>
                        <p className="text-sm text-gray-600">
                          Hết hạn: {formatDate(session.expires_at)}
                        </p>
                      </div>
                      {!session.is_current && (
                        <button
                          type="button"
                          onClick={() => void revokeSession(session)}
                          disabled={busy}
                          className="shrink-0 rounded-lg border border-red-300 px-3 py-2 text-sm text-red-700 disabled:opacity-50"
                        >
                          {action === session.id
                            ? "Đang thu hồi..."
                            : "Đăng xuất thiết bị"}
                        </button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </section>
  )
}

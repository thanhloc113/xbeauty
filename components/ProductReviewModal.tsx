"use client"

import Link from "next/link"
import type { ReactNode } from "react"
import { useEffect } from "react"

const closeButtonClassName =
  "absolute right-3 top-3 z-[1000] flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-pink-500 via-purple-500 to-indigo-600 text-sm text-white shadow-xl transition active:scale-95 md:h-11 md:w-11 md:text-lg"

export default function ProductReviewModal({
  children,
  closeHref,
  onClose,
}: {
  children: ReactNode
  closeHref?: string
  onClose?: () => void
}) {
  useEffect(() => {
    const root = document.documentElement
    const originalRootOverflow = root.style.overflow
    const originalBodyOverflow = document.body.style.overflow

    root.style.overflow = "hidden"
    document.body.style.overflow = "hidden"

    return () => {
      root.style.overflow = originalRootOverflow
      document.body.style.overflow = originalBodyOverflow
    }
  }, [])

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[999] overflow-y-auto bg-black/70 backdrop-blur-sm"
    >
      <div className="relative mx-auto min-h-full w-full max-w-[95vw] bg-[#0f172a] p-3 md:max-w-[70vw] md:p-4">
        {onClose ? (
          <button
            type="button"
            onClick={onClose}
            className={closeButtonClassName}
            aria-label="Đóng"
          >
            ✕
          </button>
        ) : closeHref ? (
          <Link
            href={closeHref}
            className={closeButtonClassName}
            aria-label="Đóng"
          >
            ✕
          </Link>
        ) : null}
        <div className="h-full w-full">{children}</div>
      </div>
    </div>
  )
}

"use client"

import { useEffect, useState } from "react"
import UserProductItem from "./UserProductItem"
import Intro from "./Intro"
import type { ProductCardSummary } from "@/types/product"

export default function SlideShow({
  title,
  intro = "",
  category,
  type,
  reviewPath,

}: {
  title: string
  intro?: string
  category: string
  type: "skincare" | "makeup"
  reviewPath?: string
  }) {
  const [products, setProducts] = useState<ProductCardSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState("")

  const isSkincare = type === "skincare"

  const theme = isSkincare
    ? {
        border: "border-teal-300",
        borderSoft: "border-teal-300/30",
        text: "text-teal-400",
        textStrong: "text-teal-400",
        textLight: "text-teal-300",
        accent: "text-cyan-400",
        gradient: "from-emerald-500 via-teal-500 to-cyan-500",
        glow: "shadow-[0_0_25px_rgba(20,184,166,0.2)]",
      }
    : {
        border: "border-fuchsia-500",
        borderSoft: "border-fuchsia-500/30",
        text: "text-fuchsia-500",
        textStrong: "text-fuchsia-500",
        textLight: "text-fuchsia-300",
        accent: "text-pink-400",
        gradient: "from-purple-600 via-fuchsia-500 to-pink-500",
        glow: "shadow-[0_0_25px_rgba(236,72,153,0.2)]",
      }

  useEffect(() => {
    const controller = new AbortController()

    const load = async () => {
      try {
        setLoading(true)
        setLoadError("")

        const params = new URLSearchParams()

        if (category) {
          params.append("category", category)
        }

        params.append("limit", "20")
        params.append("page", "1")
        params.append("sort", "rating")
        params.append("includeTotal", "false")
        params.append("view", "card")

        const res = await fetch(`/api/list-products?${params}`, {
          signal: controller.signal,
        })

        if (!res.ok) {
          throw new Error("Không thể tải sản phẩm")
        }

        const data = await res.json()

        setProducts(data.products || [])
      } catch (error) {
        if (controller.signal.aborted) return
        console.error(error)
        setProducts([])
        setLoadError("Không thể tải danh sách sản phẩm. Em vui lòng thử lại.")
      } finally {
        setLoading(false)
      }
    }

    load()

    return () => controller.abort()
  }, [category])

  return (
      <section
        className={`
          relative
          w-full
          overflow-hidden
          rounded-2xl
          border
          ${theme.border}
          py-6
          ${theme.glow}
          md:py-10
        `}
      >
      <Intro
        title={title}
        intro={intro}
        titleClassName={theme.textStrong}
        introClassName={theme.text}
      />

      {loading && (
        <p className="mt-5 text-center text-sm text-gray-500">
          Đang tải sản phẩm...
        </p>
      )}

      {!loading && products.length > 0 && (
        <div className="mt-5 px-2 md:mt-8 md:px-6">
          <div
            className="
              grid
              grid-cols-2
              gap-2
              sm:gap-3
              md:grid-cols-5
              md:gap-4
            "
          >
            {products.map((product) => (
              <UserProductItem
                key={product.id}
                product={product}
                reviewPath={reviewPath}
              />
            ))}
          </div>
        </div>
      )}

      {!loading && products.length === 0 && (
        <p className={`mt-5 text-center text-sm ${loadError ? "text-red-300" : "text-gray-500"}`} role={loadError ? "alert" : undefined}>
          {loadError || "Chưa có sản phẩm phù hợp"}
        </p>
      )}
    </section>
  )
}
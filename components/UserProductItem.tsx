"use client"

import type { Product, ProductCardSummary } from "@/types/product"
import { useCallback, useEffect, useState, useSyncExternalStore } from "react"
import ProductReviewSlider from "./ProductReviewSlider"
import { formatPriceDisplay, formatNumber } from "@/utils/formatPrice"
import { FaGift, FaShop } from "react-icons/fa6";
import FlashSaleCountdown from "./FlashSaleCountdown"
import {useFlashSaleStatus} from "@/hooks/useFlashSaleStatus"
import Link from "next/link"
import { createProductSlug } from "@/utils/productSlug"

function isProductDetails(value: unknown): value is Product {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    typeof value.id === "number" &&
    "name" in value &&
    typeof value.name === "string" &&
    "reviews" in value &&
    Array.isArray(value.reviews) &&
    "ingredients" in value &&
    Array.isArray(value.ingredients) &&
    "productfilter" in value &&
    Array.isArray(value.productfilter)
  )
}

function subscribeToReviewPath(onStoreChange: () => void) {
  window.addEventListener("popstate", onStoreChange)
  window.addEventListener("product-review-path-change", onStoreChange)

  return () => {
    window.removeEventListener("popstate", onStoreChange)
    window.removeEventListener("product-review-path-change", onStoreChange)
  }
}

export default function UserProductItem({
  product,
  reviewPath,
}: {
  product: ProductCardSummary | Product
  reviewPath?: string
}) {

  const status = useFlashSaleStatus(
    product.flash_sale_start,
    product.flash_sale_end
  )

  const productSlug =
    product.slug?.trim() || createProductSlug(product.name)
  const productUrl = reviewPath
    ? `${reviewPath}/${encodeURIComponent(productSlug)}`
    : `?product-review=${encodeURIComponent(productSlug)}`
  const isProductReviewPath = useCallback(
    () => reviewPath
      ? window.location.pathname === productUrl
      : new URLSearchParams(window.location.search).get("product-review") === productSlug,
    [productSlug, productUrl, reviewPath],
  )
  const openReview = useSyncExternalStore(
    subscribeToReviewPath,
    isProductReviewPath,
    () => false,
  )
  const [reviewProduct, setReviewProduct] = useState<Product | null>(
    "reviews" in product ? product : null
  )
  const [reviewError, setReviewError] = useState("")
  const hasReviews = "has_reviews" in product
    ? product.has_reviews
    : product.reviews.length > 0

  function openReviewModal() {
    window.dispatchEvent(new Event("pause-all-videos"))
    window.history.pushState(
      { ...(window.history.state ?? {}), productReviewModal: true },
      "",
      productUrl,
    )
    window.dispatchEvent(new Event("product-review-path-change"))
  }

  function closeReviewModal() {
    if (isProductReviewPath()) {
      if (window.history.state?.productReviewModal) {
        window.history.back()
      } else if (reviewPath) {
        window.history.replaceState(window.history.state, "", reviewPath)
        window.dispatchEvent(new Event("product-review-path-change"))
      } else {
        const url = new URL(window.location.href)
        url.searchParams.delete("product-review")
        window.history.replaceState(
          window.history.state,
          "",
          `${url.pathname}${url.search}${url.hash}`,
        )
        window.dispatchEvent(new Event("product-review-path-change"))
      }
      return
    }
  }

  useEffect(() => {
    if (isProductReviewPath() && window.history.state?.productReviewModal) {
      const state = { ...window.history.state }
      delete state.productReviewModal
      window.history.replaceState(state, "", window.location.href)
    }
  }, [isProductReviewPath])

  useEffect(() => {
    if (!openReview || reviewProduct) return

    const controller = new AbortController()

    const loadReviewProduct = async () => {
      try {
        const response = await fetch(
          `/api/product-details/${encodeURIComponent(productSlug)}`,
          { signal: controller.signal },
        )

        if (!response.ok) {
          throw new Error("Không thể tải thông tin review sản phẩm")
        }

        const data: unknown = await response.json()

        if (!isProductDetails(data)) {
          throw new Error("Dữ liệu review sản phẩm không hợp lệ")
        }

        setReviewProduct(data)
      } catch (error) {
        if (controller.signal.aborted) return
        console.error(error)
        setReviewError("Không thể tải review sản phẩm. Em vui lòng thử lại.")
      }
    }

    void loadReviewProduct()

    return () => controller.abort()
  }, [openReview, productSlug, reviewProduct])

  function getFilterValues(product: Product | null, slug: string) {
    const group = product?.productfilter?.find((g) => g.slug === slug)
    return group?.filterValues.map((v) => ({ value: v.value, score: v.score })) || []
  }

  const skinCareList = getFilterValues(reviewProduct, "skin-care")
  const makeupList = getFilterValues(reviewProduct, "makeup")
  const effectList = [...skinCareList, ...makeupList]

  useEffect(() => {
    if (!openReview) return

    const originalOverflow = document.body.style.overflow

    document.body.style.overflow = "hidden"

    return () => {
      document.body.style.overflow = originalOverflow

    }
  }, [openReview])


  return (
    <>
      {/* QUICK SCAN */}
      <article
        className="
          group
          flex
          h-full
          w-full
          max-w-[250px]
          min-w-0
          flex-col
          overflow-hidden
          rounded-[clamp(10px,1.5vw,16px)]
          border
          border-pink-400/50
          bg-[#1b0625]
          shadow-lg
          transition
          hover:-translate-y-1
      "
      >
        {/* 01. IMAGE */}
        <div className="relative aspect-square overflow-hidden bg-white">
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
          />

          {/* SKIN TYPE */}
          {product.tags.length > 0 && (
            <span
              className="
            absolute
            left-[4%]
            top-[4%]
            inline-flex
            max-w-[88%]
            items-center
            overflow-hidden
            rounded-full
            border
            border-rose-400/80
            bg-[#d0011b]
            px-[clamp(2px,2vw,12px)]
            py-[clamp(2px,0.8vw,6px)]
            text-[clamp(6px,2vw,10px)]
            font-bold
            leading-tight
            text-[#FFD6C2]
            shadow-[0_0_10px_rgba(251,113,133,0.35)]
            backdrop-blur-md
          "
            >
              <span className={`truncate text-white`}>
                {product.tags[0].name}
              </span>
            </span>
          )}

        </div>

        <div
          className="
          flex
          min-w-0
          flex-1
          flex-col
          p-[clamp(6px,2vw,10px)]
        "
        >
          {/* 02. PRODUCT NAME */}

          <div className="mb-[clamp(3px,1vw,6px)]">
            <h2
              className={`
                line-clamp-2
                text-[clamp(9px,2.6vw,13px)]
                font-bold
                leading-[1.25]
                text-pink-500
                md:text-sm

              `}
            >
              {product.name}
            </h2>
          </div>

          {/* 08. DÒNG SẢN PHẨM */}
          {product.hook && (
            <div
              className="
              mt-[2px]
              line-clamp-2
              bg-gradient-to-r
              from-[#FFD76A]
              via-[#FFF3B0]
              via-[#FFFFFF]
              via-[#FFE08A]
              to-[#F6C64E]
              bg-[length:250%_100%]
              animate-[metalShine_3s_linear_infinite]
              bg-clip-text
              text-[clamp(6px,1.8vw,9px)]
              font-bold
              leading-[1.25]
              text-transparent
              drop-shadow-[0_0_4px_rgba(255,220,100,0.9)]
              "
            >
              {/* {skinTypeList.map(i=> i.value).join(" • ") } */} {product.hook}
            </div>
          )}
          {/* 05. PHÂN TÍCH */}
          {hasReviews && (
            <Link
              href={productUrl}
              onClick={(event) => {
                event.preventDefault()
                openReviewModal()
              }}
              className="
              mt-[clamp(4px,1.5vw,8px)]
              inline-flex
              max-w-full
              items-center
              gap-[clamp(2px,0.8vw,4px)]
              text-[clamp(7px,2vw,11px)]
              font-semibold
              leading-tight
              text-cyan-300
              underline
              decoration-cyan-300/70
              underline-offset-2
              transition
              hover:text-cyan-200
            "
            >
              <span className="truncate">
                Xem phân tích sản phẩm
              </span>

              <span className="shrink-0">
                →
              </span>
            </Link>
          )}

          {/* 06. GIÁ / KHỐI LƯỢNG */}
          <div
            className="
            mt-[clamp(4px,1.5vw,8px)]
            flex
            min-w-0
            items-baseline
            gap-[clamp(2px,0.8vw,6px)]
          "
          >
            <span
              className="
              min-w-0
              truncate
              whitespace-nowrap
              text-[clamp(10px,3.2vw,15px)]
              font-bold
              leading-tight
              text-red-500
            "
            >


              {formatPriceDisplay(
                product.best_price,
              )?.toLocaleString()}
            </span>

            {product.net_weight && (
              <>
                <span className="shrink-0 text-[clamp(8px,2vw,12px)] text-white">
                  /
                </span>

                <span
                  className="
                  min-w-0
                  truncate
                  whitespace-nowrap
                  text-[clamp(7px,2vw,10px)]
                  font-medium
                  text-red-300
                  md:text-[11px]
                "
                >
                  {product.net_weight}
                </span>
              </>
            )}
          </div>
          {/* 07. FLASH SALE */}
          {(status === "active" || status === "coming") && (
            <>
              <div
                className={`

              my-[10px]
              min-w-0
              truncate
              text-[clamp(8px,1.8vw,10px)]
              leading-tight
              text-wrap
              
              ${status === "coming" ? "text-gray-400 opacity-80" : "text-yellow-300"}

            `}
              >

                <span className="flex items-center gap-1">
                  <FaGift /> {product.promotion_program}
                </span>

                <FlashSaleCountdown
                  status={status}
                  timeStart={product.flash_sale_start}
                  timeEnd={product.flash_sale_end}
          
                />
              </div>

            </>

          )}


          {/* 09. NHÀ BÁN HÀNG UY TÍN */}

          {product.seller_name && (
            <div
              className="
            mt-[clamp(6px,2vw,10px)]
            border-t
            border-white/10
            pt-[clamp(5px,1.8vw,8px)]
          "
            >
              <div
                className="
              flex
              min-w-0
              items-center
              gap-[clamp(2px,0.8vw,6px)]
              text-[clamp(8px,1.8vw,10px)]
              leading-tight
            "
              >
                <span className="truncate font-semibold text-white ">
                  Thương hiệu {product.country}
                </span>
              </div>

              <div
                className="
              mt-[clamp(2px,0.8vw,4px)]
              truncate
              text-[clamp(7px,2vw,10px)]
              font-semibold
              text-lime-400
            "
              >
                <span className="flex items-center gap-1">
                  <FaShop />
                  {product.seller_name}
                </span>

              </div>

              <div
                className="
              mt-[clamp(2px,0.8vw,4px)]
              flex
              min-w-0
              items-center
              gap-[clamp(2px,0.7vw,4px)]
              overflow-hidden
              whitespace-nowrap
              text-[clamp(6px,1.7vw,10px)]
              text-slate-200/80
            "
              >
                <span className="shrink-0 text-yellow-300">
                  ★ {product.rating}
                </span>

                <span className="shrink-0">·</span>

                <span className="min-w-0 truncate">
                  {formatNumber(product.review_count)}+ đánh giá
                </span>

                <span className="shrink-0">·</span>

                <span className="min-w-0 truncate">
                  {formatNumber(product.sold)}+ đã bán
                </span>
              </div>
            </div>
          )}
          {/* {product.cta && (
            <div className="my-2 text-[10px] text-amber-300">
              👉 {product.cta}
            </div>
          )} */}

          {/* 10. MARKETPLACES */}
          <div
            className="
          mt-auto
          flex
          gap-[clamp(3px,1.2vw,6px)]
          pt-[clamp(7px,2.5vw,10px)]
          "
          >
            {product.tiktok_shop_link ? (
              <a
                href={product.tiktok_shop_link}
                target="_blank"
                rel="noopener noreferrer"
                className="
                relative
                flex
                h-[clamp(24px,8vw,32px)]
                min-w-0
                flex-1
                items-center
                justify-center
                overflow-hidden
                rounded-[clamp(6px,1.5vw,8px)]
                bg-[linear-gradient(135deg,#3b82f6,#8b5cf6)]
                px-1
                text-[clamp(7px,2vw,11px)]
                font-semibold
                text-white
                ring-1
                ring-white/15
                transition
                active:scale-95
                md:h-9
              "
              >
                <span className="absolute inset-0 bg-[linear-gradient(120deg,transparent,rgba(255,255,255,0.18),transparent)] animate-[shine_4s_linear_infinite]" />

                  {/* <span className="shrink-0 text-yellow-300">
                    ★ {product.rating}
                  </span>  */}
                  Tiktok
              </a>
            ) : (
              <span
                className="
                flex
                h-[clamp(24px,8vw,32px)]
                min-w-0
                flex-1
                items-center
                justify-center
                rounded-[clamp(6px,1.5vw,8px)]
                bg-[linear-gradient(135deg,#3b82f6,#8b5cf6)]
                px-1
                text-[clamp(7px,2vw,10px)]
                font-semibold
                text-gray-300
                ring-1
                ring-white/10
                opacity-50
              "
              >
                TikTok
              </span>
            )}

            {product.affiliate_link ? (
              <a
                href={product.affiliate_link}
                target="_blank"
                rel="noopener noreferrer"
                className="
                relative
                flex
                h-[clamp(24px,8vw,32px)]
                min-w-0
                flex-1
                items-center
                justify-center
                overflow-hidden
                rounded-[clamp(6px,1.5vw,8px)]
                bg-[linear-gradient(135deg,#f50fb0,#dd034c)]
                px-1
                text-[clamp(8px,2vw,11px)]
                font-semibold
                text-white
                transition
                active:scale-95
                md:h-9
              "
              >
                <span className="absolute inset-0 bg-[linear-gradient(120deg,transparent,rgba(255,255,255,0.45),transparent)] animate-[shine_4s_linear_infinite]" />

                <span className="relative z-10 truncate">
                  {/* <span className="shrink-0 text-yellow-300">
                    ★ {product.rating}
                  </span>  */}
                  Big Deal 12.12
                </span>
              </a>
            ) : (
              <span
                className="
                flex
                h-[clamp(24px,8vw,32px)]
                min-w-0
                flex-1
                items-center
                justify-center
                rounded-[clamp(6px,1.5vw,8px)]
                bg-white/5
                px-1
                text-[clamp(7px,2vw,11px)]
                font-semibold
                text-gray-500
                ring-1
                ring-white/10
              "
              >
                Shopee
              </span>
            )}
          </div>
        </div>
      </article>

      {/* DETAIL REVIEW */}
      {openReview && (
        <div
          className="
      fixed
      inset-0
      z-[999]
      overflow-y-auto
      bg-black/70
      backdrop-blur-sm
    "
        >
          <div
            className="
        relative
        mx-auto
        min-h-full
        w-full
        max-w-[95vw]
        bg-[#0f172a]
        p-3
        md:max-w-[70vw]
        md:p-4

      "
          >
            <button
              onClick={closeReviewModal}
              className="absolute right-3 top-3 z-[1000] flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-pink-500 via-purple-500 to-indigo-600 text-sm text-white shadow-xl transition active:scale-95 md:h-11 md:w-11 md:text-lg"
              aria-label="Đóng"
            >
              ✕
            </button>

            <div className="h-full w-full">
              {!reviewProduct ? (
                <p className="text-center text-sm text-gray-400" role={reviewError ? "alert" : undefined}>
                  {reviewError || "Đang tải review sản phẩm..."}
                </p>
              ) : reviewProduct.reviews.length === 0 ? (
                <p className="text-center text-sm text-gray-400">
                  Reviews đang được cập nhật...
                </p>
              ) : (
                // <ProductReviewSlider
                //   short_description={product.short_description || ""}
                //   productName={product.name}
                //   affiliateLink={product.affiliate_link}
                //   reviews={product.reviews}
                //   benefit={product.benefits}
                //   usage={product.usage}
                //   ingredient={product.ingredients}
                //   cta={product.cta}
                // />
                <ProductReviewSlider
                  reviews={reviewProduct.reviews}
                  short_description={reviewProduct.short_description}
                  productName={reviewProduct.name}
                  hook={reviewProduct.hook}
                  status={status}
                  timeS={reviewProduct.flash_sale_start}
                  timeE={reviewProduct.flash_sale_end}
                  tiktokShopLink={reviewProduct.tiktok_shop_link}
                  affiliateLink={reviewProduct.affiliate_link}
                  promotionProgram={reviewProduct.promotion_program}
                  rating={reviewProduct.rating}
                  cta={reviewProduct.cta}
                  reviewData={{
                    effectiveness: {
                      summary: reviewProduct.benefits,

                      scores: effectList.map((item) => ({
                        label: item.value,
                        score: item.score,
                      })) ?? [],

                      strengths: reviewProduct.benefits.split(".") ?? [],
                      limitations: reviewProduct.limitations?.split(".") ?? [],

                    },

                    ingredients: {
                      summary: reviewProduct.ingredients_summary,

                      highlights: reviewProduct.ingredients,

                      safety: {
                        // score: 8.2,

                        summary: reviewProduct.ingredients_summary,

                        // cautions: [
                        //   "Da rất nhạy cảm nên kiểm tra kỹ bảng thành phần trước khi sử dụng.",
                        // ],
                      },
                    },

                    suitability: {
                      // summary:
                      //   "Phù hợp nhất với người ưu tiên dưỡng ẩm và cải thiện tình trạng da thiếu nước.",

                      skinTypes: reviewProduct.productfilter
                        ?.find((filter) => filter.slug === "loai-da")
                        ?.filterValues.map((item) => ({
                          label: item.value,
                          score: item.score,
                        })) ?? [],

                      concerns: [
                        {
                          label: "Thiếu nước",
                          score: 9.3,
                        },
                        {
                          label: "Khô căng",
                          score: 9,
                        },
                        {
                          label: "Cần làm dịu",
                          score: 8.2,
                        },
                        {
                          label: "Mụn",
                          score: 4,
                        },
                      ],

                      bestFor: reviewProduct.usage?.split(".") ?? [],

                      avoidOrConsider: reviewProduct.limitations?.split(".") ?? [],
                    },

                    experience: {
                      texture: "Lỏng nhẹ",
                      absorption: "Khá nhanh",
                      finish: "Ẩm mượt",

                      timeline: [
                        {
                          label: "Ngay sau khi dùng",
                          description:
                            "Da có thể cảm nhận mềm và ẩm hơn.",
                        },
                        {
                          label: "Sau 1–2 tuần",
                          description:
                            "Có thể bắt đầu đánh giá mức độ cải thiện cảm giác khô căng nếu sản phẩm phù hợp.",
                        },
                        {
                          label: "Sau 4–8 tuần",
                          description:
                            "Đánh giá hiệu quả duy trì và mức độ phù hợp trong toàn bộ routine.",
                        },
                      ],

                      feedback: {
                        positive: [
                          "Khả năng cấp ẩm tốt.",
                          "Dễ kết hợp với các bước skincare khác.",
                        ],

                        negative: [
                          "Không phù hợp nếu kỳ vọng treatment chuyên sâu.",
                        ],
                      },
                    },

                    reliability: {
                      brandFoundedYear: reviewProduct.founded_year,
                      marketCount: reviewProduct.market_count,
                      standand: reviewProduct.standand,

                      brand: reviewProduct.brand,
                      distributorType: reviewProduct.seller_type,
                      origin: reviewProduct.country,

                      distributor: reviewProduct.seller_name,

                      strengths: {
                        trust: reviewProduct.trust,
                        sold: reviewProduct.sold,
                        rating: reviewProduct.rating
                      }

                      // cautions: [
                      //   "Độ tin cậy của nơi bán cần được đánh giá riêng theo từng nhà phân phối.",
                      // ],
                    },
                  }}
                />
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}

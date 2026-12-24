import type { Metadata } from "next"
import { cache } from "react"
import { notFound, redirect } from "next/navigation"
import Footer from "@/components/Footer"
import Navbar from "@/components/Navbar"
import ProductReviewModal from "@/components/ProductReviewModal"
import ProductReviewSlider from "@/components/ProductReviewSlider"
import { getProductBySlug } from "@/lib/products/get-product"
import { createProductReviewData } from "@/lib/products/product-review-data"
import type { Product } from "@/types/product"
import { getFlashSaleStatus } from "@/utils/flashSaleStatus"

export const dynamic = "force-dynamic"

type ProductPageProps = {
  params: Promise<{
    topic: string
    category: string
    slug: string
  }>
}

const getCachedProduct = cache(getProductBySlug)

function getCanonicalPath(product: Product): string | null {
  if (!product.topic_slug || !product.category_slug || !product.slug) {
    return null
  }

  return `/xinh-dep/${encodeURIComponent(product.topic_slug)}/${encodeURIComponent(product.category_slug)}/${encodeURIComponent(product.slug)}`
}

function getProductDescription(product: Product): string {
  return (
    product.short_description ||
    product.benefits ||
    `Thông tin sản phẩm ${product.name} tại Dear My Darling.`
  )
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params
  const product = await getCachedProduct(slug)

  if (!product) {
    return {
      title: "Không tìm thấy sản phẩm",
      robots: { index: false, follow: true },
    }
  }

  const canonicalPath = getCanonicalPath(product)

  if (!canonicalPath) {
    return {
      title: product.name,
      description: getProductDescription(product),
      robots: { index: false, follow: true },
    }
  }

  return {
    title: `${product.name} - Thông tin và phân tích sản phẩm`,
    description: getProductDescription(product),
    alternates: { canonical: canonicalPath },
    openGraph: {
      title: `${product.name} | Dear My Darling`,
      description: getProductDescription(product),
      url: canonicalPath,
      siteName: "Dear My Darling",
      locale: "vi_VN",
      type: "website",
      ...(product.image ? { images: [product.image] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: `${product.name} | Dear My Darling`,
      description: getProductDescription(product),
      ...(product.image ? { images: [product.image] } : {}),
    },
  }
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { topic, category, slug } = await params
  const product = await getCachedProduct(slug)

  if (!product) notFound()

  const canonicalPath = getCanonicalPath(product)

  if (!canonicalPath) notFound()

  const canonicalSegments = canonicalPath.split("/").slice(2)
  if (
    topic !== decodeURIComponent(canonicalSegments[0]) ||
    category !== decodeURIComponent(canonicalSegments[1]) ||
    slug !== decodeURIComponent(canonicalSegments[2])
  ) {
    redirect(canonicalPath)
  }

  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: getProductDescription(product),
    ...(product.image ? { image: [product.image] } : {}),
    ...(product.brand ? { brand: { "@type": "Brand", name: product.brand } } : {}),
    ...(product.category_name ? { category: product.category_name } : {}),
    ...(product.best_price > 0
      ? {
          offers: {
            "@type": "Offer",
            priceCurrency: "VND",
            price: product.best_price,
            url: `https://www.dearmydarling.com${canonicalPath}`,
          },
        }
      : {}),
    ...(product.rating > 0 && product.review_count > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: product.rating,
            reviewCount: product.review_count,
          },
        }
      : {}),
  }

  const closeHref = `/xinh-dep?topic=${encodeURIComponent(topic)}&category=${encodeURIComponent(category)}`

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-[#100818]" />

      <ProductReviewModal closeHref={closeHref}>
        {product.reviews.length > 0 ? (
          <ProductReviewSlider
            reviews={product.reviews}
            short_description={product.short_description}
            productName={product.name}
            hook={product.hook}
            status={getFlashSaleStatus(product.flash_sale_start, product.flash_sale_end)}
            timeS={product.flash_sale_start}
            timeE={product.flash_sale_end}
            tiktokShopLink={product.tiktok_shop_link}
            affiliateLink={product.affiliate_link}
            promotionProgram={product.promotion_program}
            rating={product.rating}
            cta={product.cta}
            reviewData={createProductReviewData(product)}
          />
        ) : (
          <p className="text-center text-sm text-gray-400">
            Reviews đang được cập nhật...
          </p>
        )}
      </ProductReviewModal>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(productSchema).replace(/</g, "\\u003c"),
        }}
      />
      <Footer />
    </>
  )
}

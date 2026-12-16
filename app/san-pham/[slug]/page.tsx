import type { Metadata } from "next"
import { cache } from "react"
import Link from "next/link"
import { notFound } from "next/navigation"
import Script from "next/script"
import Navbar from "@/components/Navbar"
import Footer from "@/components/Footer"
import ProductReviewSlider from "@/components/ProductReviewSlider"
import { getProductBySlug } from "@/lib/products/get-product"
import { formatPriceDisplay } from "@/utils/formatPrice"

type PageProps = {
  params: Promise<{ slug: string }>
}

const getProductForRequest = cache(getProductBySlug)

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const product = await getProductForRequest(slug)

  if (!product) {
    return {
      title: "Không tìm thấy sản phẩm",
      robots: { index: false, follow: false },
    }
  }

  const title = `${product.name} – Review, Thành phần và Giá`
  const description = product.short_description ||
    product.benefits ||
    `Khám phá thông tin, review và lựa chọn mua ${product.name} tại Dear My Darling.`

  return {
    title,
    description,
    alternates: {
      canonical: `/san-pham/${product.slug || slug}`,
    },
    openGraph: {
      title: `${title} | Dear My Darling`,
      description,
      url: `https://dearmydarling.com/san-pham/${product.slug || slug}`,
      siteName: "DearMyDarling",
      locale: "vi_VN",
      type: "website",
      images: product.image
        ? [{ url: product.image, alt: product.name }]
        : undefined,
    },
  }
}

export default async function ProductPage({ params }: PageProps) {
  const { slug } = await params
  const product = await getProductForRequest(slug)

  if (!product) notFound()

  const skinTypes = product.productfilter
    .find((group) => group.slug === "loai-da")
    ?.filterValues.map((item) => ({
      label: item.value,
      score: item.score,
    })) || []

  const effectList = product.productfilter
    .filter((group) =>
      group.slug === "skin-care" || group.slug === "makeup"
    )
    .flatMap((group) => group.filterValues)

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: product.image ? [product.image] : undefined,
    description: product.short_description || product.benefits,
    brand: product.brand
      ? { "@type": "Brand", name: product.brand }
      : undefined,
    offers: product.best_price
      ? {
          "@type": "Offer",
          priceCurrency: "VND",
          price: product.best_price,
          url: product.affiliate_link || product.product_link || undefined,
          availability: "https://schema.org/InStock",
        }
      : undefined,
  }

  return (
    <main className="min-h-screen">
      <Navbar />
      <Script
        id={`product-jsonld-${product.id}`}
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      <article className="mx-auto max-w-6xl px-4 py-8 md:py-12">
        <nav aria-label="Đường dẫn" className="mb-5 text-sm text-fuchsia-300">
          <Link href="/" className="hover:text-pink-300">Trang chủ</Link>
          <span className="mx-2">/</span>
          <Link href="/xinh-dep" className="hover:text-pink-300">Sản phẩm làm đẹp</Link>
        </nav>

        <div className="grid gap-8 md:grid-cols-[minmax(280px,420px)_1fr]">
          <div className="overflow-hidden rounded-2xl border border-pink-400/30 bg-white">
            {product.image ? (
              <img
                src={product.image}
                alt={product.name}
                className="aspect-square h-full w-full object-cover"
              />
            ) : null}
          </div>

          <div>
            {product.brand ? (
              <p className="mb-2 text-sm font-semibold text-fuchsia-300">
                {product.brand}
              </p>
            ) : null}

            <h1 className="text-3xl font-bold text-pink-400 md:text-4xl">
              {product.name}
            </h1>

            {product.hook ? (
              <p className="mt-3 text-lg font-medium text-amber-200">
                {product.hook}
              </p>
            ) : null}

            {product.short_description ? (
              <p className="mt-5 leading-relaxed text-white/80">
                {product.short_description}
              </p>
            ) : null}

            <div className="mt-6 flex flex-wrap items-end gap-3">
              {product.best_price ? (
                <strong className="text-2xl text-pink-300">
                  {formatPriceDisplay(product.best_price)}
                </strong>
              ) : null}
              {product.original_price > product.best_price ? (
                <span className="text-sm text-white/50 line-through">
                  {formatPriceDisplay(product.original_price)}
                </span>
              ) : null}
              {product.rating ? (
                <span className="text-sm text-amber-200">
                  {product.rating.toFixed(1)} / 5
                  {product.review_count ? ` · ${product.review_count} đánh giá` : ""}
                </span>
              ) : null}
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              {product.affiliate_link ? (
                <a
                  href={product.affiliate_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full bg-pink-500 px-5 py-3 font-semibold text-white"
                >
                  {product.cta || "Xem nơi mua"}
                </a>
              ) : product.product_link ? (
                <a
                  href={product.product_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full bg-pink-500 px-5 py-3 font-semibold text-white"
                >
                  {product.cta || "Xem sản phẩm"}
                </a>
              ) : null}
            </div>
          </div>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {product.benefits ? (
            <section className="rounded-2xl border border-white/10 bg-white/5 p-5">
              <h2 className="text-xl font-bold text-teal-300">Công dụng</h2>
              <p className="mt-3 leading-relaxed text-white/80">{product.benefits}</p>
            </section>
          ) : null}

          {product.usage ? (
            <section className="rounded-2xl border border-white/10 bg-white/5 p-5">
              <h2 className="text-xl font-bold text-teal-300">Cách sử dụng</h2>
              <p className="mt-3 leading-relaxed text-white/80">{product.usage}</p>
            </section>
          ) : null}

          {product.ingredients_summary ? (
            <section className="rounded-2xl border border-white/10 bg-white/5 p-5">
              <h2 className="text-xl font-bold text-teal-300">Thành phần</h2>
              <p className="mt-3 leading-relaxed text-white/80">
                {product.ingredients_summary}
              </p>
              {product.ingredients.length ? (
                <ul className="mt-4 list-disc space-y-2 pl-5 text-white/75">
                  {product.ingredients.map((ingredient) => (
                    <li key={ingredient.id}>{ingredient.name}</li>
                  ))}
                </ul>
              ) : null}
            </section>
          ) : null}

          {product.limitations ? (
            <section className="rounded-2xl border border-white/10 bg-white/5 p-5">
              <h2 className="text-xl font-bold text-teal-300">Lưu ý</h2>
              <p className="mt-3 leading-relaxed text-white/80">{product.limitations}</p>
            </section>
          ) : null}
        </div>

        {product.reviews.length ? (
          <section className="mt-10">
            <h2 className="mb-5 text-2xl font-bold text-pink-400">Review sản phẩm</h2>
            <div className="mx-auto max-w-2xl overflow-hidden rounded-2xl">
              <ProductReviewSlider
                reviews={product.reviews}
                short_description={product.short_description}
                productName={product.name}
                hook={product.hook}
                affiliateLink={product.affiliate_link}
                tiktokShopLink={product.tiktok_shop_link}
                rating={product.rating}
                cta={product.cta}
                promotionProgram={product.promotion_program}
                timeS={product.flash_sale_start}
                timeE={product.flash_sale_end}
                reviewData={{
                  effectiveness: {
                    summary: product.benefits,
                    scores: effectList.map((item) => ({
                      label: item.value,
                      score: item.score,
                    })),
                    strengths: product.benefits.split(".").filter(Boolean),
                    limitations: product.limitations.split(".").filter(Boolean),
                  },
                  ingredients: {
                    summary: product.ingredients_summary,
                    highlights: product.ingredients,
                  },
                  suitability: {
                    skinTypes,
                    bestFor: product.usage.split(".").filter(Boolean),
                    avoidOrConsider: product.limitations.split(".").filter(Boolean),
                  },
                  reliability: {
                    brandFoundedYear: product.founded_year || undefined,
                    marketCount: product.market_count,
                    standand: product.standand,
                    brand: product.brand,
                    origin: product.country,
                    distributorType: product.seller_type,
                    distributor: product.seller_name,
                    strengths: {
                      sold: product.sold,
                      rating: product.rating,
                      trust: product.trust,
                    },
                  },
                }}
              />
            </div>
          </section>
        ) : null}
      </article>

      <Footer />
    </main>
  )
}

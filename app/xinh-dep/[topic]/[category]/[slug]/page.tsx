import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { cache } from "react"
import { notFound, redirect } from "next/navigation"
import Footer from "@/components/Footer"
import Navbar from "@/components/Navbar"
import { getProductBySlug } from "@/lib/products/get-product"
import type { Product } from "@/types/product"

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
            url: `https://dearmydarling.com${canonicalPath}`,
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

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-[#100818] px-4 py-8 text-white">
        <article className="mx-auto max-w-5xl">
          <nav aria-label="Breadcrumb" className="mb-6 text-sm text-pink-200">
            <Link href="/xinh-dep" className="hover:underline">
              Xinh đẹp
            </Link>
            <span className="mx-2" aria-hidden="true">/</span>
            <Link href={`/xinh-dep/${encodeURIComponent(topic)}/${encodeURIComponent(category)}`} className="hover:underline">
              {product.category_name || category}
            </Link>
            <span className="mx-2" aria-hidden="true">/</span>
            <span aria-current="page">{product.name}</span>
          </nav>

          <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
            {product.image && (
              <Image
                src={product.image}
                alt={product.name}
                width={640}
                height={640}
                unoptimized
                priority
                className="h-auto w-full rounded-2xl bg-white object-contain"
              />
            )}

            <div>
              <h1 className="text-3xl font-bold text-pink-300">{product.name}</h1>
              {product.brand && (
                <p className="mt-2 text-gray-300">Thương hiệu: {product.brand}</p>
              )}
              {product.short_description && (
                <p className="mt-5 leading-7 text-gray-200">{product.short_description}</p>
              )}

              {product.best_price > 0 && (
                <p className="mt-5 text-2xl font-semibold text-rose-300">
                  {new Intl.NumberFormat("vi-VN").format(product.best_price)} đ
                  {product.net_weight && (
                    <span className="ml-2 text-base font-normal text-gray-300">
                      / {product.net_weight}
                    </span>
                  )}
                </p>
              )}

              {product.rating > 0 && (
                <p className="mt-3 text-gray-300">
                  Đánh giá: {product.rating}
                  {product.review_count > 0 && ` (${product.review_count} đánh giá)`}
                </p>
              )}

              {product.affiliate_link && (
                <a
                  href={product.affiliate_link}
                  target="_blank"
                  rel="sponsored noreferrer"
                  className="mt-6 inline-flex rounded-full bg-pink-600 px-6 py-3 font-semibold text-white hover:bg-pink-500"
                >
                  Xem nơi bán
                </a>
              )}
            </div>
          </div>

          <div className="mt-10 space-y-8">
            {product.benefits && (
              <section>
                <h2 className="text-xl font-semibold text-pink-200">Công dụng</h2>
                <p className="mt-3 whitespace-pre-line leading-7 text-gray-200">
                  {product.benefits}
                </p>
              </section>
            )}

            {product.ingredients_summary && (
              <section>
                <h2 className="text-xl font-semibold text-pink-200">Thành phần nổi bật</h2>
                <p className="mt-3 whitespace-pre-line leading-7 text-gray-200">
                  {product.ingredients_summary}
                </p>
              </section>
            )}

            {product.ingredients.length > 0 && (
              <section>
                <h2 className="text-xl font-semibold text-pink-200">Thông tin thành phần</h2>
                <ul className="mt-3 space-y-4">
                  {product.ingredients.map((ingredient) => (
                    <li key={ingredient.id} className="rounded-xl border border-white/10 p-4">
                      <h3 className="font-semibold">{ingredient.name}</h3>
                      {ingredient.inci_name && (
                        <p className="mt-1 text-sm text-gray-400">
                          INCI: {ingredient.inci_name}
                        </p>
                      )}
                      {ingredient.description && (
                        <p className="mt-2 leading-6 text-gray-200">{ingredient.description}</p>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {product.usage && (
              <section>
                <h2 className="text-xl font-semibold text-pink-200">Cách sử dụng</h2>
                <p className="mt-3 whitespace-pre-line leading-7 text-gray-200">
                  {product.usage}
                </p>
              </section>
            )}
          </div>
        </article>
      </main>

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

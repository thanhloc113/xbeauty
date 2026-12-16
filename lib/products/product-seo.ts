import type { Metadata } from "next"
import { sql } from "@/lib/db"
import type { Product } from "@/types/product"

const SITE_URL = "https://dearmydarling.com"

export async function getCanonicalProductPath(
  product: Pick<Product, "category_id" | "slug">,
): Promise<string | null> {
  const categoryId = Number(product.category_id)
  const productSlug = String(product.slug || "").trim()

  if (!Number.isInteger(categoryId) || categoryId <= 0 || !productSlug) {
    return null
  }

  const route = (await sql`
    SELECT t.slug AS topic_slug, c.slug AS category_slug
    FROM topic_categories tc
    JOIN topics t ON t.id = tc.topic_id
    JOIN product_categories c ON c.id = tc.category_id
    WHERE tc.category_id = ${categoryId}
      AND tc.display_order > 0
    ORDER BY tc.display_order ASC, t.id ASC
    LIMIT 1
  `)[0]

  const topicSlug = String(route?.topic_slug || "").trim()
  const categorySlug = String(route?.category_slug || "").trim()

  if (!topicSlug || !categorySlug) return null

  return `/xinh-dep/${encodeURIComponent(topicSlug)}/${encodeURIComponent(categorySlug)}/${encodeURIComponent(productSlug)}`
}

export function createProductMetadata(
  product: Product,
  canonicalPath: string,
): Metadata {
  const title = `${product.name} – Review, Thành phần và Giá`
  const description = product.short_description ||
    product.benefits ||
    `Khám phá thông tin, review và lựa chọn mua ${product.name} tại Dear My Darling.`

  return {
    title,
    description,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      title: `${title} | Dear My Darling`,
      description,
      url: new URL(canonicalPath, SITE_URL).toString(),
      siteName: "DearMyDarling",
      locale: "vi_VN",
      type: "website",
      images: product.image
        ? [{ url: product.image, alt: product.name }]
        : undefined,
    },
  }
}

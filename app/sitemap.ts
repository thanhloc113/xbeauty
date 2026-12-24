import type { MetadataRoute } from "next"
import { sql } from "@/lib/db"
import { createProductSlug } from "@/utils/productSlug"

export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await sql`
    SELECT DISTINCT ON (p.id)
      p.name,
      p.slug,
      c.slug AS category_slug,
      t.slug AS topic_slug
    FROM products p
    JOIN product_categories c ON c.id = p.category_id
    JOIN topic_categories tc
      ON tc.category_id = p.category_id
      AND tc.display_order > 0
    JOIN topics t ON t.id = tc.topic_id
    WHERE p.is_active = true
    ORDER BY
      p.id,
      tc.display_order ASC NULLS LAST,
      t.id ASC NULLS LAST
  `

  const baseUrl = "https://www.dearmydarling.com"
  const staticEntries: MetadataRoute.Sitemap = [
    { url: baseUrl, changeFrequency: "weekly", priority: 1 },
    { url: `${baseUrl}/xinh-dep`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${baseUrl}/di-bien`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${baseUrl}/nhan-qua`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${baseUrl}/troi-mua`, changeFrequency: "monthly", priority: 0.6 },
    {
      url: `${baseUrl}/kien-thuc-skincare/da-kho-tuoi-30`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/kien-thuc-skincare/chong-lao-hoa-som-tuoi-25`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
  ]
  const urls = new Set(staticEntries.map((entry) => entry.url))
  const productEntries: MetadataRoute.Sitemap = []

  for (const product of products) {
    const slug =
      String(product.slug || "").trim() ||
      createProductSlug(String(product.name || ""))
    const topicSlug = String(product.topic_slug || "").trim()
    const categorySlug = String(product.category_slug || "").trim()

    if (!slug) continue

    if (!topicSlug || !categorySlug) continue

    const productPath = `/xinh-dep/${encodeURIComponent(topicSlug)}/${encodeURIComponent(categorySlug)}/${encodeURIComponent(slug)}`
    const url = `${baseUrl}${productPath}`
    if (urls.has(url)) continue
    urls.add(url)

    productEntries.push({
      url,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })
  }

  return [...staticEntries, ...productEntries]
}

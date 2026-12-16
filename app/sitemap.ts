import type { MetadataRoute } from "next"
import { sql } from "@/lib/db"
import { createProductSlug } from "@/utils/productSlug"

export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await sql`
    SELECT name, slug
    FROM products
    WHERE is_active = true
  `

  const baseUrl = "https://dearmydarling.com"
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

    if (!slug) continue

    const url = `${baseUrl}/san-pham/${encodeURIComponent(slug)}`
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

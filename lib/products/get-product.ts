import { sql } from "@/lib/db"
import { createProductSlug } from "@/utils/productSlug"
import type { Product } from "@/types/product"

export async function getProductBySlug(slug: string): Promise<Product | null> {
  let row = (await sql`
    SELECT
      p.*,
      c.name AS category_name,
      c.slug AS category_slug,
      (
        SELECT t.slug
        FROM topic_categories tc
        JOIN topics t ON t.id = tc.topic_id
        WHERE tc.category_id = p.category_id
          AND tc.display_order > 0
        ORDER BY tc.display_order ASC, t.id ASC
        LIMIT 1
      ) AS topic_slug
    FROM products p
    LEFT JOIN product_categories c ON c.id = p.category_id
    WHERE p.is_active = true AND p.slug = ${slug}
    LIMIT 1
  `)[0]

  if (!row) {
    const legacyCandidates = await sql`
      SELECT id, name, slug
      FROM products
      WHERE is_active = true
        AND (
          slug IS NULL
          OR BTRIM(slug) = ''
          OR BTRIM(slug) = ${slug}
        )
    `

    const legacyProduct = legacyCandidates.find((item) => {
      const existingSlug = String(item.slug || "").trim()
      return existingSlug
        ? existingSlug === slug
        : createProductSlug(String(item.name || "")) === slug
    })

    if (!legacyProduct) return null

    row = (await sql`
      SELECT
        p.*,
        c.name AS category_name,
        c.slug AS category_slug,
        (
          SELECT t.slug
          FROM topic_categories tc
          JOIN topics t ON t.id = tc.topic_id
          WHERE tc.category_id = p.category_id
            AND tc.display_order > 0
          ORDER BY tc.display_order ASC, t.id ASC
          LIMIT 1
        ) AS topic_slug
      FROM products p
      LEFT JOIN product_categories c ON c.id = p.category_id
      WHERE p.is_active = true AND p.id = ${legacyProduct.id}
      LIMIT 1
    `)[0]
  }

  if (!row) return null

  const productId = Number(row.id)

  const [ingredients, reviews, tags, filters] = await Promise.all([
    sql`
      SELECT
        i.id,
        i.slug,
        i.name,
        i.inci_name,
        i.description,
        i.cautions,
        pim.position,
        pim.concentration,
        pim.notes
      FROM product_ingredients_map pim
      JOIN ingredients i ON i.id = pim.ingredient_id
      WHERE pim.product_id = ${productId}
      ORDER BY pim.position ASC
    `,
    sql`
      SELECT id, media_type, media_url, display_order
      FROM product_reviews
      WHERE product_id = ${productId}
      ORDER BY display_order ASC
    `,
    sql`
      SELECT t.id, t.name, t.slug
      FROM product_tag_map ptm
      JOIN tags t ON t.id = ptm.tag_id
      WHERE ptm.product_id = ${productId}
    `,
    sql`
      SELECT
        pf.id,
        pf.slug,
        pf.name,
        json_agg(
          jsonb_build_object(
            'id', pfv.id,
            'slug', pfv.slug,
            'value', pfv.value,
            'score', pfm.score
          )
          ORDER BY pfv.id
        ) AS "filterValues"
      FROM product_filter_map pfm
      JOIN product_filter_value pfv ON pfv.id = pfm.product_filter_value_id
      JOIN product_filter pf ON pf.id = pfv.product_filter_id
      WHERE pfm.product_id = ${productId}
      GROUP BY pf.id, pf.slug, pf.name
      ORDER BY pf.id ASC
    `,
  ])

  return {
    id: productId,
    slug: String(row.slug || createProductSlug(String(row.name || ""))),
    category_name: String(row.category_name || ""),
    category_slug: String(row.category_slug || ""),
    topic_slug: String(row.topic_slug || ""),
    name: String(row.name || ""),
    image: String(row.image || ""),
    affiliate_link: String(row.affiliate_link || ""),
    tiktok_shop_link: String(row.tiktok_shop_link || ""),
    short_description: String(row.short_description || ""),
    benefits: String(row.benefits || ""),
    ingredients_summary: String(row.ingredients_summary || ""),
    ingredients: ingredients as Product["ingredients"],
    usage: String(row.usage || ""),
    best_price: Number(row.best_price || 0),
    original_price: Number(row.original_price || 0),
    rating: Number(row.rating || 0),
    review_count: Number(row.review_count || 0),
    sold: Number(row.sold || 0),
    flash_sale_start: String(row.flash_sale_start || ""),
    flash_sale_end: String(row.flash_sale_end || ""),
    product_link: String(row.product_link || ""),
    category_id: Number(row.category_id || 0),
    hook: String(row.hook || ""),
    cta: String(row.cta || ""),
    reviews: reviews as Product["reviews"],
    tags: tags as Product["tags"],
    productfilter: filters as Product["productfilter"],
    promotion_program: row.promotion_program
      ? String(row.promotion_program)
      : undefined,
    net_weight: String(row.net_weight || ""),
    seller_type: String(row.seller_type || ""),
    seller_name: String(row.seller_name || ""),
    limitations: String(row.limitations || ""),
    brand: String(row.brand || ""),
    founded_year: Number(row.founded_year || 0),
    market_count: String(row.market_count || ""),
    country: String(row.country || ""),
    standand: String(row.standand || ""),
    trust: String(row.trust || ""),
  }
}

import { sql } from "@/lib/db"

export async function GET(req: Request) {

  const { searchParams } = new URL(req.url)

  const category = searchParams.get("category")
  const search = searchParams.get("search")
  const includeTotal = searchParams.get("includeTotal") !== "false"

  const requestedPage = Number(searchParams.get("page") ?? 1)
  const requestedLimit = Number(searchParams.get("limit") ?? 20)
  const page = Number.isInteger(requestedPage) && requestedPage > 0
    ? requestedPage
    : 1
  const limit = Number.isInteger(requestedLimit) && requestedLimit > 0
    ? Math.min(requestedLimit, 100)
    : 20

  const offset = (page - 1) * limit
  const view = searchParams.get("view")

  /* COUNT */

  let total: number | undefined

  if (includeTotal) {
    const countResult = await sql`
      SELECT COUNT(*) as total
      FROM products p
      LEFT JOIN product_categories c
      ON p.category_id = c.id
      WHERE
        p.is_active = true
        AND (${category}::text IS NULL OR c.slug = ${category})
        AND (${search}::text IS NULL OR p.name ILIKE '%' || ${search} || '%')
    `

    total = Number(countResult[0].total)
  }

  if (view === "card") {
    const products = await sql`
      SELECT
        p.id,
        p.slug,
        p.name,
        p.image,
        p.affiliate_link,
        p.tiktok_shop_link,
        p.best_price,
        p.rating,
        p.review_count,
        p.sold,
        p.hook,
        p.promotion_program,
        p.net_weight,
        p.seller_name,
        p.country,
        (p.flash_sale_start AT TIME ZONE 'Asia/Ho_Chi_Minh') as flash_sale_start,
        (p.flash_sale_end AT TIME ZONE 'Asia/Ho_Chi_Minh') as flash_sale_end,
        COALESCE(
          (
            SELECT json_agg(
              jsonb_build_object(
                'id', t.id,
                'name', t.name,
                'slug', t.slug
              )
            )
            FROM product_tag_map ptm
            JOIN tags t ON t.id = ptm.tag_id
            WHERE ptm.product_id = p.id
          ),
          '[]'::json
        ) AS tags,
        EXISTS (
          SELECT 1
          FROM product_reviews pr
          WHERE pr.product_id = p.id
        ) AS has_reviews
      FROM products p
      LEFT JOIN product_categories c
        ON p.category_id = c.id
      WHERE
        p.is_active = true
        AND (${category}::text IS NULL OR c.slug = ${category})
        AND (${search}::text IS NULL OR p.name ILIKE '%' || ${search} || '%')
      ORDER BY p.id ASC
      LIMIT ${limit}
      OFFSET ${offset}
    `

    return Response.json({
      products,
      page,
      limit,
      ...(total === undefined
        ? {}
        : {
            total,
            totalPages: Math.ceil(total / limit),
          }),
    })
  }

  /* PRODUCTS */

  const products = await sql`
    SELECT 
        p.id,
        p.slug,
        p.name,
        p.image,
        p.original_price,
        p.benefits,
        p.usage,
        p.best_price,
        p.sold,
        p.rating,
        p.review_count,
        p.short_description,
        p.tiktok_shop_link,
        p.affiliate_link,
        p.product_link,
        p.cta,
        p.hook,
        p.promotion_program,
        p.net_weight,
        p.seller_type,
        p.seller_name,
        p.limitations,
        p.ingredients_summary,
        p.brand,
        p.market_count,
        p.founded_year,
        p.country,
        p.standand,
        p.trust,
        -- FIX TIMEZONE
        (p.flash_sale_start AT TIME ZONE 'Asia/Ho_Chi_Minh') as flash_sale_start,
        (p.flash_sale_end AT TIME ZONE 'Asia/Ho_Chi_Minh') as flash_sale_end,

        c.name as category_name,
        c.slug as category_slug,

        /* INGREDIENTS */
        COALESCE(
          (
            SELECT json_agg(
              jsonb_build_object(
                'id', i.id,
                'slug', i.slug,
                'name', i.name,
                'inci_name', i.inci_name,
                'description', i.description,
                'functions', i.functions,
                'benefits', i.benefits,
                'cautions', i.cautions,
                'safety_score', i.safety_score,

                -- thông tin riêng của ingredient trong sản phẩm này
                'position', pim.position,
                'concentration', pim.concentration,
                'notes', pim.notes
              )
              ORDER BY pim.position ASC
            )
            FROM product_ingredients_map pim
            JOIN ingredients i
              ON i.id = pim.ingredient_id
            WHERE pim.product_id = p.id
          ),
          '[]'::json
        ) AS ingredients,

        /* REVIEWS */
        COALESCE(
          (
            SELECT json_agg(
              jsonb_build_object(
                'id', pr.id,
                'media_type', pr.media_type,
                'media_url', pr.media_url,
                'display_order', pr.display_order,
                'created_at', pr.created_at
              )
              ORDER BY pr.display_order ASC
            )
            FROM product_reviews pr
            WHERE pr.product_id = p.id
          ),
          '[]'
        ) AS reviews,

        /* TAGS */
        COALESCE(
          (
            SELECT json_agg(
              jsonb_build_object(
                'id', t.id,
                'name', t.name,
                'slug', t.slug
              )
            )
            FROM product_tag_map ptm
            JOIN tags t ON t.id = ptm.tag_id
            WHERE ptm.product_id = p.id
          ),
          '[]'
        ) AS tags,

        /* FILTERS (GROUPED FULL OBJECT) */
        COALESCE(
          (
            SELECT json_agg(
              jsonb_build_object(
                'id', sub.id,
                'slug', sub.slug,
                'name', sub.name,
                'filterValues', sub.values
              )
            )
            FROM (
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
                ) AS values
              FROM product_filter_map pfm
              JOIN product_filter_value pfv 
                ON pfv.id = pfm.product_filter_value_id
              JOIN product_filter pf 
                ON pf.id = pfv.product_filter_id
              WHERE pfm.product_id = p.id
              GROUP BY pf.id, pf.slug, pf.name
            ) sub
          ),
          '[]'
        ) AS productFilter

    FROM products p
    LEFT JOIN product_categories c
      ON p.category_id = c.id
    WHERE
      p.is_active = true
      AND (${category}::text IS NULL OR c.slug = ${category})
      AND (${search}::text IS NULL OR p.name ILIKE '%' || ${search} || '%')
    ORDER BY p.id ASC
    LIMIT ${limit}
    OFFSET ${offset};
    `
  return Response.json({
    products,
    page,
    limit,
    ...(total === undefined
      ? {}
      : {
          total,
          totalPages: Math.ceil(total / limit),
        }),
  })

}
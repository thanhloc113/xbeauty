import { NextRequest, NextResponse } from "next/server"
import { sql, withDatabaseTransaction } from "@/lib/db"
import { requireAdmin } from "@/lib/auth/admin"
import { isSameOriginRequest } from "@/lib/auth/admin-sessions.mjs"
import { replaceProductReviews } from "@/lib/products/product-mutations.mjs"
import { validateReviewReplacementPayload } from "@/lib/products/product-validation.mjs"

export const runtime = "nodejs"

// ✅ GET: lấy full data (caption + list media)
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const product_id = searchParams.get("product_id")

  if (!product_id) {
    return NextResponse.json({ error: "Missing product_id" }, { status: 400 })
  }

  const rows = await sql`
    SELECT 
      prm.product_id,
      prm.caption,
      pr.id,
      pr.media_type,
      pr.media_url,
      pr.display_order
    FROM product_review_meta prm
    LEFT JOIN product_reviews pr
      ON prm.product_id = pr.product_id
    WHERE prm.product_id = ${product_id}
    ORDER BY pr.display_order ASC
  `

  return NextResponse.json({
    product_id: Number(product_id),
    caption: rows[0]?.caption || "",
    reviews: rows.map(r => ({
      id: r.id,
      media_type: r.media_type,
      media_url: r.media_url,
      display_order: r.display_order
    }))
  })
}



// ✅ POST: update full (caption + list media)
export async function POST(req: NextRequest) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const auth = await requireAdmin()
  if (!auth.authenticated) return auth.response

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 })
  }

  const validation = validateReviewReplacementPayload(body)
  if ("error" in validation) {
    return NextResponse.json({ error: validation.error }, { status: 400 })
  }

  const updated = await withDatabaseTransaction((transactionSql) =>
    replaceProductReviews(
      transactionSql,
      validation.product.product_id,
      validation.product.caption,
      validation.product.reviews
    )
  )

  if (!updated) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 })
  }

  return NextResponse.json({ success: true })
}
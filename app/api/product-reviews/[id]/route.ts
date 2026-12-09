import { NextRequest, NextResponse } from "next/server"
import { sql, withDatabaseTransaction } from "@/lib/db"
import { requireAdmin } from "@/lib/auth/admin"
import { isSameOriginRequest } from "@/lib/auth/admin-sessions.mjs"

export const runtime = "nodejs"

type ReviewUpdateBody = {
  media_url: string
  media_type: "image" | "video"
  caption?: string
}

function isReviewUpdateBody(value: unknown): value is ReviewUpdateBody {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false
  }

  return (
    "media_url" in value &&
    typeof value.media_url === "string" &&
    value.media_url.trim().length > 0 &&
    "media_type" in value &&
    (value.media_type === "image" || value.media_type === "video") &&
    (!("caption" in value) || typeof value.caption === "string")
  )
}

// ✅ GET single review (kèm caption)
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

  const rows = await sql`
    SELECT 
      pr.id,
      pr.product_id,
      pr.media_type,
      pr.media_url,
      pr.display_order,
      prm.caption
    FROM product_reviews pr
    LEFT JOIN product_review_meta prm
      ON pr.product_id = prm.product_id
    WHERE pr.id = ${Number(id)}
  `

  if (!rows[0]) {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }

  return NextResponse.json(rows[0])
}


// ✅ UPDATE review (media + caption nếu có)
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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

  if (!isReviewUpdateBody(body)) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 })
  }
  const { id } = await params
  const reviewId = Number(id)
  if (!Number.isSafeInteger(reviewId) || reviewId <= 0) {
    return NextResponse.json({ error: "Invalid review ID." }, { status: 400 })
  }

  const review = await withDatabaseTransaction(async (transactionSql) => {
    const updated = await transactionSql`
      UPDATE product_reviews
      SET media_url = ${body.media_url},
          media_type = ${body.media_type}
      WHERE id = ${reviewId}
      RETURNING *
    `
    const currentReview = updated[0]
    if (body.caption !== undefined && currentReview) {
      await transactionSql`
        INSERT INTO product_review_meta (product_id, caption)
        VALUES (${currentReview.product_id}, ${body.caption})
        ON CONFLICT (product_id)
        DO UPDATE SET caption = EXCLUDED.caption
      `
    }
    return currentReview
  })

  return NextResponse.json({
    ...review,
    caption: body.caption ?? null
  })
}



// ✅ DELETE review
export async function DELETE(
  req: NextRequest,
   { params }: { params: Promise<{ id: string }> }
) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const auth = await requireAdmin()
  if (!auth.authenticated) return auth.response

  const { id } = await params
  const reviewId = Number(id)
  if (!Number.isSafeInteger(reviewId) || reviewId <= 0) {
    return NextResponse.json({ error: "Invalid review ID." }, { status: 400 })
  }

  await withDatabaseTransaction(async (transactionSql) => {
    const existing = await transactionSql`
      SELECT product_id FROM product_reviews WHERE id = ${reviewId}
    `
    const productId = existing[0]?.product_id

    await transactionSql`DELETE FROM product_reviews WHERE id = ${reviewId}`

    const remaining = await transactionSql`
      SELECT 1 FROM product_reviews
      WHERE product_id = ${productId}
      LIMIT 1
    `

    if (remaining.length === 0 && productId) {
      await transactionSql`
        DELETE FROM product_review_meta WHERE product_id = ${productId}
      `
    }
  })

  return NextResponse.json({ success: true })
}
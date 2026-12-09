// app/api/products/insert/route.ts
import { NextRequest, NextResponse } from "next/server"
import { withDatabaseTransaction } from "@/lib/db"
import { Product } from "@/types/product"
import { requireAdmin } from "@/lib/auth/admin"
import { isSameOriginRequest } from "@/lib/auth/admin-sessions.mjs"
import { createProductWithRelations } from "@/lib/products/product-mutations.mjs"

export const runtime = "nodejs"

export async function POST(req: NextRequest) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const auth = await requireAdmin()
  if (!auth.authenticated) return auth.response

  try {
    const body: Product = await req.json()
    const product_id = await withDatabaseTransaction((transactionSql) =>
      createProductWithRelations(transactionSql, body)
    )

    return NextResponse.json({ success: true, product_id })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ success: false, error: (err as Error).message }, { status: 500 })
  }
}
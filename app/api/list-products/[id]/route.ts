import { requireAdmin } from "@/lib/auth/admin"
import { isSameOriginRequest } from "@/lib/auth/admin-sessions.mjs"
import { withDatabaseTransaction } from "@/lib/db"
import { updateProductWithRelations } from "@/lib/products/product-mutations.mjs"
import { validateProductUpdatePayload } from "@/lib/products/product-validation.mjs"

export const runtime = "nodejs"

export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!isSameOriginRequest(req)) {
    return Response.json({ error: "Forbidden" }, { status: 403 })
  }

  const auth = await requireAdmin()
  if (!auth.authenticated) return auth.response

  let productId: number
  let body: unknown

  try {
    const { id } = await context.params
    productId = /^\d+$/.test(id) ? Number(id) : Number.NaN
    body = await req.json()
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 })
  }

  const validation = validateProductUpdatePayload(productId, body)
  if ("error" in validation) {
    return Response.json({ error: validation.error }, { status: 400 })
  }

  try {
    const updatedId = await withDatabaseTransaction((transactionSql) =>
      updateProductWithRelations(transactionSql, productId, validation.product)
    )

    if (updatedId === null) {
      return Response.json({ error: "Product not found." }, { status: 404 })
    }

    return Response.json({ success: true })
  } catch (error) {
    console.error(error)
    return Response.json({ error: "Server error" }, { status: 500 })
  }
}

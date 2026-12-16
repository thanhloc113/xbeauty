import { getProductBySlug } from "@/lib/products/get-product"

export async function GET(
  _request: Request,
  context: { params: Promise<unknown> },
) {
  const params = await context.params

  if (
    typeof params !== "object" ||
    params === null ||
    !("slug" in params) ||
    typeof params.slug !== "string"
  ) {
    return Response.json({ error: "Invalid product slug." }, { status: 400 })
  }

  const { slug } = params
  const product = await getProductBySlug(slug)

  if (!product) {
    return Response.json({ error: "Product not found." }, { status: 404 })
  }

  return Response.json(product)
}

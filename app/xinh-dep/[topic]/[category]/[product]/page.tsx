import type { Metadata } from "next"
import { notFound, permanentRedirect } from "next/navigation"
import ProductDetailPage, {
  getProductForRequest,
} from "@/components/ProductDetailPage"
import {
  createProductMetadata,
  getCanonicalProductPath,
} from "@/lib/products/product-seo"

type PageProps = {
  params: Promise<{ topic: string; category: string; product: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { product: productSlug } = await params
  const product = await getProductForRequest(productSlug)

  if (!product) {
    return {
      title: "Không tìm thấy sản phẩm",
      robots: { index: false, follow: false },
    }
  }

  const canonicalPath = await getCanonicalProductPath(product)
  if (!canonicalPath) {
    return {
      title: "Không tìm thấy sản phẩm",
      robots: { index: false, follow: false },
    }
  }

  return createProductMetadata(product, canonicalPath)
}

export default async function TopicCategoryProductPage({ params }: PageProps) {
  const { topic, category, product: productSlug } = await params
  const product = await getProductForRequest(productSlug)

  if (!product) notFound()

  const canonicalPath = await getCanonicalProductPath(product)
  if (!canonicalPath) notFound()

  const currentPath = `/xinh-dep/${encodeURIComponent(topic)}/${encodeURIComponent(category)}/${encodeURIComponent(product.slug || productSlug)}`
  if (currentPath !== canonicalPath) permanentRedirect(canonicalPath)

  return <ProductDetailPage slug={product.slug || productSlug} />
}

import type { Metadata } from "next"
import XinhDep from "../../../page"

type PageProps = {
  params: Promise<{ topic: string; category: string; product: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { product } = await params

  return {
    title: {
      absolute: "Review sản phẩm | Dear My Darling",
    },
    description: "Xem review và thông tin sản phẩm làm đẹp tại Dear My Darling.",
    alternates: {
      canonical: `/san-pham/${encodeURIComponent(product)}`,
    },
    robots: {
      index: false,
      follow: true,
    },
  }
}

export default function TopicCategoryProductPage() {
  return <XinhDep />
}

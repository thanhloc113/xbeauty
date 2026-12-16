import type { Metadata } from "next"
import XinhDep from "../../page"

export function generateMetadata(): Metadata {
  return {
    title: {
      absolute: "Khám phá sản phẩm theo nhu cầu | Dear My Darling",
    },
    description: "Danh sách sản phẩm được chọn theo nhu cầu chăm sóc da hoặc trang điểm.",
    alternates: {
      canonical: "/xinh-dep",
    },
    robots: {
      index: false,
      follow: true,
    },
  }
}

export default function TopicCategoryPage() {
  return <XinhDep />
}

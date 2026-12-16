import { createPageMetadata } from "@/lib/seo"

export const metadata = createPageMetadata(
  "Khám phá sản phẩm chăm sóc da và làm đẹp",
  "Khám phá sản phẩm skincare và trang điểm theo nhu cầu, cùng thông tin và review sản phẩm tại Dear My Darling.",
  "/xinh-dep",
)

export default function XinhDepLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return children
}

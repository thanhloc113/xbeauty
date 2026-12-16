import { createPageMetadata } from "@/lib/seo"

export const metadata = createPageMetadata(
  "Thư giãn cùng phim và video",
  "Chọn một bộ phim hoặc video để thư giãn sau ngày dài tại Dear My Darling.",
  "/troi-mua",
)

export default function TroiMuaLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return children
}

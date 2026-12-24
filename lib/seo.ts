import type { Metadata } from "next"

const SITE_URL = "https://www.dearmydarling.com"
const SITE_NAME = "Dear My Darling"

export function createPageMetadata(
  title: string,
  description: string,
  pathname: string,
): Metadata {
  const brandedTitle = `${title} | ${SITE_NAME}`

  return {
    title: pathname === "/" ? brandedTitle : title,
    description,
    alternates: {
      canonical: pathname,
    },
    openGraph: {
      title: brandedTitle,
      description,
      url: new URL(pathname, SITE_URL).toString(),
      siteName: SITE_NAME,
      locale: "vi_VN",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: brandedTitle,
      description,
    },
  }
}

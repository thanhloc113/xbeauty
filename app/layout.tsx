import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Script from "next/script";
import InstallPrompt from "@/components/InstallPrompt";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Dear My Darling",
    template: "%s | Dear My Darling",
  },
  description:
    "Mang yêu thương đến cho em. Khám phá kiến thức & Thư giãn sau ngày dài mệt mỏi. Đồng hành cùng em trên hành trình xinh đẹp mỗi ngày.",

  metadataBase: new URL("https://www.dearmydarling.com"),
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Dear My Darling"
  },

  robots: {
    index: true,
    follow: true,
  },

  icons: {
    icon: "/image/logoIcon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {/* GLOBAL PWA INSTALL PROMPT */}
        {/* <InstallPrompt /> */}

        {/* <!-- Google tag (gtag.js) --> */}
            <head>
        <Script async src="https://www.googletagmanager.com/gtm.js?id=GTM-M7334FFP"></Script>
        <Script id="google-analyticss" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-GTM-M7334FFP');
          `}
        </Script>
         </head>
        {children}

      </body>


    </html>
  );
}

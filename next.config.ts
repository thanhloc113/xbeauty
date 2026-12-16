import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return {
      beforeFiles: [
        {
          source: "/xinh-dep/:topic/:category/:product",
          destination: "/xinh-dep",
        },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [
          {
            type: "host",
            value: "www.dearmydarling.vercel.app",
          },
        ],
        destination: "https://dearmydarling.vercel.app/:path*",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
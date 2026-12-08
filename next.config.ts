import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
      {
        source: "/:path*",
        has: [
          {
            type: "host",
            value: "www.dearmydarling.com",
          },
        ],
        destination: "https://dearmydarling.com/:path*",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
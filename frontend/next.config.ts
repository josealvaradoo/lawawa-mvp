import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  async rewrites() {
    return [
      { source: "/api/:path*", destination: "http://127.0.0.1:3000/api/:path*" },
    ];
  },
};

export default nextConfig;

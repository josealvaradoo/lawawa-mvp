import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  async rewrites() {
    return [
      { source: "/api/:path*", destination: "http://backend:3000/api/:path*" },
    ];
  },
};

export default nextConfig;

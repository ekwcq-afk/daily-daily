import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async redirects() {
    return [
      {
        // One host for cookies, canonicals, and ads.txt. Applies to every path, including files the middleware matcher skips.
        source: "/:path*",
        has: [{ type: "host", value: "www.morning-glory.io" }],
        destination: "https://morning-glory.io/:path*",
        permanent: true,
      },
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.daily-deal.app" }],
        destination: "https://daily-deal.app/:path*",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        // Filenames change when a photo is replaced, so a year-long immutable cache is safe.
        source: "/how-old/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
};

export default nextConfig;

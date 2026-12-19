import type { NextConfig } from "next";
import { productionUrl } from "./site.config";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async redirects() {
    // Keep shared game and archive links working, without redirecting previews.
    // Canonical production host is www.morning-glory.io.
    return ["daily-deal.app", "www.daily-deal.app", "daily-daily-seven.vercel.app", "morning-glory.io"].map(host => ({
      source: "/:path*",
      has: [{ type: "host" as const, value: host.replaceAll(".", "\\.") }],
      destination: productionUrl + "/:path*",
      permanent: true,
    }));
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

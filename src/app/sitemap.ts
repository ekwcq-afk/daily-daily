import type { MetadataRoute } from "next";
import { siteConfig } from "@config";
import { games } from "@/games/registry";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", ...games.map((g) => `/${g.slug}`), "/leaderboard", "/archive", "/about", "/privacy", "/terms"].map((p) => ({
    url: `${siteConfig.url}${p}`,
    changeFrequency: "daily",
    priority: p === "" ? 1 : 0.8,
  }));
}

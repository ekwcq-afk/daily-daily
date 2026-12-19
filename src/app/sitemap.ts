import type { MetadataRoute } from "next";
import { siteConfig } from "@config";
import { games } from "@/games/registry";

const updated = new Date("2026-12-18");

/** Public pages only. Sign-in, accounts, admin, per-player profiles, and noindex archive replays stay out. */
export default function sitemap(): MetadataRoute.Sitemap {
  const entries: { path: string; changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"]; priority: number }[] = [
    { path: "", changeFrequency: "daily", priority: 1 },
    ...games.map((g) => ({ path: `/${g.slug}`, changeFrequency: "daily" as const, priority: 0.8 })),
    { path: "/guide", changeFrequency: "monthly", priority: 0.7 },
    { path: "/leaderboard", changeFrequency: "daily", priority: 0.5 },
    { path: "/archive", changeFrequency: "daily", priority: 0.5 },
    { path: "/about", changeFrequency: "monthly", priority: 0.4 },
    { path: "/contact", changeFrequency: "yearly", priority: 0.3 },
    { path: "/privacy", changeFrequency: "yearly", priority: 0.3 },
    { path: "/terms", changeFrequency: "yearly", priority: 0.3 },
  ];
  return entries.map((entry) => ({
    url: `${siteConfig.url}${entry.path}`,
    lastModified: updated,
    changeFrequency: entry.changeFrequency,
    priority: entry.priority,
  }));
}

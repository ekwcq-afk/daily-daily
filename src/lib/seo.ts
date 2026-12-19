import type { Metadata } from "next";
import { siteConfig } from "@config";

/** "December 1, 2026" from a YYYY-MM-DD config date, without a timezone shift. */
export function formatSiteDate(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(year, month - 1, day)));
}

/** Default description for the home page and any public page that does not set its own. */
export const homeDescription =
  "Morning Glory is twelve free browser games, one new puzzle each at midnight Pacific time. Everyone plays the same puzzle. No download and no account required.";

/** Title, description, canonical, and social tags for one public page. */
export function pageMeta({ title, description, path }: { title: string; description: string; path: string }): Metadata {
  const canonical = path.startsWith("/") ? path : `/${path}`;
  const fullTitle = `${title} · ${siteConfig.name}`;
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: { title: fullTitle, description, url: canonical, siteName: siteConfig.name, type: "website" },
    twitter: { card: "summary_large_image", title: fullTitle, description },
  };
}

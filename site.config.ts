/**
 * ─────────────────────────────────────────────────────────────
 *  SITE CONFIG — the ONE file to edit to rename / rebrand.
 * ─────────────────────────────────────────────────────────────
 */
export const siteConfig = {
  /** Brand name shown in the header, titles, share text, privacy page. */
  name: "Morning Glory",
  /** Short line under the logo on the home page. */
  tagline: "Daily games for your morning coffee. Or wherever it takes you.",
  /** Emoji used as the logo mark and favicon-ish touches. */
  logoEmoji: "☕",
  /**
   * Public URL (no trailing slash). Used in share text, sitemap, metadata.
   * www hosts are folded onto the apex so canonicals and cookies share one host.
   */
  url: canonicalSiteUrl(),
  /** Contact email shown on the privacy page. */
  contactEmail: "play@daily-deal.app",

  /** Puzzle #1 is this date (YYYY-MM-DD, in `timeZone`). */
  launchDate: "2026-12-01",
  /** New puzzles roll over at midnight in this IANA time zone. */
  timeZone: "America/Los_Angeles",

  /**
   * localStorage key prefix. Do NOT change this when renaming the brand,
   * or every player's stats/streaks will reset.
   */
  storagePrefix: "dailydeal",

  /**
   * Google AdSense. The publisher id is public (it appears in every ad request).
   * Slot ids stay empty until the site is approved. Empty slots render nothing
   * in production, so there is no blank box. Set the env vars and redeploy.
   *
   *   top    — inside the written guide under a game, never over the controls
   *   home   — in the editorial section under the home page game list
   *   result — under the result card, only after a round is finished
   *
   * Leave Auto ads off in the AdSense account. The script is only loaded on
   * the home page and game pages.
   */
  adsense: {
    clientId: process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || "ca-pub-2177659521743120",
    slots: {
      top: slot(process.env.NEXT_PUBLIC_ADSENSE_SLOT_TOP),
      home: slot(process.env.NEXT_PUBLIC_ADSENSE_SLOT_HOME),
      result: slot(process.env.NEXT_PUBLIC_ADSENSE_SLOT_RESULT),
    },
  },
} as const;

const apexHosts = new Set(["morning-glory.io", "daily-deal.app"]);

/** Apex host for the production domains. Other hosts (localhost, previews) are left alone. */
function canonicalSiteUrl() {
  const fallback = "https://morning-glory.io";
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim() || fallback;
  try {
    const url = new URL(raw);
    const host = url.hostname.replace(/^www\./, "");
    if (apexHosts.has(host)) {
      url.hostname = host;
      url.protocol = "https:";
    }
    return url.origin;
  } catch {
    return fallback;
  }
}

function slot(value: string | undefined) {
  return (value ?? "").trim();
}

export type SiteConfig = typeof siteConfig;

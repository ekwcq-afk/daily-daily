/**
 * ─────────────────────────────────────────────────────────────
 *  SITE CONFIG — the ONE file to edit to rename / rebrand.
 * ─────────────────────────────────────────────────────────────
 */
export const siteConfig = {
  /** Brand name shown in the header, titles, share text, privacy page. */
  name: "Daily Deal",
  /** Short line under the logo on the home page. */
  tagline: "Quick daily games. A new set every day.",
  /** Emoji used as the logo mark and favicon-ish touches. */
  logoEmoji: "🎲",
  /** Public URL (no trailing slash). Used in share text, sitemap, metadata. */
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://daily-deal.app",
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
   * Until slot ids are filled in, no ad spaces are shown (dev builds show placeholders).
   * Once approved: set clientId ("ca-pub-XXXXXXXXXXXXXXXX") and the slot ids
   * for each ad unit you create in AdSense, and update public/ads.txt.
   */
  adsense: {
    clientId: process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || "ca-pub-2177659521743120",
    slots: {
      top: "",
      home: "",
      result: "",
    } as Record<string, string>,
  },
} as const;

export type SiteConfig = typeof siteConfig;

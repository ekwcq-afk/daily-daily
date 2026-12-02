/**
 * One home. Stored in content_items.data (admin) or data/listings.json (seed).
 *
 * Current format: location + currency + details lines ("Label: value").
 * Older rows (beds/baths/sqft/yearBuilt/city/state, USD) still work.
 */
export interface Listing {
  id: string;
  /** What players see as the place, e.g. "Tampines, Singapore" or "Leeds (LS6), England". Never a street or unit. */
  location?: string;
  /** ISO country code, e.g. SG, GB, US. */
  country?: string;
  /** ISO currency of `price`, e.g. SGD, GBP. Defaults to USD. */
  currency?: string;
  /** Exact sale price in `currency`. Server-only: players only ever see the tier. */
  price: number;
  /** Optional USD value (e.g. converted at the sale date). Otherwise converted with fx.ts. */
  priceUsd?: number;
  /** "Label: value" lines, revealed one per miss, e.g. "Flat type: 4 ROOM". */
  details?: string[];
  photos: string[];
  /** Attribution shown under the photos (required for CC-licensed images). */
  photoCredit?: string;
  /** Data source attribution, e.g. the Open Government Licence line. */
  dataCredit?: string;
  /** Admin-only note for finding photos (building + street). Never sent to players. */
  internalRef?: string;
  // Older format
  city?: string;
  state?: string;
  beds?: number;
  baths?: number;
  sqft?: number;
  yearBuilt?: number;
  [k: string]: unknown;
}

export type Tone = "good" | "close" | "bad";

export interface PriceleView {
  maxGuesses: number;
  location: string;
  /** ISO country code, for the flag on the no-photo card. */
  country: string | null;
  photos: string[];
  totalPhotos: number;
  photoCredit: string | null;
  dataCredit: string | null;
  details: { label: string; value: string }[];
  hiddenDetails: number;
  /**
   * `guess` is a tier index (see tiers.ts). "near" = the tier next to the answer,
   * without saying which side (with a direction it would give the answer away).
   */
  rows: { guess: number; direction: "higher" | "lower" | "exact" | "near"; tone: Tone }[];
  /** Answer tier (USD), only once the round is over. The exact price is never sent. */
  answer: number | null;
  /** The answer tier in local money, e.g. "¥75M–90M" (only when finished, null for USD). */
  localRange: string | null;
}

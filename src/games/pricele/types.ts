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
  /** Exact sale price. Server-only: players only ever see the tier. */
  price: number;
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
  currency: string;
  location: string;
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
  /** Answer tier, only once the round is over. The exact price is never sent. */
  answer: number | null;
}

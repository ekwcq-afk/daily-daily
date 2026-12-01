export interface Listing {
  id: string;
  city: string;
  state: string;
  beds: number;
  baths: number;
  sqft: number;
  yearBuilt: number;
  price: number;
  photos: string[];
  [k: string]: unknown;
}

export type Tone = "good" | "close" | "bad";

export interface PriceleView {
  maxGuesses: number;
  photos: string[];
  totalPhotos: number;
  details: { label: string; value: string }[];
  hiddenDetails: number;
  rows: { guess: number; direction: "higher" | "lower" | "exact"; pctOff: number; tone: Tone }[];
  answer: number | null;
}

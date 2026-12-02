export interface HowOldItem {
  id: string;
  name: string;
  /** What they're known for, e.g. "Singer" */
  known?: string;
  /** Birth date YYYY-MM-DD (from Wikidata) */
  born: string;
  /** Openly licensed photo (Wikimedia Commons) */
  photo: string;
  photoPage?: string;
  photoYear?: number | null;
  photoCredit?: string;
  source?: string;
  [k: string]: unknown;
}

export interface HowOldView {
  name: string;
  known: string | null;
  photo: string;
  photoYear: number | null;
  photoCredit: string | null;
  photoPage: string | null;
  maxTries: number;
  rows: { guess: number; direction: "older" | "younger" | "exact"; off: number; tone: "good" | "close" | "bad" }[];
  /** Once finished: age today and birth date. */
  answer: { age: number; born: string; source: string | null } | null;
}

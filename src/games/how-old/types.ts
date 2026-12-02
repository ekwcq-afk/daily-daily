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
  /** The exact day the photo was taken (YYYY-MM-DD), from its Commons page. The answer is their age on this day. */
  photoDate?: string;
  photoCredit?: string;
  source?: string;
  [k: string]: unknown;
}

export interface HowOldView {
  name: string;
  known: string | null;
  photo: string;
  /** e.g. "March 2012" */
  photoTaken: string | null;
  photoCredit: string | null;
  photoPage: string | null;
  maxTries: number;
  rows: { guess: number; direction: "older" | "younger" | "exact"; off: number; tone: "good" | "close" | "bad" }[];
  /** Once finished: their age in the photo, birth date and the photo's date. */
  answer: { age: number; born: string; taken: string; source: string | null } | null;
}

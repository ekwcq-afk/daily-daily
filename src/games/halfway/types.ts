export interface HalfwayItem {
  id: string;
  a: { event: string; year: number };
  b: { event: string; year: number };
  [k: string]: unknown;
}

export interface HalfwayView {
  a: string;
  b: string;
  maxTries: number;
  rows: { guess: number; off: number; tone: "good" | "close" | "bad"; direction: "later" | "earlier" | "exact" }[];
  /** Once finished: both years and the midpoint (".5" midpoints accept either neighbour). */
  answer: { aYear: number; bYear: number; mid: string } | null;
}

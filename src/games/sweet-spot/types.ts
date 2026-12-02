import type { Zone } from "./sim";

/** One run = the tap times (ms since the run started), ending with the miss. */
export type SweetSpotGuess = number[];

export interface SweetSpotView {
  runs: number;
  zones: Zone[];
  results: { hits: number; tone: "good" | "close" | "bad" }[];
  best: number | null;
}

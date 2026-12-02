export interface HowManyItem {
  id: string;
  /** jar | gumballs | balloons | coins | stars */
  kind: string;
  /** The exact number of objects drawn. */
  count: number;
  [k: string]: unknown;
}

export interface HowManyView {
  prompt: string;
  /** Server-drawn SVG of the scene. */
  svg: string;
  maxTries: number;
  rows: { guess: number; direction: "higher" | "lower" | "exact"; pctOff: number; tone: "good" | "close" | "bad" }[];
  /** The true count, only once the round is over. */
  answer: number | null;
}

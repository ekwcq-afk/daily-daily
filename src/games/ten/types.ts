export interface TenItem {
  id: string;
  /** Target in milliseconds (10000 = 10.00 s). */
  targetMs: number;
  [k: string]: unknown;
}

export interface TenView {
  targetMs: number;
  maxTries: number;
  /** Seconds the timer stays visible before it hides. */
  visibleFor: number;
  tries: { ms: number; offMs: number }[];
  bestOffMs: number | null;
}

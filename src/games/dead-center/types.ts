export interface DcShape {
  /** Polygon points in a 360 × 360 drawing space. */
  points: [number, number][];
  color: string;
}

export type DcGuess = { x: number; y: number };

export interface DeadCenterView {
  rounds: number;
  /** Shapes revealed so far: finished ones plus the one to play now. */
  shapes: DcShape[];
  /** For each finished shape: your tap, the true center and how far off (% of the shape's size). */
  results: { tap: DcGuess; center: DcGuess; pct: number; tone: "good" | "close" | "bad" }[];
  average: number | null;
}

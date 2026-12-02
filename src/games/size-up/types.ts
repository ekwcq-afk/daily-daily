export type ShapeKind = "circle" | "square" | "triangle" | "hexagon" | "star";

export interface SizeUpShape {
  kind: ShapeKind;
  /** Width in px in a 360 × 360 drawing space. */
  size: number;
  color: string;
  /** Where it flashes. */
  x: number;
  y: number;
}

export interface SizeUpView {
  rounds: number;
  flashMs: number;
  /** Shapes revealed so far: all finished rounds plus the one to play now. */
  shapes: SizeUpShape[];
  results: { guess: number; offPct: number; match: number; tone: "good" | "close" | "bad"; bigger: boolean }[];
  /** Average match once all rounds are done. */
  average: number | null;
}

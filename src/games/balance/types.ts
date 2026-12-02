/** Sculpture geometry, in a 440 × 330 drawing space. */
export interface BalancePart {
  kind: "orb" | "block" | "cone";
  /** Size in px (diameter / side). Heavier when bigger: mass ∝ area. */
  s: number;
  /** Where it attaches along the beam. */
  x: number;
  /** Hangs below on a string, or sits on top. */
  hang: boolean;
  /** String length for hanging weights. */
  drop: number;
  /** [light, dark] fill colors */
  color: [string, string];
}

export interface BalanceSculpture {
  beam: { x0: number; x1: number; h: number };
  parts: BalancePart[];
  left: number;
  right: number;
}

export interface BalanceView {
  sculpture: BalanceSculpture;
  maxTries: number;
  tries: { x: number; pct: number; tone: "good" | "close" | "bad"; side: "left" | "right" }[];
  /** True balance point, only once the round is over. */
  answer: number | null;
}

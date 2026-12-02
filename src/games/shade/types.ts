export interface ShadeItem {
  id: string;
  h: number;
  s: number;
  b: number;
  [k: string]: unknown;
}

export interface ShadeView {
  /** The color to memorise. It has to reach the browser to be shown, so it's sent before the guess. */
  target: { h: number; s: number; b: number };
  flashMs: number;
  guess: { h: number; s: number; b: number } | null;
  match: number | null;
}

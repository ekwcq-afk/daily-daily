/**
 * One scale for every daily game.
 *
 * A result is 0–5 points. A win is 3, 4, or 5. A close loss is 1. A miss is 0.
 * Green is 4 or 5, yellow is the win line (3), red is a loss. The win threshold,
 * the tile color, and the distribution bucket are the same band, so they can't
 * disagree. Historical plays keep the score already stored for them.
 */
export type Tone = "good" | "close" | "bad";

export const TILE: Record<Tone, string> = { good: "🟩", close: "🟨", bad: "🟥" };

export interface Band {
  /** Inclusive bound. Lower-is-better: a maximum. Higher-is-better: a minimum. */
  at: number;
  tone: Tone;
  score: number;
  bucket: string;
  win: boolean;
}

export interface Grade {
  tone: Tone;
  score: number;
  bucket: string;
  won: boolean;
  label: "Spot on" | "You won" | "Close" | "Not today";
}

function pick(value: number, bands: Band[], higher: boolean, exclusive: boolean): Band {
  const found = bands.find((b) => {
    if (higher) return exclusive ? value > b.at : value >= b.at;
    return exclusive ? value < b.at : value <= b.at;
  });
  return found ?? bands[bands.length - 1];
}

export function toneOf(value: number, bands: Band[], higher = false, exclusive = false): Tone {
  return pick(value, bands, higher, exclusive).tone;
}

export function scoreOf(value: number, bands: Band[], higher = false, exclusive = false): number {
  return pick(value, bands, higher, exclusive).score;
}

export function bucketOf(value: number, bands: Band[], higher = false, exclusive = false): string {
  return pick(value, bands, higher, exclusive).bucket;
}

/** Classify one measurement. `exact` is a genuine hit (0 off, 100%, every one right), which is the only "Spot on". */
export function gradeOf(value: number, bands: Band[], opts?: { higher?: boolean; exclusive?: boolean; exact?: boolean }): Grade {
  const band = pick(value, bands, opts?.higher ?? false, opts?.exclusive ?? false);
  const label = opts?.exact && band.win ? "Spot on" : band.win ? "You won" : band.score === 1 ? "Close" : "Not today";
  return { tone: band.tone, score: band.score, bucket: band.bucket, won: band.win, label };
}

/**
 * Games you win only by solving them. Fewer tries score more, and the last
 * try that still solves is worth 3, the same as any other game's minimum win.
 */
export function solveGrade(opts: { won: boolean; tries: number; winScores: number[]; close: boolean; exact: boolean }): Grade {
  if (opts.won) {
    const score = opts.winScores[Math.min(Math.max(opts.tries, 1), opts.winScores.length) - 1];
    return { tone: score >= 4 ? "good" : "close", score, bucket: String(opts.tries), won: true, label: opts.exact ? "Spot on" : "You won" };
  }
  return { tone: "bad", score: opts.close ? 1 : 0, bucket: "X", won: false, label: opts.close ? "Close" : "Not today" };
}

export function tiles(tones: Tone[]): string {
  return tones.map((t) => TILE[t]).join("");
}

/** Headline, then one green / yellow / red square per attempt. */
export function formatSummary(headline: string, tones: Tone[]): string {
  const marks = tiles(tones);
  return marks ? `${headline} ${marks}` : headline;
}

/** Right or wrong, as the same two tiles every ordering game uses. */
export function markTiles(correct: boolean[]): string {
  return correct.map((c) => (c ? TILE.good : TILE.bad)).join("");
}

// Lower is better, unless noted. Bounds match the tiles and the win line.

/** Best try, milliseconds off. Under 0.25s wins. Exclusive bounds (under, not equal). */
export const TEN_BANDS: Band[] = [
  { at: 5, tone: "good", score: 5, bucket: "0.00", win: true },
  { at: 50, tone: "good", score: 4, bucket: "<0.05", win: true },
  { at: 100, tone: "close", score: 3, bucket: "<0.10", win: true },
  { at: 250, tone: "close", score: 3, bucket: "<0.25", win: true },
  { at: 500, tone: "bad", score: 1, bucket: "<0.50", win: false },
  { at: Infinity, tone: "bad", score: 0, bucket: "0.50+", win: false },
];

/** Average milliseconds off. Within 100 ms wins. */
export const BLIND_CATCH_BANDS: Band[] = [
  { at: 30, tone: "good", score: 5, bucket: "≤30ms", win: true },
  { at: 60, tone: "good", score: 4, bucket: "≤60ms", win: true },
  { at: 100, tone: "close", score: 3, bucket: "≤100ms", win: true },
  { at: 200, tone: "bad", score: 1, bucket: "≤200ms", win: false },
  { at: Infinity, tone: "bad", score: 0, bucket: "200ms+", win: false },
];

/** Average percent of the shape's size. Within 5% wins. */
export const DEAD_CENTER_BANDS: Band[] = [
  { at: 2, tone: "good", score: 5, bucket: "≤2%", win: true },
  { at: 4, tone: "good", score: 4, bucket: "≤4%", win: true },
  { at: 5, tone: "close", score: 3, bucket: "≤5%", win: true },
  { at: 10, tone: "bad", score: 1, bucket: "≤10%", win: false },
  { at: Infinity, tone: "bad", score: 0, bucket: "10%+", win: false },
];

/** Best try, percent of the sculpture's width. Within 5% wins. */
export const BALANCE_BANDS: Band[] = [
  { at: 1.5, tone: "good", score: 5, bucket: "≤1.5%", win: true },
  { at: 3, tone: "good", score: 4, bucket: "≤3%", win: true },
  { at: 5, tone: "close", score: 3, bucket: "≤5%", win: true },
  { at: 10, tone: "bad", score: 1, bucket: "≤10%", win: false },
  { at: Infinity, tone: "bad", score: 0, bucket: "10%+", win: false },
];

/** Percent match. Higher is better. 70% or better wins. */
export const SHADE_BANDS: Band[] = [
  { at: 95, tone: "good", score: 5, bucket: "95+", win: true },
  { at: 90, tone: "good", score: 4, bucket: "90+", win: true },
  { at: 80, tone: "close", score: 3, bucket: "80+", win: true },
  { at: 70, tone: "close", score: 3, bucket: "70+", win: true },
  { at: 50, tone: "bad", score: 1, bucket: "50+", win: false },
  { at: 0, tone: "bad", score: 0, bucket: "<50", win: false },
];

/** Average percent match. Higher is better. 80% or better wins. */
export const SIZE_UP_BANDS: Band[] = [
  { at: 95, tone: "good", score: 5, bucket: "95+", win: true },
  { at: 90, tone: "good", score: 4, bucket: "90+", win: true },
  { at: 80, tone: "close", score: 3, bucket: "80+", win: true },
  { at: 70, tone: "bad", score: 1, bucket: "70+", win: false },
  { at: 0, tone: "bad", score: 0, bucket: "<70", win: false },
];

/** Best run, hits in a row. Higher is better. 10 or more wins. */
export const SWEET_SPOT_BANDS: Band[] = [
  { at: 20, tone: "good", score: 5, bucket: "20+", win: true },
  { at: 15, tone: "good", score: 4, bucket: "15+", win: true },
  { at: 10, tone: "close", score: 3, bucket: "10+", win: true },
  { at: 5, tone: "bad", score: 1, bucket: "5+", win: false },
  { at: 0, tone: "bad", score: 0, bucket: "0–4", win: false },
];

/** Points off the real percentage. Within 10 wins. */
export const CROWD_BANDS: Band[] = [
  { at: 2, tone: "good", score: 5, bucket: "±2", win: true },
  { at: 5, tone: "good", score: 4, bucket: "±5", win: true },
  { at: 10, tone: "close", score: 3, bucket: "±10", win: true },
  { at: 20, tone: "bad", score: 1, bucket: "±20", win: false },
  { at: 100, tone: "bad", score: 0, bucket: "20+", win: false },
];

/** Correct answers out of 5. Higher is better. 3 or more wins. */
export const WHO_SAID_IT_BANDS: Band[] = [
  { at: 5, tone: "good", score: 5, bucket: "5", win: true },
  { at: 4, tone: "good", score: 4, bucket: "4", win: true },
  { at: 3, tone: "close", score: 3, bucket: "3", win: true },
  { at: 2, tone: "bad", score: 1, bucket: "2", win: false },
  { at: 1, tone: "bad", score: 0, bucket: "1", win: false },
  { at: 0, tone: "bad", score: 0, bucket: "0", win: false },
];

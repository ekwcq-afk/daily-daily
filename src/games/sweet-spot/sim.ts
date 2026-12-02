/**
 * Sweet Spot rules, shared by the browser (to draw) and the server (to score).
 * The needle sweeps a bar of length 1 back and forth; every hit speeds it up 10%
 * and moves to the next zone, which is 15% narrower. A run ends at the first miss.
 */
import { seeded } from "@/lib/seeded";

export const RUNS = 3;
export const START_SPEED = 0.75; // bar lengths per second
export const SPEEDUP = 1.1;
export const MIN_WIDTH = 0.035;

export type Zone = { c: number; w: number };

/** The day's zones, the same for everyone (and every run). */
export function zonesFor(date: string, count = 80): Zone[] {
  const rnd = seeded(`sweet-spot:${date}`);
  return Array.from({ length: count }, (_, i) => {
    const w = Math.max(MIN_WIDTH, 0.2 * 0.85 ** i);
    return { c: w / 2 + rnd() * (1 - w), w };
  });
}

/** Triangle wave: distance travelled → needle position in [0, 1]. */
export const posAt = (d: number) => {
  const m = d % 2;
  return m <= 1 ? m : 2 - m;
};

/**
 * Replay a run from its tap times (ms since the run started).
 * Returns hits and the needle position at each tap.
 */
export function replay(zones: Zone[], taps: number[]) {
  let speed = START_SPEED, d = 0, last = 0, hits = 0;
  const stops: { pos: number; hit: boolean }[] = [];
  for (const t of taps) {
    d += (speed * (t - last)) / 1000;
    last = t;
    const pos = posAt(d);
    const z = zones[Math.min(hits, zones.length - 1)];
    const hit = Math.abs(pos - z.c) <= z.w / 2;
    stops.push({ pos, hit });
    if (!hit) break;
    hits++;
    speed *= SPEEDUP;
  }
  return { hits, stops };
}

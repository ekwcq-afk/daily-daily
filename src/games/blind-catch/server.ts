import "server-only";
import type { GameServer } from "../types";
import type { BlindCatchView, Roll } from "./types";
import { seeded } from "@/lib/seeded";
import seed from "@data/blind-catch.json";

const ROLLS = 3;
const START = 30;
const CUTS = [30, 60, 100, 200, Infinity];
const BUCKETS = ["≤30ms", "≤60ms", "≤100ms", "≤200ms", "200ms+"];
const toneOf = (off: number) => (Math.abs(off) <= 40 ? "good" : Math.abs(off) <= 120 ? "close" : "bad") as "good" | "close" | "bad";

/** Today's three rolls (slow, medium, fast), the same for everyone. */
export function rollsFor(date: string): Roll[] {
  const rnd = seeded(`blind-catch:${date}`);
  return [140, 210, 300].map((base, i) => ({
    flag: Math.round(360 + rnd() * 50),
    wallX: Math.round(150 + rnd() * 90 + i * 10),
    speed: Math.round(base * (0.85 + rnd() * 0.3)),
  }));
}
const eta = (r: Roll) => ((r.flag - START) / r.speed) * 1000;

export const blindCatchServer: GameServer<number, BlindCatchView, { id: string }> = {
  slug: "blind-catch",
  itemsPerDay: 1,
  seed: seed as { id: string }[],
  titleOf: () => "Daily rolls (generated from the date)",
  fields: [],

  parseGuesses(raw) {
    if (!Array.isArray(raw) || raw.length > ROLLS) return null;
    if (!raw.every((g) => typeof g === "number" && Number.isFinite(g) && g >= 0 && g <= 30_000)) return null;
    return raw.map((g) => Math.round(g as number));
  },

  evaluate(_items, guesses, _pool, date) {
    const all = rollsFor(date);
    const results = guesses.map((ms, i) => {
      const off = Math.round(ms - eta(all[i]));
      return { off, tone: toneOf(off) };
    });
    const finished = results.length >= ROLLS;
    const average = finished ? Math.round(results.reduce((s, r) => s + Math.abs(r.off), 0) / ROLLS) : null;
    const view: BlindCatchView = { rolls: ROLLS, start: START, track: all.slice(0, Math.min(ROLLS, results.length + 1)), results, average };
    if (average === null) return { view, result: null };
    const b = CUTS.findIndex((c) => average <= c);
    const sq = { good: "🟩", close: "🟨", bad: "🟥" };
    return { view, result: { won: average <= 100, bucket: BUCKETS[b], score: [5, 4, 3, 1, 0][b], summary: `${average} ms off ${results.map((r) => sq[r.tone]).join("")}` } };
  },
};

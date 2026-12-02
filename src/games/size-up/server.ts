import "server-only";
import type { GameServer } from "../types";
import type { ShapeKind, SizeUpShape, SizeUpView } from "./types";
import { seeded } from "@/lib/seeded";
import seed from "@data/size-up.json";

const ROUNDS = 3;
const S = 360;
const KINDS: ShapeKind[] = ["circle", "square", "triangle", "hexagon", "star"];
const COLORS = ["#ef476f", "#f4a261", "#2a9d8f", "#3a86ff", "#8338ec", "#e76f51", "#06d6a0"];
const ICON: Record<ShapeKind, string> = { circle: "⭕", square: "⬛", triangle: "🔺", hexagon: "⬢", star: "⭐" };
const CUTS = [95, 90, 80, 70, 0];
const BUCKETS = ["95+", "90+", "80+", "70+", "<70"];

/** Today's three shapes (the same for everyone on a date): different kinds, sizes spread out. */
export function shapesFor(date: string): SizeUpShape[] {
  const rnd = seeded(`size-up:${date}`);
  const kinds = [...KINDS].sort(() => rnd() - 0.5).slice(0, ROUNDS);
  const bands: [number, number][] = [[70, 130], [130, 200], [200, 270]];
  bands.sort(() => rnd() - 0.5);
  return kinds.map((kind, i) => {
    const [lo, hi] = bands[i];
    const size = Math.round(lo + rnd() * (hi - lo));
    const pad = size / 2 + 10;
    return { kind, size, color: COLORS[Math.floor(rnd() * COLORS.length)], x: Math.round(pad + rnd() * (S - 2 * pad)), y: Math.round(pad + rnd() * (S - 2 * pad)) };
  });
}

const matchOf = (offPct: number) => Math.max(0, Math.round(100 - offPct * 2.5)); // 2% off → 95%, 10% → 75%, 40%+ → 0%
const toneOf = (offPct: number) => (offPct <= 3 ? "good" : offPct <= 8 ? "close" : "bad") as "good" | "close" | "bad";

export const sizeUpServer: GameServer<number, SizeUpView, { id: string }> = {
  slug: "size-up",
  itemsPerDay: 1,
  seed: seed as { id: string }[],
  titleOf: () => "Daily shapes (generated from the date)",
  fields: [],

  parseGuesses(raw) {
    if (!Array.isArray(raw) || raw.length > ROUNDS) return null;
    if (!raw.every((g) => typeof g === "number" && Number.isFinite(g) && g >= 20 && g <= 340)) return null;
    return raw.map((g) => Math.round(g as number));
  },

  evaluate(_items, guesses, _pool, date) {
    const all = shapesFor(date);
    const results = guesses.map((guess, i) => {
      const t = all[i].size;
      const offPct = Math.round((Math.abs(guess - t) / t) * 1000) / 10;
      return { guess, offPct, match: matchOf(offPct), tone: toneOf(offPct), bigger: guess > t };
    });
    const finished = results.length >= ROUNDS;
    const average = finished ? Math.round(results.reduce((s, r) => s + r.match, 0) / results.length) : null;
    const view: SizeUpView = { rounds: ROUNDS, flashMs: 2000, shapes: all.slice(0, Math.min(ROUNDS, results.length + 1)), results, average };
    if (average === null) return { view, result: null };
    const b = CUTS.findIndex((c) => average >= c);
    const sq = { good: "🟩", close: "🟨", bad: "🟥" };
    return {
      view,
      result: { won: average >= 80, bucket: BUCKETS[b], score: [5, 4, 3, 1, 0][b], summary: `${average}% match ${all.map((s, i) => `${ICON[s.kind]}${sq[results[i].tone]}`).join(" ")}` },
    };
  },
};

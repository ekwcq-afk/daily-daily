import "server-only";
import type { GameServer } from "../types";
import type { HowManyItem, HowManyView } from "./types";
import { PROMPTS, renderScene, type SceneKind } from "./scene";
import seed from "@data/howmany.json";

const TRIES = 3;
const CUTS = [0, 0.05, 0.1, 0.25, 0.5, Infinity];
const BUCKETS = ["Exact", "≤5%", "≤10%", "≤25%", "≤50%", ">50%"];
const toneOf = (p: number): "good" | "close" | "bad" => (p <= 0.05 ? "good" : p <= 0.15 ? "close" : "bad");
const SQUARE = { good: "🟩", close: "🟨", bad: "🟥" };
const kindOf = (k: string): SceneKind => (k in PROMPTS ? (k as SceneKind) : "jar");

// SVGs are deterministic; cache them per item so the server draws each scene once.
const svgCache = new Map<string, string>();

export const howManyServer: GameServer<number, HowManyView, HowManyItem> = {
  slug: "how-many",
  itemsPerDay: 1,
  seed: seed as HowManyItem[],
  titleOf: (s) => `${kindOf(s.kind)} × ${s.count}`,
  fields: [
    { name: "kind", label: "Scene", type: "text", required: true, help: "jar, gumballs, balloons, coins or stars" },
    { name: "count", label: "How many", type: "number", required: true, help: "Good ranges: jar 60–900, gumballs 40–450, balloons 20–250, coins 25–300, stars 60–700." },
  ],

  parseGuesses(raw) {
    if (!Array.isArray(raw) || raw.length > TRIES) return null;
    if (!raw.every((g) => typeof g === "number" && Number.isFinite(g) && g >= 1 && g <= 100_000)) return null;
    return raw.map((g) => Math.round(g as number));
  },

  evaluate([item], guesses) {
    const count = Math.max(1, Math.round(Number(item.count)));
    const kind = kindOf(item.kind);
    const key = `${item.id}:${kind}:${count}`;
    let svg = svgCache.get(key);
    if (!svg) svgCache.set(key, (svg = renderScene(kind, count, item.id)));

    const rows: HowManyView["rows"] = [];
    for (const g of guesses) {
      const pct = Math.abs(g - count) / count;
      rows.push({ guess: g, pctOff: Math.round(pct * 1000) / 10, tone: toneOf(pct), direction: g === count ? "exact" : g < count ? "higher" : "lower" });
      if (g === count) break;
    }
    const best = rows.length ? Math.min(...rows.map((r) => r.pctOff / 100)) : null;
    const finished = rows.length >= TRIES || best === 0;
    const view: HowManyView = { prompt: PROMPTS[kind], svg, maxTries: TRIES, rows, answer: finished ? count : null };
    if (!finished || best === null) return { view, result: null };
    const b = CUTS.findIndex((c) => best <= c);
    return {
      view,
      result: {
        won: best <= 0.1,
        bucket: BUCKETS[b],
        score: 5 - b,
        summary: `${best === 0 ? "Exact!" : `${Math.round(best * 1000) / 10}% off`} ${rows.map((r) => SQUARE[r.tone]).join("")}`,
      },
    };
  },
};

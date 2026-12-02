import "server-only";
import type { GameServer } from "../types";
import type { ShadeItem, ShadeView } from "./types";
import { matchPercent } from "./color";
import seed from "@data/shades.json";

const FLASH_MS = 2000;
const CUTS = [95, 90, 80, 70, 50, 0];
const BUCKETS = ["95+", "90+", "80+", "70+", "50+", "<50"];
const inRange = (v: unknown, max: number) => typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= max;

export const shadeServer: GameServer<{ h: number; s: number; b: number }, ShadeView, ShadeItem> = {
  slug: "shade",
  itemsPerDay: 1,
  seed: seed as ShadeItem[],
  titleOf: (c) => `H${c.h} S${c.s} B${c.b}`,
  fields: [
    { name: "h", label: "Hue (0–360)", type: "number", required: true },
    { name: "s", label: "Saturation (0–100)", type: "number", required: true, help: "Very low values are greys, which are hard to judge." },
    { name: "b", label: "Brightness (0–100)", type: "number", required: true, help: "Below ~30 everything looks black." },
  ],

  parseGuesses(raw) {
    if (!Array.isArray(raw) || raw.length > 1) return null;
    const out = [];
    for (const g of raw as Record<string, unknown>[]) {
      if (!g || !inRange(g.h, 360) || !inRange(g.s, 100) || !inRange(g.b, 100)) return null;
      out.push({ h: Math.round(g.h as number), s: Math.round(g.s as number), b: Math.round(g.b as number) });
    }
    return out;
  },

  evaluate([item], guesses) {
    const target = { h: Number(item.h), s: Number(item.s), b: Number(item.b) };
    const guess = guesses[0] ?? null;
    const match = guess ? matchPercent(target, guess) : null;
    const view: ShadeView = { target, flashMs: FLASH_MS, guess, match };
    if (match === null) return { view, result: null };
    const i = CUTS.findIndex((c) => match >= c);
    const square = match >= 85 ? "🟩" : match >= 70 ? "🟨" : "🟥";
    return { view, result: { won: match >= 70, bucket: BUCKETS[i], score: 5 - i, summary: `${match}% match ${square}` } };
  },
};

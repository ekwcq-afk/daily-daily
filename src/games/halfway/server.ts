import "server-only";
import type { GameServer } from "../types";
import type { HalfwayItem, HalfwayView } from "./types";
import { formatSummary, solveGrade } from "@/lib/scoring";
import seed from "@data/halfway.json";

const TRIES = 4;
const fmt = (y: number) => (y < 0 ? `${-y} BC` : String(y));

export const halfwayServer: GameServer<number, HalfwayView, HalfwayItem> = {
  slug: "halfway",
  itemsPerDay: 1,
  seed: seed as HalfwayItem[],
  titleOf: (p) => `${p.a.event} (${p.a.year}) ↔ ${p.b.event} (${p.b.year})`,
  fields: [],

  parseGuesses(raw) {
    if (!Array.isArray(raw) || raw.length > TRIES) return null;
    if (!raw.every((g) => typeof g === "number" && Number.isInteger(g) && g >= -5000 && g <= 3000)) return null;
    return raw as number[];
  },

  evaluate([raw], guesses) {
    // Older event on the left, newer on the right, whatever order the seed used.
    const p = raw.a.year <= raw.b.year ? raw : { ...raw, a: raw.b, b: raw.a };
    const lo = Math.floor((p.a.year + p.b.year) / 2), hi = Math.ceil((p.a.year + p.b.year) / 2);
    const rows: HalfwayView["rows"] = [];
    for (const g of guesses) {
      const off = g < lo ? lo - g : g > hi ? g - hi : 0;
      rows.push({ guess: g, off, tone: off === 0 ? "good" : off <= 3 ? "close" : "bad", direction: off === 0 ? "exact" : g < lo ? "later" : "earlier" });
      if (off === 0) break;
    }
    const won = rows.at(-1)?.off === 0;
    const finished = won || rows.length >= TRIES;
    const view: HalfwayView = {
      a: p.a.event,
      b: p.b.event,
      maxTries: TRIES,
      rows,
      answer: finished ? { aYear: p.a.year, bYear: p.b.year, mid: lo === hi ? fmt(lo) : `${fmt(lo)}½` } : null,
    };
    if (!finished) return { view, result: null };
    const best = Math.min(...rows.map((r) => r.off));
    const grade = solveGrade({ won, tries: rows.length, winScores: [5, 4, 3, 3], close: best <= 3, exact: won });
    return {
      view,
      result: {
        won: grade.won,
        bucket: grade.bucket,
        score: grade.score,
        label: grade.label,
        summary: formatSummary(`${won ? rows.length : "X"}/${TRIES}`, rows.map((r) => r.tone)),
      },
    };
  },
};

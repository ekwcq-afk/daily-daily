import "server-only";
import type { GameServer } from "../types";
import type { RankedGuess, RankedItem, RankedView } from "./types";
import { formatSummary, solveGrade } from "@/lib/scoring";
import seed from "@data/ranked.json";

const TRIES = 3;
const N = 5;

/** Fixed shuffled display order for a puzzle (never already sorted). */
function displayOrder(p: RankedItem, correct: number[]) {
  let h = 2166136261;
  for (const ch of p.id) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const idx = p.items.map((_, i) => i);
  for (let attempt = 0; attempt < 10; attempt++) {
    for (let i = idx.length - 1; i > 0; i--) {
      h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0;
      const j = h % (i + 1);
      [idx[i], idx[j]] = [idx[j], idx[i]];
    }
    if (idx.some((v, i) => v !== correct[i])) break;
  }
  return idx;
}

function format(value: number, unit: string) {
  if (unit === "year") return value < 0 ? `${-value} BC` : String(value);
  const n = value >= 1e9 ? `${+(value / 1e9).toFixed(2)} billion` : value >= 1e6 ? `${+(value / 1e6).toFixed(1)} million` : value < 100 && !Number.isInteger(value) ? String(+value.toFixed(1)) : Math.round(value).toLocaleString("en-US");
  return unit === "people" ? n : `${n} ${unit}`;
}

export const rankedServer: GameServer<RankedGuess, RankedView, RankedItem> = {
  slug: "ranked",
  itemsPerDay: 1,
  seed: seed as RankedItem[],
  titleOf: (p) => `${p.prompt}: ${p.items.map((i) => i.name).join(", ")}`,
  fields: [
    { name: "prompt", label: "Rule shown to players", type: "text", required: true, help: 'e.g. "Sort by height, tallest first"' },
    { name: "unit", label: "Unit", type: "text", required: true, help: "people, m, km, km², year…" },
    { name: "asc", label: "Smallest / oldest first", type: "boolean" },
  ],

  parseGuesses(raw) {
    if (!Array.isArray(raw) || raw.length > TRIES) return null;
    for (const g of raw) {
      if (!Array.isArray(g) || g.length !== N) return null;
      if (![...g].sort().every((v, i) => v === i)) return null; // must be a permutation of 0..4
    }
    return raw as RankedGuess[];
  },

  evaluate([p], guesses) {
    // correct[k] = item index that belongs at position k
    const correct = p.items.map((_, i) => i).sort((a, b) => (p.asc ? p.items[a].value - p.items[b].value : p.items[b].value - p.items[a].value));
    const shown = displayOrder(p, correct); // shown[d] = item index displayed at d
    const attempts: RankedView["attempts"] = [];
    for (const order of guesses) {
      const right = order.map((d, pos) => shown[d] === correct[pos]);
      attempts.push({ order, correct: right });
      if (right.every(Boolean)) break;
    }
    const won = attempts.at(-1)?.correct.every(Boolean) ?? false;
    const finished = won || attempts.length >= TRIES;
    const view: RankedView = {
      prompt: p.prompt,
      names: shown.map((i) => p.items[i].name),
      maxTries: TRIES,
      attempts,
      answer: finished ? correct.map((i) => ({ name: p.items[i].name, value: format(p.items[i].value, p.unit), source: p.items[i].source ?? null })) : null,
    };
    if (!finished) return { view, result: null };
    const n = attempts.length;
    const bestCorrect = Math.max(0, ...attempts.map((a) => a.correct.filter(Boolean).length));
    const grade = solveGrade({ won, tries: n, winScores: [5, 4, 3], close: !won && bestCorrect >= 3, exact: won });
    return {
      view,
      result: {
        won: grade.won,
        bucket: grade.bucket,
        score: grade.score,
        label: grade.label,
        summary: formatSummary(`${won ? n : "X"}/${TRIES}`, attempts[attempts.length - 1].correct.map((c) => (c ? "good" : "bad"))),
      },
    };
  },
};

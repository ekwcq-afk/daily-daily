import "server-only";
import type { GameServer } from "../types";
import type { Quote, WhoSaidItView } from "./types";
import seed from "@data/quotes.json";

const PER_DAY = 5;
const WIN_AT = 3;

export const whoSaidItServer: GameServer<boolean, WhoSaidItView, Quote> = {
  slug: "who-said-it",
  itemsPerDay: PER_DAY,
  seed: seed as Quote[],
  titleOf: (q) => `${q.isReal ? "✅ REAL" : "🤖 AI"} — ${String(q.text).slice(0, 80)}`,
  fields: [
    { name: "text", label: "Quote", type: "textarea", required: true },
    { name: "isReal", label: "Real quote (unchecked = AI-invented)", type: "boolean" },
    { name: "attribution", label: "Attribution", type: "text", required: true, help: 'e.g. "Jeff Bezos, Amazon (1997 shareholder letter)" or "AI-generated — not a real quote"' },
    { name: "sourceUrl", label: "Source URL", type: "url", help: "Required for real quotes. Leave blank for AI ones." },
  ],

  parseGuesses(raw) {
    if (!Array.isArray(raw) || raw.length > PER_DAY || !raw.every((g) => typeof g === "boolean")) return null;
    return raw as boolean[];
  },

  evaluate(quotes, guesses) {
    const view: WhoSaidItView = {
      total: quotes.length,
      quotes: quotes.map((q, i) => {
        const g = guesses[i];
        return g === undefined
          ? { text: q.text }
          : { text: q.text, reveal: { guessedReal: g, correct: g === q.isReal, isReal: q.isReal, attribution: q.attribution, sourceUrl: q.sourceUrl } };
      }),
    };
    if (guesses.length < quotes.length) return { view, result: null };
    const marks = view.quotes.map((q) => (q.reveal!.correct ? "✅" : "❌"));
    const correct = marks.filter((m) => m === "✅").length;
    return {
      view,
      result: { won: correct >= WIN_AT, bucket: String(correct), score: correct, summary: `${correct}/${quotes.length} ${marks.join("")}` },
    };
  },
};

import "server-only";
import type { GameServer } from "../types";
import type { Quote, WhoSaidItView } from "./types";
import { WHO_SAID_IT_BANDS, formatSummary, gradeOf, type Tone } from "@/lib/scoring";
import seed from "@data/quotes.json";

const PER_DAY = 5;

/** Author of a real quote, or null for an AI line. "Steve Jobs, Apple (2005 …)" → "Steve Jobs". */
export function realQuoteAuthor(item: { isReal?: unknown; attribution?: unknown }): string | null {
  if (!item.isReal) return null;
  const name = String(item.attribution ?? "").split(",")[0]?.trim();
  return name || null;
}

/**
 * Next `count` quotes in order, but never two real quotes by the same author
 * in one day. A repeat is left unused so it can lead a later day.
 */
export function takeWhoSaidIt<T extends { isReal?: unknown; attribution?: unknown }>(ordered: T[], count: number): T[] {
  const picked: T[] = [];
  const authors = new Set<string>();
  const skipped: T[] = [];
  for (const item of ordered) {
    if (picked.length >= count) break;
    const author = realQuoteAuthor(item);
    if (author && authors.has(author)) {
      skipped.push(item);
      continue;
    }
    picked.push(item);
    if (author) authors.add(author);
  }
  for (const item of skipped) {
    if (picked.length >= count) break;
    picked.push(item);
  }
  return picked;
}

export const whoSaidItServer: GameServer<boolean, WhoSaidItView, Quote> = {
  slug: "who-said-it",
  itemsPerDay: PER_DAY,
  seed: seed as Quote[],
  takeDaily: (ordered, count) => takeWhoSaidIt(ordered, count),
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
    const correct = view.quotes.filter((q) => q.reveal!.correct).length;
    const grade = gradeOf(correct, WHO_SAID_IT_BANDS, { higher: true, exact: correct === quotes.length });
    const tones = view.quotes.map((q): Tone => (q.reveal!.correct ? "good" : "bad"));
    return {
      view,
      result: { won: grade.won, bucket: grade.bucket, score: grade.score, label: grade.label, summary: formatSummary(`${correct}/${quotes.length}`, tones) },
    };
  },
};

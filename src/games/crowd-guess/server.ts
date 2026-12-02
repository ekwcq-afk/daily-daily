import "server-only";
import type { GameServer } from "../types";
import type { CrowdGuessItem, CrowdGuessView } from "./types";
import seed from "@data/crowdguess.json";

const BANDS = [
  { max: 2, bucket: "±2", score: 5, sq: "🎯" },
  { max: 5, bucket: "±5", score: 4, sq: "🟩" },
  { max: 10, bucket: "±10", score: 3, sq: "🟨" },
  { max: 20, bucket: "±20", score: 1, sq: "🟥" },
  { max: 100, bucket: "20+", score: 0, sq: "🟥" },
];

export const crowdGuessServer: GameServer<number, CrowdGuessView, CrowdGuessItem> = {
  slug: "crowd-guess",
  itemsPerDay: 1,
  seed: seed as CrowdGuessItem[],
  /** Unchecked rows are not a real sourced answer yet, so they stay out of the daily picker. */
  isPlayable: (q) => q.checked === true,
  titleOf: (q) => `${q.question} → ${q.answer}%${q.checked ? "" : " · ⚠️ not checked"}`,
  fields: [
    { name: "question", label: "Question", type: "text", required: true, help: 'Start with "What % of…"' },
    { name: "answer", label: "Answer (%)", type: "number", required: true },
    { name: "source", label: "Source", type: "text", required: true, help: 'e.g. "Pew Research Center"' },
    { name: "year", label: "Year of the data", type: "number" },
    { name: "url", label: "Source URL", type: "url" },
    { name: "checked", label: "Checked against the source", type: "boolean" },
  ],

  parseGuesses(raw) {
    if (!Array.isArray(raw) || raw.length > 1) return null;
    if (!raw.every((g) => typeof g === "number" && Number.isInteger(g) && g >= 0 && g <= 100)) return null;
    return raw as number[];
  },

  evaluate([q], guesses) {
    const guess = guesses[0] ?? null;
    if (guess === null) return { view: { question: q.question, guess: null, answer: null }, result: null };
    const off = Math.abs(guess - q.answer);
    const band = BANDS.find((b) => off <= b.max)!;
    return {
      view: { question: q.question, guess, answer: { value: q.answer, off, source: q.source, year: q.year ?? null, url: q.url ?? null } },
      result: { won: off <= 10, bucket: band.bucket, score: band.score, summary: `${band.sq} off by ${off}` },
    };
  },
};

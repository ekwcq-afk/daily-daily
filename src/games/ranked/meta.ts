import type { GameMeta } from "../types";

export const ranked: GameMeta = {
  slug: "ranked",
  name: "Ranked",
  emoji: "📊",
  tagline: "Put five things in the right order.",
  gradient: "from-emerald-400 via-cyan-500 to-blue-500",
  howToPlay: [
    "Each day you get five things and one rule, like \"sort by population, biggest first\".",
    "Move them into order with the arrows, then tap Check.",
    "Anything in the right spot turns green and locks. You get 3 tries.",
    "🟩 a spot in the right place · 🟥 a wrong one. Sorting them within 3 tries is a win.",
    "Facts come from Wikidata; every answer links to its source.",
  ],
  distributionBuckets: ["1", "2", "3", "X"],
  distributionLabel: "Tries to get it right",
  contentLabel: "Puzzle",
  group: "trivia",
};

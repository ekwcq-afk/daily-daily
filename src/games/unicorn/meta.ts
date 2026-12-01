import type { GameMeta } from "../types";

export const unicorn: GameMeta = {
  slug: "unicorn",
  name: "Unicorn",
  emoji: "🦄",
  tagline: "Name the startup from its clues.",
  gradient: "from-violet-500 via-indigo-500 to-cyan-400",
  howToPlay: [
    "Guess the mystery startup in 6 tries. Start typing and pick from the list.",
    "You start with 1 clue. Each miss unlocks another: HQ → founded → last round → lead investor → one-liner.",
    "Every guess shows how it compares: 🟩 match · 🟨 close (same state/country, or within 3 years) · ⬆️/⬇️ the answer is later/earlier.",
    "Share squares: 🟩 solved · 🟨 at least one attribute matched · ⬛ nothing matched.",
  ],
  distributionBuckets: ["1", "2", "3", "4", "5", "6", "X"],
  distributionLabel: "Guess distribution",
  contentLabel: "Startup",
};

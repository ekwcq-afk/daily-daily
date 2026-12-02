import type { GameMeta } from "../types";

export const halfway: GameMeta = {
  slug: "halfway",
  name: "Halfway",
  emoji: "⏳",
  tagline: "Which year is exactly halfway between two events?",
  gradient: "from-amber-300 via-orange-400 to-rose-500",
  howToPlay: [
    "Each day you get two famous events, without their years.",
    "Guess the year exactly halfway between them. You get 4 tries, with ⬆️ later / ⬇️ earlier after each.",
    "🟩 exactly right · 🟨 within 3 years · 🟥 further off. Only an exact year wins. If the halfway point falls between two years, either one counts.",
  ],
  distributionBuckets: ["1", "2", "3", "4", "X"],
  distributionLabel: "Tries to get it exactly",
  contentLabel: "Pair",
  group: "trivia",
};

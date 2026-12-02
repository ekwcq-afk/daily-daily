import type { GameMeta } from "../types";

export const howOld: GameMeta = {
  slug: "how-old",
  name: "How Old?",
  emoji: "🎂",
  tagline: "Guess how old a famous face is today.",
  gradient: "from-rose-400 via-pink-500 to-fuchsia-500",
  howToPlay: [
    "Each day there's one famous person and a recent photo of them.",
    "Guess how old they are today. You get 3 tries, with ⬆️ older / ⬇️ younger after each.",
    "🟩 exactly right · 🟨 within 2 years · 🟥 further off.",
    "Birth dates come from Wikidata; photos are openly licensed from Wikimedia Commons.",
  ],
  distributionBuckets: ["1", "2", "3", "X"],
  distributionLabel: "Tries to get it exactly",
  contentLabel: "Person",
  group: "trivia",
};

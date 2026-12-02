import type { GameMeta } from "../types";

export const howOld: GameMeta = {
  slug: "how-old",
  name: "How Old?",
  emoji: "🎂",
  tagline: "How old were they in this photo?",
  gradient: "from-rose-400 via-pink-500 to-fuchsia-500",
  howToPlay: [
    "Each day there's a photo of a famous person and the month it was taken.",
    "Guess how old they were in that photo. You get 3 tries, with ⬆️ older / ⬇️ younger after each.",
    "🟩 exactly right · 🟨 within 2 years · 🟥 further off. Only an exact age wins.",
    "Birth dates come from Wikidata; photos are openly licensed from Wikimedia Commons.",
  ],
  distributionBuckets: ["1", "2", "3", "X"],
  distributionLabel: "Tries to get it exactly",
  contentLabel: "Person",
  group: "trivia",
};

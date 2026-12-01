import type { GameMeta } from "../types";

export const whoSaidIt: GameMeta = {
  slug: "who-said-it",
  name: "Who Said It",
  emoji: "🎤",
  tagline: "Real CEO quote, or did AI make it up?",
  gradient: "from-fuchsia-500 via-pink-500 to-orange-400",
  howToPlay: [
    "You get 5 quotes a day.",
    "For each one, decide: did a real CEO or founder say it, or did AI make it up?",
    "We reveal the answer (and the source) after every pick.",
    "Get 3 or more right to win the day and keep your streak.",
  ],
  distributionBuckets: ["0", "1", "2", "3", "4", "5"],
  distributionLabel: "Correct answers",
  contentLabel: "Quote",
};

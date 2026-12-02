import type { GameMeta } from "../types";

export const crowdGuess: GameMeta = {
  slug: "crowd-guess",
  name: "Crowd Guess",
  emoji: "👥",
  tagline: "What percent of people…? One guess, how close can you get?",
  gradient: "from-sky-400 via-indigo-500 to-violet-500",
  howToPlay: [
    "Each day there's one \"what % of people…\" question from a real survey or dataset.",
    "Slide to your guess and lock it in. You only get one try.",
    "🟩 within 5 points · 🟨 within 10 · 🟥 further off. Within 2 is the top score, and within 10 is a win.",
    "Every answer shows its source, like Pew Research, Gallup or the US Census.",
  ],
  distributionBuckets: ["±2", "±5", "±10", "±20", "20+"],
  distributionLabel: "How close you got",
  contentLabel: "Question",
  group: "trivia",
};

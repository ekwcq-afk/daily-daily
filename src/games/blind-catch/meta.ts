import type { GameMeta } from "../types";

export const blindCatch: GameMeta = {
  slug: "blind-catch",
  name: "Blind Catch",
  emoji: "🎯",
  tagline: "The ball rolls behind a wall. Tap when it reaches the flag.",
  gradient: "from-red-400 via-rose-500 to-pink-500",
  howToPlay: [
    "Tap to roll the ball. It disappears behind the wall.",
    "Tap again the moment you think it reaches the flag.",
    "Three rolls a day, each a different speed. Your score is the average time off.",
    "🟩 within 40 ms · 🟨 within 120 ms · 🟥 further off. An average within 100 ms counts as a win.",
  ],
  distributionBuckets: ["≤30ms", "≤60ms", "≤100ms", "≤200ms", "200ms+"],
  distributionLabel: "Average time off",
  contentLabel: "Rolls",
  group: "skill",
};

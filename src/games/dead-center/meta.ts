import type { GameMeta } from "../types";

export const deadCenter: GameMeta = {
  slug: "dead-center",
  name: "Dead Center",
  emoji: "✛",
  tagline: "Tap the exact center of three odd shapes.",
  gradient: "from-fuchsia-400 via-purple-500 to-indigo-500",
  howToPlay: [
    "Three shapes a day. Tap the exact center of each one.",
    "The center is the point it would balance on if you cut it out of card.",
    "After each tap, a cross shows the true center. Your score is the average distance.",
    "🟩 within 2% of the shape's size · 🟨 within 6% · 🟥 further off. An average within 5% counts as a win.",
  ],
  distributionBuckets: ["≤2%", "≤4%", "≤6%", "≤10%", "10%+"],
  distributionLabel: "Average distance",
  contentLabel: "Shapes",
  group: "skill",
};

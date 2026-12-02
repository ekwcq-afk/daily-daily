import type { GameMeta } from "../types";

export const sizeUp: GameMeta = {
  slug: "size-up",
  name: "Size Up",
  emoji: "📏",
  tagline: "A shape flashes for 2 seconds. Redraw it at the same size.",
  gradient: "from-sky-400 via-blue-500 to-indigo-500",
  howToPlay: [
    "Three shapes a day. Each one flashes for 2 seconds, once.",
    "Then drag on the shape (or use the slider) to make it exactly the same size.",
    "Each shape scores a % match; your score is the average.",
    "🟩 90% match or better · 🟨 80% or better · 🟥 below that. An average of 80% or more is a win.",
  ],
  distributionBuckets: ["95+", "90+", "80+", "70+", "<70"],
  distributionLabel: "Average match",
  contentLabel: "Shapes",
  group: "skill",
};

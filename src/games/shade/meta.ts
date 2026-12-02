import type { GameMeta } from "../types";

export const shade: GameMeta = {
  slug: "shade",
  name: "Shade",
  emoji: "🎨",
  tagline: "A color flashes for 2 seconds. Rebuild it from memory.",
  gradient: "from-violet-500 via-fuchsia-500 to-cyan-400",
  howToPlay: [
    "When you're ready, a color flashes on screen for 2 seconds.",
    "Then rebuild it with the hue, saturation and brightness sliders.",
    "You get one shot a day, scored by % match (how alike the colors look to the human eye).",
    "🟩 90% or better · 🟨 70% or better · 🟥 below 70%. 70% or better is a win.",
  ],
  distributionBuckets: ["95+", "90+", "80+", "70+", "50+", "<50"],
  distributionLabel: "% match",
  contentLabel: "Color",
  group: "skill",
};

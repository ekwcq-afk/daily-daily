import type { GameMeta } from "../types";

export const sweetSpot: GameMeta = {
  slug: "sweet-spot",
  name: "Sweet Spot",
  emoji: "🟢",
  tagline: "Stop the needle in the green. It gets faster every hit.",
  gradient: "from-lime-300 via-emerald-400 to-teal-500",
  howToPlay: [
    "Tap to stop the swinging needle inside the green zone.",
    "Every hit makes the zone smaller and the needle faster. One miss ends the run.",
    "You get 3 runs a day; your best run counts.",
    "🟩 15 or more in a row · 🟨 10 or more · 🟥 under 10. Your best run counts, and 10 or more is a win.",
  ],
  distributionBuckets: ["20+", "15+", "10+", "5+", "0–4"],
  distributionLabel: "Best run",
  contentLabel: "Zones",
  group: "skill",
};

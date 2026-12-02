import type { GameMeta } from "../types";

export const ten: GameMeta = {
  slug: "ten",
  name: "On the Dot",
  emoji: "⏱️",
  tagline: "Stop a hidden timer on the exact second.",
  gradient: "from-amber-400 via-orange-500 to-rose-500",
  howToPlay: [
    "Each day has a new target between 4 and 10 seconds.",
    "Tap Start. The timer counts up, then disappears partway through.",
    "Tap Stop when you think it hits the target exactly.",
    "You get 3 tries a day. Your best try counts.",
    "🟩 within 0.05s · 🟨 within 0.25s · 🟥 further off. Your best try counts, and within 0.25s is a win.",
  ],
  distributionBuckets: ["0.00", "<0.05", "<0.10", "<0.25", "<0.50", "0.50+"],
  distributionLabel: "Best try, seconds off",
  contentLabel: "Target",
  group: "skill",
};

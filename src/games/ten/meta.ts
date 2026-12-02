import type { GameMeta } from "../types";

export const ten: GameMeta = {
  slug: "ten",
  name: "10.00",
  emoji: "⏱️",
  tagline: "Stop a hidden timer at exactly 10 seconds.",
  gradient: "from-amber-400 via-orange-500 to-rose-500",
  howToPlay: [
    "Tap Start. The timer counts up, then disappears after 3 seconds.",
    "Tap Stop when you think it hits exactly 10.00 seconds.",
    "You get 3 tries a day. Your best try counts.",
    "🟩 within 0.05s · 🟨 within 0.25s · 🟥 further off. Within 0.25s keeps your streak.",
  ],
  distributionBuckets: ["0.00", "<0.05", "<0.10", "<0.25", "<0.50", "0.50+"],
  distributionLabel: "Best try, seconds off",
  contentLabel: "Target",
};

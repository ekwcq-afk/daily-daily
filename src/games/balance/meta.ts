import type { GameMeta } from "../types";

export const balance: GameMeta = {
  slug: "balance",
  name: "Balance",
  emoji: "⚖️",
  tagline: "Find the exact point where the sculpture balances.",
  gradient: "from-amber-300 via-orange-400 to-rose-400",
  howToPlay: [
    "Each day there's a new hanging sculpture. Tap below it where you think it balances.",
    "If you're off, it tips toward the heavy side. You get 3 tries.",
    "Bigger weights are heavier. The beam counts too.",
    "🟩 within 1.5% of the width · 🟨 within 5% · 🟥 further off. Within 5% counts as a win.",
  ],
  distributionBuckets: ["≤1.5%", "≤3%", "≤5%", "≤10%", "10%+"],
  distributionLabel: "Best try, % off",
  contentLabel: "Sculpture",
  group: "skill",
};

import type { GameMeta } from "../types";

export const pricele: GameMeta = {
  slug: "pricele",
  name: "Pricele",
  emoji: "🏡",
  tagline: "Guess the home price in 5 tries.",
  gradient: "from-emerald-400 via-teal-400 to-sky-400",
  howToPlay: [
    "You get a real-looking home listing. Guess its sale price in 5 tries.",
    "After each guess you'll see ⬆️ higher or ⬇️ lower, and how far off you were.",
    "🟩 within 5% (you win!) · 🟨 within 15% · 🟥 more than 15% off.",
    "Every miss reveals another photo or detail.",
    "Tip: type 450k or 1.2m for speed.",
  ],
  distributionBuckets: ["1", "2", "3", "4", "5", "X"],
  distributionLabel: "Guess distribution",
  contentLabel: "Listing",
};

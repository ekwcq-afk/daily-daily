import type { GameMeta } from "../types";

export const pricele: GameMeta = {
  slug: "pricele",
  name: "Pricele",
  emoji: "🏡",
  tagline: "Guess the home's price range in 5 tries.",
  gradient: "from-emerald-400 via-teal-400 to-sky-400",
  howToPlay: [
    "You get a real home from somewhere in the world that recently sold. Pick its price range in US dollars ($100k steps) in 5 tries.",
    "🟩 right range: you win! · 🟨 one range away (but we won't say which side) · 🟥 further off, with ⬆️ higher or ⬇️ lower.",
    "Every miss reveals another photo or clue. Ranges you've ruled out are crossed off.",
    "Prices come from official public sale records. We never show the street, unit or exact price.",
  ],
  distributionBuckets: ["1", "2", "3", "4", "5", "X"],
  distributionLabel: "Guess distribution",
  contentLabel: "Listing",
};

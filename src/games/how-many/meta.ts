import type { GameMeta } from "../types";

export const howMany: GameMeta = {
  slug: "how-many",
  name: "How Many?",
  emoji: "🫙",
  tagline: "Guess how many things are in the picture.",
  gradient: "from-sky-400 via-indigo-400 to-violet-500",
  howToPlay: [
    "Each day there's a new picture: a jar of candies, a gumball machine, balloons, coins or stars.",
    "Guess how many there are. You get 3 tries, with ⬆️ higher / ⬇️ lower and how far off you were.",
    "🟩 within 5% · 🟨 within 15% · 🟥 further off. Within 10% keeps your streak.",
    "Every picture is drawn by us, so the true count is exact.",
  ],
  distributionBuckets: ["Exact", "≤5%", "≤10%", "≤25%", "≤50%", ">50%"],
  distributionLabel: "Best guess, % off",
  contentLabel: "Scene",
};

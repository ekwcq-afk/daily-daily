import type { GameResult } from "@/games/types";

/**
 * The line above a finished game. "Spot on" is only an exact hit.
 * Anything else you cleared is "You won"; a near miss is "Close".
 * Prefers a label the server stored with the result (newer plays).
 */
export function resultHeadline(slug: string, result: GameResult): string {
  if (result.label) return result.label;
  if (isExact(slug, result)) return "Spot on";
  if (result.won) return "You won";
  if (isClose(slug, result)) return "Close";
  return "Not today";
}

function isExact(slug: string, result: GameResult): boolean {
  switch (slug) {
    case "ten":
      return result.bucket === "0.00";
    case "blind-catch":
      return result.summary.startsWith("0 ms");
    case "dead-center":
      return /^0(\.0)?%/.test(result.summary);
    case "balance":
      return result.summary.startsWith("0.0%") || result.summary.startsWith("0%");
    case "shade":
    case "size-up":
      return result.summary.startsWith("100%");
    case "crowd-guess":
      return /off by 0(\D|$)/.test(result.summary);
    case "who-said-it":
      return result.bucket === "5";
    case "ranked":
    case "how-old":
    case "halfway":
      return result.won;
    default:
      return false;
  }
}

/** A loss that still landed in the band just past the win line. */
function isClose(slug: string, result: GameResult): boolean {
  switch (slug) {
    case "ten":
      return result.bucket === "<0.50";
    case "blind-catch":
      return result.bucket === "≤200ms";
    case "dead-center":
      return result.bucket === "≤6%" || result.bucket === "≤10%";
    case "balance":
      return result.bucket === "≤10%";
    case "shade":
      return result.bucket === "50+";
    case "size-up":
      return result.bucket === "70+";
    case "sweet-spot":
      return result.bucket === "5+";
    case "crowd-guess":
      return result.bucket === "±20";
    case "who-said-it":
      return result.bucket === "2";
    case "ranked":
      return result.summary.includes("🟩");
    case "how-old":
    case "halfway":
      return result.summary.includes("🟨");
    default:
      return false;
  }
}

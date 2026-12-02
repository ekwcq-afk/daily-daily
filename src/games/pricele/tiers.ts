/** Price tiers, shared by the server (scoring) and the client (labels). No answers here. */

/** Width of one tier in US dollars: $0–100k, $100k–200k, … (every country is guessed in USD). */
export const TIER_SIZE = 100_000;
/** Number of tiers on the board. The last one is open-ended ("3M+"). */
export const TIER_COUNT = 31;

export const tierOf = (price: number) => Math.min(TIER_COUNT - 1, Math.max(0, Math.floor(price / TIER_SIZE)));

const SYMBOLS: Record<string, string> = { USD: "$", GBP: "£", SGD: "S$", EUR: "€", AUD: "A$", CAD: "C$", NZD: "NZ$" };
export const currencySymbol = (currency: string) => SYMBOLS[currency] ?? `${currency} `;

/** 0 → "0", 100000 → "100k", 1500000 → "1.5M" */
function short(n: number) {
  if (n >= 1_000_000) return `${+(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${Math.round(n / 1_000)}k`;
  return String(n);
}

/** USD tier label, e.g. "$300k–400k" or "$3M+". */
export function tierLabel(tier: number) {
  const lo = tier * TIER_SIZE;
  if (tier >= TIER_COUNT - 1) return `$${short(lo)}+`;
  return `$${short(lo)}–${short(lo + TIER_SIZE)}`;
}

/** The same USD tier in local money, e.g. "¥75M–90M" (rounded, never the exact price). */
export function localRangeLabel(tier: number, currency: string, usdPerUnit: number) {
  if (currency === "USD" || !usdPerUnit) return null;
  const sym = currencySymbol(currency);
  const round = (n: number) => {
    const mag = 10 ** Math.max(0, Math.floor(Math.log10(Math.max(n, 1))) - 1);
    return Math.round(n / mag) * mag;
  };
  const lo = round((tier * TIER_SIZE) / usdPerUnit);
  if (tier >= TIER_COUNT - 1) return `${sym}${short(lo)}+`;
  return `${sym}${short(lo)}–${short(round((tier * TIER_SIZE + TIER_SIZE) / usdPerUnit))}`;
}

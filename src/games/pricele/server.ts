import "server-only";
import type { GameServer } from "../types";
import type { Listing, PriceleView, Tone } from "./types";
import { TIER_COUNT, localRangeLabel, tierOf } from "./tiers";
import { USD_PER } from "./fx";
import seed from "@data/listings.json";

const MAX = 5;
const EMOJI: Record<Tone, string> = { good: "🟩", close: "🟨", bad: "🟥" };

const currencyOf = (l: Listing) => (typeof l.currency === "string" && l.currency ? l.currency.toUpperCase() : "USD");
const usdOf = (l: Listing) => (typeof l.priceUsd === "number" && l.priceUsd > 0 ? l.priceUsd : Number(l.price) * (USD_PER[currencyOf(l)] ?? 1));
const locationOf = (l: Listing) => l.location || [l.city, l.state].filter(Boolean).join(", ") || "Somewhere";

/** Clue cards, revealed one per miss. Location is always shown, so it isn't one of them. */
function detailsFor(l: Listing): { label: string; value: string }[] {
  if (Array.isArray(l.details) && l.details.length) {
    return l.details.map((line) => {
      const i = String(line).indexOf(":");
      return i > 0 ? { label: line.slice(0, i).trim(), value: line.slice(i + 1).trim() } : { label: "Detail", value: String(line).trim() };
    });
  }
  const out: { label: string; value: string }[] = [];
  if (l.beds != null) out.push({ label: "Beds / baths", value: `${l.beds} bd · ${l.baths ?? "?"} ba` });
  if (l.sqft != null) out.push({ label: "Size", value: `${Number(l.sqft).toLocaleString("en-US")} sq ft` });
  if (l.yearBuilt != null) out.push({ label: "Built", value: String(l.yearBuilt) });
  return out;
}

export const priceleServer: GameServer<number, PriceleView, Listing> = {
  slug: "pricele",
  itemsPerDay: 1,
  seed: seed as Listing[],
  titleOf: (l) => `${locationOf(l)} — ${currencyOf(l)} ${Number(l.price).toLocaleString("en-US")} (≈ $${Math.round(usdOf(l) / 1000)}k)${l.photos?.length ? "" : " · ⚠️ no photo"}`,
  // A listing without a photo is imported switched off; add a photo in the editor, then switch it on.
  isPlayable: (l) => Array.isArray(l.photos) && l.photos.length > 0,
  fields: [
    { name: "location", label: "Location (shown)", type: "text", required: true, help: "Area only, e.g. \"Tampines, Singapore\" or \"Leeds (LS6), England\". Never a street or unit number." },
    { name: "country", label: "Country code", type: "text", help: "SG, GB, US…" },
    { name: "currency", label: "Currency", type: "text", required: true, help: "Currency of the price: SGD, GBP, EUR, JPY, AED, AUD, TWD, USD… Players guess in USD (converted automatically)." },
    { name: "price", label: "Sale price", type: "number", required: true, help: "Exact price in local currency. Players only ever see its $100k range." },
    { name: "details", label: "Clues", type: "list", required: true, help: "One per line as \"Label: value\", e.g. \"Floor area: 92 m²\". Revealed one per wrong guess." },
    { name: "photos", label: "Photo URLs", type: "list", required: true, help: "One URL per line, best photo first. Only photos you're allowed to use (your own, licensed, or CC with credit)." },
    { name: "photoCredit", label: "Photo credit", type: "text", help: "Required for Creative Commons photos, e.g. \"Photo: Jane Doe, CC BY-SA 4.0, via Wikimedia Commons\"." },
    { name: "dataCredit", label: "Data credit", type: "text", help: "Licence line for the price data (the importers fill this in)." },
    { name: "internalRef", label: "Building (admin only)", type: "text", help: "To help you find a photo. Never shown to players." },
  ],

  parseGuesses(raw) {
    if (!Array.isArray(raw) || raw.length > MAX) return null;
    const out: number[] = [];
    for (const g of raw) {
      if (typeof g !== "number" || !Number.isFinite(g) || g < 0) return null;
      // Guesses made before the switch to tiers were prices; map them to their tier.
      out.push(g >= TIER_COUNT ? tierOf(g) : Math.floor(g));
    }
    return out;
  },

  evaluate([listing], guesses) {
    const answer = tierOf(usdOf(listing));
    const rows: PriceleView["rows"] = [];
    let won = false;
    for (const g of guesses) {
      if (won) break; // ignore anything after a win
      const off = Math.abs(g - answer);
      const t: Tone = off === 0 ? "good" : off === 1 ? "close" : "bad";
      rows.push({ guess: g, tone: t, direction: off === 0 ? "exact" : off === 1 ? "near" : g < answer ? "higher" : "lower" });
      if (t === "good") won = true;
    }
    const misses = rows.length - (won ? 1 : 0);
    const finished = won || rows.length >= MAX;
    const allDetails = detailsFor(listing);
    const photos = Array.isArray(listing.photos) ? listing.photos : [];
    const shownDetails = finished ? allDetails.length : Math.min(allDetails.length, 1 + misses);
    const shownPhotos = finished ? photos.length : Math.min(photos.length, 1 + misses);
    const currency = currencyOf(listing);

    const view: PriceleView = {
      maxGuesses: MAX,
      location: locationOf(listing),
      photos: photos.slice(0, shownPhotos),
      totalPhotos: photos.length,
      photoCredit: listing.photoCredit || null,
      dataCredit: listing.dataCredit || null,
      details: allDetails.slice(0, shownDetails),
      hiddenDetails: allDetails.length - shownDetails,
      rows,
      answer: finished ? answer : null,
      localRange: finished ? localRangeLabel(answer, currency, USD_PER[currency] ?? 0) : null,
    };
    if (!finished) return { view, result: null };
    const n = rows.length;
    return {
      view,
      result: {
        won,
        bucket: won ? String(n) : "X",
        score: won ? MAX + 1 - n : 0,
        summary: `${won ? n : "X"}/${MAX} ${rows.map((r) => EMOJI[r.tone]).join("")}`,
      },
    };
  },
};

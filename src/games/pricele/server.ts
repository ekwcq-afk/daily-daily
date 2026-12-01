import "server-only";
import type { GameServer } from "../types";
import type { Listing, PriceleView, Tone } from "./types";
import seed from "@data/listings.json";

const MAX = 5;
const EMOJI: Record<Tone, string> = { good: "🟩", close: "🟨", bad: "🟥" };

const tone = (pct: number): Tone => (pct <= 0.05 ? "good" : pct <= 0.15 ? "close" : "bad");

function detailsFor(l: Listing) {
  return [
    { label: "Beds / baths", value: `${l.beds} bd · ${l.baths} ba` },
    { label: "Size", value: `${l.sqft.toLocaleString("en-US")} sq ft` },
    { label: "Built", value: String(l.yearBuilt) },
    { label: "Location", value: `${l.city}, ${l.state}` },
  ];
}

export const priceleServer: GameServer<number, PriceleView, Listing> = {
  slug: "pricele",
  itemsPerDay: 1,
  seed: seed as Listing[],
  titleOf: (l) => `${l.city}, ${l.state} — $${Number(l.price).toLocaleString("en-US")}`,
  fields: [
    { name: "city", label: "City", type: "text", required: true },
    { name: "state", label: "State", type: "text", required: true, help: "2-letter code, e.g. TX" },
    { name: "beds", label: "Beds", type: "number", required: true },
    { name: "baths", label: "Baths", type: "number", required: true },
    { name: "sqft", label: "Square feet", type: "number", required: true },
    { name: "yearBuilt", label: "Year built", type: "number", required: true },
    { name: "price", label: "Price (USD)", type: "number", required: true },
    { name: "photos", label: "Photo URLs", type: "list", required: true, help: "One URL per line, best photo first. Only use photos you have rights to." },
  ],

  parseGuesses(raw) {
    if (!Array.isArray(raw) || raw.length > MAX) return null;
    if (!raw.every((g) => typeof g === "number" && Number.isFinite(g) && g >= 1 && g <= 1e9)) return null;
    return raw.map((g) => Math.round(g as number));
  },

  evaluate([listing], guesses) {
    const rows: PriceleView["rows"] = [];
    let won = false;
    for (const g of guesses) {
      if (won) break; // ignore anything after a win
      const pct = Math.abs(g - listing.price) / listing.price;
      const t = tone(pct);
      rows.push({ guess: g, pctOff: Math.round(pct * 1000) / 10, tone: t, direction: g === listing.price ? "exact" : g < listing.price ? "higher" : "lower" });
      if (t === "good") won = true;
    }
    const misses = rows.length - (won ? 1 : 0);
    const finished = won || rows.length >= MAX;
    const allDetails = detailsFor(listing);
    const shownDetails = finished ? allDetails.length : Math.min(allDetails.length, 1 + misses);
    const shownPhotos = finished ? listing.photos.length : Math.min(listing.photos.length, 1 + misses);

    const view: PriceleView = {
      maxGuesses: MAX,
      photos: listing.photos.slice(0, shownPhotos),
      totalPhotos: listing.photos.length,
      details: allDetails.slice(0, shownDetails),
      hiddenDetails: allDetails.length - shownDetails,
      rows,
      answer: finished ? listing.price : null,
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

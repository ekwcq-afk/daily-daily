// Shared helpers for the listing importers.
import fs from "node:fs";

export function args(defaults) {
  const out = { ...defaults, _: [] };
  const a = process.argv.slice(2);
  for (let i = 0; i < a.length; i++) {
    if (a[i].startsWith("--")) {
      const k = a[i].slice(2);
      out[k] = a[i + 1] && !a[i + 1].startsWith("--") ? a[++i] : true;
    } else out._.push(a[i]);
  }
  return out;
}

export const titleCase = (s) => s.toLowerCase().replace(/\b([a-z])/g, (m) => m.toUpperCase()).replace(/\bAnd\b/g, "and");

/** Deterministic shuffle so re-running the importer picks the same homes. */
export function shuffle(list, seed = 42) {
  let s = seed >>> 0;
  const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Pick `count` homes spread across price tiers and areas, so the game
 * doesn't get ten 400k–500k flats in one town in a row.
 */
export function pickSpread(rows, count, { tierOf, areaOf }) {
  const byTier = new Map();
  for (const r of shuffle(rows)) {
    const t = tierOf(r);
    if (!byTier.has(t)) byTier.set(t, []);
    byTier.get(t).push(r);
  }
  // Each price tier gets picks in proportion to the square root of how many sales it has:
  // typical prices dominate, but cheap and luxury homes still show up now and then.
  const tiers = [...byTier.keys()].sort((a, b) => a - b);
  const weight = new Map(tiers.map((t) => [t, Math.sqrt(byTier.get(t).length)]));
  const credit = new Map(tiers.map((t) => [t, 0]));
  const usedAreas = new Map();
  const picked = [];
  while (picked.length < count && tiers.some((t) => byTier.get(t).length)) {
    const live = tiers.filter((t) => byTier.get(t).length);
    const total = live.reduce((s, t) => s + weight.get(t), 0);
    for (const t of live) credit.set(t, credit.get(t) + weight.get(t) / total);
    const t = live.reduce((a, b) => (credit.get(b) > credit.get(a) ? b : a));
    credit.set(t, credit.get(t) - 1);
    {
      const bucket = byTier.get(t);
      // Prefer an area we've used least.
      let best = 0;
      for (let i = 1; i < Math.min(bucket.length, 50); i++) {
        if ((usedAreas.get(areaOf(bucket[i])) ?? 0) < (usedAreas.get(areaOf(bucket[best])) ?? 0)) best = i;
      }
      const [r] = bucket.splice(best, 1);
      usedAreas.set(areaOf(r), (usedAreas.get(areaOf(r)) ?? 0) + 1);
      picked.push(r);
    }
  }
  return picked;
}

/** Add new listings to data/listings.json (by id; existing entries are left alone). */
export function mergeIntoSeed(newItems, { dryRun = false } = {}) {
  const file = new URL("../../data/listings.json", import.meta.url);
  const existing = JSON.parse(fs.readFileSync(file, "utf8"));
  const ids = new Set(existing.map((l) => l.id));
  const fresh = newItems.filter((l) => !ids.has(l.id));
  if (!dryRun) fs.writeFileSync(file, JSON.stringify([...existing, ...fresh], null, 2) + "\n");
  return { added: fresh.length, skipped: newItems.length - fresh.length, total: existing.length + fresh.length };
}

export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const monthLabel = (yyyyMm) => {
  const [y, m] = yyyyMm.split("-").map(Number);
  return `${MONTHS[m - 1]} ${y}`;
};

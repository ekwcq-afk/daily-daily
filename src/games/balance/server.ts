import "server-only";
import type { GameServer } from "../types";
import type { BalancePart, BalanceSculpture, BalanceView } from "./types";
import { seeded } from "@/lib/seeded";
import seed from "@data/balance.json";

const TRIES = 3;
const W = 440;
const PALETTE: [string, string][] = [["#ff8a65", "#d8563a"], ["#4fd1c5", "#1f9e93"], ["#ffd166", "#d99a1e"], ["#7c8cff", "#4a57d6"], ["#9be38a", "#4ea83f"], ["#f78fb3", "#d0517f"]];
const CUTS = [1.5, 3, 5, 10, Infinity];
const BUCKETS = ["≤1.5%", "≤3%", "≤5%", "≤10%", "10%+"];
const SCORES = [5, 4, 3, 1, 0];
const toneOf = (pct: number) => (pct <= 1.5 ? "good" : pct <= 5 ? "close" : "bad") as "good" | "close" | "bad";

/** Today's sculpture and its balance point (the same for everyone on a date). */
export function sculptureFor(date: string): { sculpture: BalanceSculpture; com: number; width: number } {
  const rnd = seeded(`balance:${date}`);
  const len = 250 + rnd() * 110, x0 = (W - len) / 2;
  const beam = { x0, x1: x0 + len, h: 8 };
  const n = 3 + Math.floor(rnd() * 2);
  const colors = [...PALETTE].sort(() => rnd() - 0.5);
  const parts: BalancePart[] = [];
  for (let i = 0; i < n; i++) {
    const kind = (["orb", "block", "cone"] as const)[Math.floor(rnd() * 3)];
    const s = 20 + rnd() * 46;
    const hang = rnd() < 0.55;
    let x = 0;
    for (let t = 0; t < 40; t++) {
      x = x0 + 14 + rnd() * (len - 28);
      if (parts.every((q) => q.hang !== hang || Math.abs(q.x - x) > (q.s + s) / 2 + 6)) break;
    }
    parts.push({ kind, s: Math.round(s * 10) / 10, x: Math.round(x * 10) / 10, hang, drop: Math.round(26 + rnd() * 44), color: colors[i % colors.length] });
  }
  // Solid weights (mass ∝ area); the beam counts too.
  let m = len * beam.h * 0.6, mx = m * (x0 + len / 2);
  for (const p of parts) {
    const area = p.kind === "orb" ? Math.PI * (p.s / 2) ** 2 : p.kind === "block" ? p.s * p.s : (p.s * p.s * Math.sqrt(3)) / 4;
    m += area;
    mx += area * p.x;
  }
  const left = Math.min(x0, ...parts.map((p) => p.x - p.s / 2));
  const right = Math.max(x0 + len, ...parts.map((p) => p.x + p.s / 2));
  return { sculpture: { beam, parts, left, right }, com: mx / m, width: right - left };
}

export const balanceServer: GameServer<number, BalanceView, { id: string }> = {
  slug: "balance",
  itemsPerDay: 1,
  seed: seed as { id: string }[],
  titleOf: () => "Daily sculpture (generated from the date)",
  fields: [],

  parseGuesses(raw) {
    if (!Array.isArray(raw) || raw.length > TRIES) return null;
    if (!raw.every((g) => typeof g === "number" && Number.isFinite(g) && g >= 0 && g <= W)) return null;
    return raw.map((g) => Math.round((g as number) * 10) / 10);
  },

  evaluate(_items, guesses, _pool, date) {
    const { sculpture, com, width } = sculptureFor(date);
    const tries: BalanceView["tries"] = [];
    for (const x of guesses) {
      const off = com - x;
      const pct = Math.round(((Math.abs(off) / width) * 100) * 10) / 10;
      tries.push({ x, pct, tone: toneOf(pct), side: off > 0 ? "right" : "left" });
      if (pct <= 1.5) break;
    }
    const best = tries.length ? Math.min(...tries.map((t) => t.pct)) : null;
    const finished = tries.length >= TRIES || (best !== null && best <= 1.5);
    const view: BalanceView = { sculpture, maxTries: TRIES, tries, answer: finished ? Math.round(com * 10) / 10 : null };
    if (!finished || best === null) return { view, result: null };
    const b = CUTS.findIndex((c) => best <= c);
    const sq = { good: "🟩", close: "🟨", bad: "🟥" };
    return {
      view,
      result: { won: best <= 5, bucket: BUCKETS[b], score: SCORES[b], summary: `${best.toFixed(1)}% off ${tries.map((t) => sq[t.tone]).join("")}` },
    };
  },
};

import "server-only";
import type { GameServer } from "../types";
import type { Cell, Startup, UnicornView } from "./types";
import seed from "@data/startups.json";

const MAX = 6;
const norm = (s: string) => s.trim().toLowerCase();
const region = (hq: string) => norm(hq.split(",").pop() ?? "");

function yearCell(guess: number, answer: number): Cell {
  return {
    value: String(guess),
    match: guess === answer ? "exact" : Math.abs(guess - answer) <= 3 ? "close" : "none",
    dir: guess === answer ? null : answer > guess ? "up" : "down",
  };
}

function compare(g: Startup, a: Startup): UnicornView["rows"][number]["cells"] {
  return {
    sector: { value: g.sector, match: norm(g.sector) === norm(a.sector) ? "exact" : "none" },
    hq: { value: g.hq, match: norm(g.hq) === norm(a.hq) ? "exact" : region(g.hq) === region(a.hq) ? "close" : "none" },
    founded: yearCell(g.foundedYear, a.foundedYear),
    roundYear: yearCell(g.lastRoundYear, a.lastRoundYear),
    lead: { value: g.leadInvestor, match: norm(g.leadInvestor) === norm(a.leadInvestor) ? "exact" : "none" },
  };
}

function clues(s: Startup) {
  return [
    { label: "Sector", value: s.sector },
    { label: "HQ", value: s.hq },
    { label: "Founded", value: String(s.foundedYear) },
    { label: "Last round", value: `${s.lastRound} · ${s.lastRoundYear}` },
    { label: "Lead investor", value: s.leadInvestor },
    { label: "One-liner", value: s.oneLiner },
  ];
}

export const unicornServer: GameServer<string, UnicornView, Startup> = {
  slug: "unicorn",
  itemsPerDay: 1,
  usesPool: true,
  seed: seed as Startup[],
  titleOf: (s) => `${s.name} — ${s.sector}, ${s.hq}`,
  fields: [
    { name: "name", label: "Name", type: "text", required: true },
    { name: "aliases", label: "Aliases", type: "list", help: "Other names players might type, one per line (lowercase)." },
    { name: "hq", label: "HQ", type: "text", required: true, help: '"City, ST" for US, "City, Country" otherwise' },
    { name: "foundedYear", label: "Founded (year)", type: "number", required: true },
    { name: "sector", label: "Sector", type: "text", required: true, help: "Keep to a small set: Fintech, AI, Developer Tools, Productivity, Consumer, Social, E-commerce, Space & Defense, Logistics, HR Tech, Gaming, Health, Mobility, Crypto" },
    { name: "lastRound", label: "Last round", type: "text", required: true, help: 'e.g. "Series F ($1.6B)"' },
    { name: "lastRoundYear", label: "Last round year", type: "number", required: true },
    { name: "leadInvestor", label: "Lead investor", type: "text", required: true },
    { name: "oneLiner", label: "One-liner", type: "textarea", required: true, help: "Must NOT contain the company name." },
    { name: "logoUrl", label: "Logo URL", type: "url" },
  ],

  parseGuesses(raw, _items, pool) {
    if (!Array.isArray(raw) || raw.length > MAX) return null;
    const ids = new Set(pool.map((p) => p.id));
    if (!raw.every((g) => typeof g === "string" && ids.has(g))) return null;
    if (new Set(raw).size !== raw.length) return null;
    return raw as string[];
  },

  evaluate([answer], guesses, pool) {
    const byId = new Map(pool.map((p) => [p.id, p]));
    byId.set(answer.id, answer);
    const rows: UnicornView["rows"] = [];
    for (const id of guesses) {
      const g = byId.get(id);
      if (!g) continue;
      const correct = g.id === answer.id;
      rows.push({ id, name: g.name, correct, cells: compare(g, answer) });
      if (correct) break;
    }
    const won = rows.some((r) => r.correct);
    const finished = won || rows.length >= MAX;
    const all = clues(answer);
    const shown = finished ? all.length : Math.min(all.length, 1 + rows.length);
    const view: UnicornView = {
      maxGuesses: MAX,
      options: pool.map((p) => ({ id: p.id, name: p.name, aliases: p.aliases ?? [] })).sort((a, b) => a.name.localeCompare(b.name)),
      clues: all.slice(0, shown),
      totalClues: all.length,
      rows,
      answer: finished ? { name: answer.name, oneLiner: answer.oneLiner, logoUrl: answer.logoUrl } : null,
    };
    if (!finished) return { view, result: null };
    const squares = rows.map((r) => (r.correct ? "🟩" : Object.values(r.cells).some((c) => c.match !== "none") ? "🟨" : "⬛")).join("");
    const n = rows.length;
    return {
      view,
      result: { won, bucket: won ? String(n) : "X", score: won ? MAX + 1 - n : 0, summary: `🦄 ${won ? n : "X"}/${MAX} ${squares}` },
    };
  },
};

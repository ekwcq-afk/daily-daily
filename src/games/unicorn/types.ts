export interface Startup {
  id: string;
  name: string;
  aliases: string[];
  hq: string;
  foundedYear: number;
  sector: string;
  lastRound: string;
  lastRoundYear: number;
  leadInvestor: string;
  oneLiner: string;
  logoUrl: string;
  [k: string]: unknown;
}

export type Match = "exact" | "close" | "none";
export interface Cell {
  value: string;
  match: Match;
  /** For years: where the answer is relative to this guess. */
  dir?: "up" | "down" | null;
}

export interface UnicornView {
  maxGuesses: number;
  options: { id: string; name: string; aliases: string[] }[];
  clues: { label: string; value: string }[];
  totalClues: number;
  rows: { id: string; name: string; correct: boolean; cells: { sector: Cell; hq: Cell; founded: Cell; roundYear: Cell; lead: Cell } }[];
  answer: { name: string; oneLiner: string; logoUrl: string } | null;
}

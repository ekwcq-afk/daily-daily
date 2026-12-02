import type { ComponentType } from "react";

/** What the server says when today's round is over. */
export interface GameResult {
  won: boolean;
  /** Key in the guess-distribution chart, e.g. "3" or "X". One of `distributionBuckets`. */
  bucket: string;
  /** Text after "<Game name> #<n> " in the share message, e.g. "3/5 🟥🟨🟩". */
  summary: string;
  /** Leaderboard points for the day, 0–5 (higher is better). */
  score: number;
  /** "Spot on" | "You won" | "Close" | "Not today". Absent on results saved before this field. */
  label?: string;
}

/** Response of POST /api/puzzle/<slug>. `V` is the game-specific view. */
export interface PuzzleResponse<V = unknown> {
  date: string; // YYYY-MM-DD (site time zone)
  puzzle: number; // #1 = launch date
  view: V;
  result: GameResult | null;
}

/** Everything the shared shell hands to a game via `useGame()`. */
export interface GameContextValue<G = unknown, V = unknown> {
  puzzle: number;
  date: string;
  /** What the player may see right now (server-computed). */
  view: V;
  guesses: G[];
  result: GameResult | null;
  /** Submit a guess; the server re-evaluates and returns a new view. */
  submit: (guess: G) => Promise<void>;
  busy: boolean;
  error: string | null;
}

/** Client-safe metadata. Never put answers here. */
export interface GameMeta {
  /** URL path (/pricele) and storage key. Don't change after launch. */
  slug: string;
  name: string;
  emoji: string;
  tagline: string;
  /** Tailwind classes for the card / header gradient. */
  gradient: string;
  howToPlay: string[];
  /** Labels for the guess-distribution chart, in display order. */
  distributionBuckets: string[];
  distributionLabel?: string;
  /** Singular noun for the admin page, e.g. "Listing". */
  contentLabel: string;
  /** Home page section. */
  group?: "skill" | "trivia";
}

export interface GameDefinition extends GameMeta {
  /** Lazy-loaded so the home page doesn't download every game. */
  load: () => Promise<{ default: ComponentType }>;
}

/* ───────── Server side ───────── */

export type FieldType = "text" | "textarea" | "number" | "boolean" | "list" | "url";
export interface ContentField {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  help?: string;
}

/** One content row (listing / quote / startup) as stored in content_items.data. */
export type ContentData = Record<string, unknown> & { id: string };

export interface GameServer<G = unknown, V = unknown, C extends ContentData = ContentData> {
  slug: string;
  /** How many content items one day's puzzle uses (Who Said It = 5). */
  itemsPerDay: number;
  /**
   * Optional picker. `ordered` is unused items first, then least-recently used.
   * Return `count` items. Items you skip stay unused for a later day.
   */
  takeDaily?: (ordered: C[], count: number) => C[];
  /** Seed data (from /data/*.json). Used for local dev & the admin "Import seed" button. */
  seed: C[];
  /** Field definitions that drive the admin form. */
  fields: ContentField[];
  /** Column shown in the admin list. */
  titleOf: (c: C) => string;
  /** Optional: rows that fail this are imported switched off (e.g. a listing with no photo yet). */
  isPlayable?: (c: C) => boolean;
  /** Set true if parseGuesses/evaluate need every active item (e.g. Unicorn's autocomplete). */
  usesPool?: boolean;
  /** Validate the untrusted guesses array from the client. Return null if invalid. */
  parseGuesses: (raw: unknown, items: C[], pool: C[]) => G[] | null;
  /** Compute what the player can see given their guesses, plus the result when finished. `date` is the puzzle date (YYYY-MM-DD). */
  evaluate: (items: C[], guesses: G[], pool: C[], date: string) => { view: V; result: GameResult | null };
}

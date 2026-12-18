"use client";
import { siteConfig } from "@config";
import { games } from "@/games/registry";
import { readJSON, writeJSON } from "./storage";
import { formatShare } from "./share";
import type { GameResult } from "@/games/types";

/** Local (guest) stats — mirrors what the server computes for accounts. */
export interface GameStats {
  played: number;
  wins: number;
  currentStreak: number;
  maxStreak: number;
  lastPlayedPuzzle: number;
  lastWonPuzzle: number;
  /** bucket label → count */
  distribution: Record<string, number>;
}

/** Saved progress for one game on one day. */
export interface DayRecord {
  date: string;
  puzzle: number;
  guesses: unknown[];
  result: GameResult | null;
}

/** Finished games waiting to be sent to the server (or already sent). */
export interface LogEntry {
  game: string;
  date: string;
  guesses: unknown[];
  synced: boolean;
}

export const emptyStats = (): GameStats => ({
  played: 0,
  wins: 0,
  currentStreak: 0,
  maxStreak: 0,
  lastPlayedPuzzle: 0,
  lastWonPuzzle: 0,
  distribution: {},
});

export const getStats = (slug: string) => readJSON<GameStats>(`${slug}:stats`, emptyStats());

/** Current streak (days played in a row, win or lose), accounting for missed days. */
export const liveStreak = (s: GameStats, todayPuzzle: number) => (s.lastPlayedPuzzle >= todayPuzzle - 1 ? s.currentStreak : 0);

export const getDay = (slug: string) => readJSON<DayRecord | null>(`${slug}:day`, null);
export const saveDay = (slug: string, rec: DayRecord) => writeJSON(`${slug}:day`, rec);
/** Today's record, if the saved one is for `puzzle`. */
export function getDayFor(slug: string, puzzle: number) {
  const d = getDay(slug);
  return d && d.puzzle === puzzle ? d : null;
}

export const getLog = () => readJSON<LogEntry[]>("log", []);
export const setLog = (log: LogEntry[]) => writeJSON("log", log.slice(-400));

/** Record a finished game locally. Idempotent per puzzle. `synced` marks a result we just read back from the account, so it is not posted again. */
export function recordResult(slug: string, rec: DayRecord, opts?: { synced?: boolean }) {
  const result = rec.result!;
  const s = getStats(slug);
  if (s.lastPlayedPuzzle === rec.puzzle) return;
  // Streaks reward showing up: a hard day you finish still counts.
  s.currentStreak = s.lastPlayedPuzzle === rec.puzzle - 1 ? s.currentStreak + 1 : 1;
  s.maxStreak = Math.max(s.maxStreak, s.currentStreak);
  s.played += 1;
  s.lastPlayedPuzzle = rec.puzzle;
  s.distribution[result.bucket] = (s.distribution[result.bucket] ?? 0) + 1;
  if (result.won) {
    s.wins += 1;
    s.lastWonPuzzle = rec.puzzle;
  }
  writeJSON(`${slug}:stats`, s);

  const history = getHistory();
  history[rec.puzzle] = [...new Set([...(history[rec.puzzle] ?? []), slug])];
  writeJSON("history", history);

  const log = getLog();
  const i = log.findIndex((l) => l.game === slug && l.date === rec.date);
  const synced = opts?.synced ?? false;
  if (i === -1) {
    log.push({ game: slug, date: rec.date, guesses: rec.guesses, synced });
    setLog(log);
  } else if (synced && !log[i].synced) {
    log[i] = { ...log[i], synced: true };
    setLog(log);
  }
}

/** puzzle number → slugs completed that day */
export const getHistory = () => readJSON<Record<number, string[]>>("history", {});

/**
 * Compact share text for every game finished today, in the same shape as a
 * single game's share line. Null when nothing is finished yet.
 * Each game scores 0–5; the header total is the sum of those points.
 */
export function todayShareText(puzzle: number): string | null {
  const lines: string[] = [];
  let points = 0;
  let played = 0;
  for (const g of games) {
    const result = getDayFor(g.slug, puzzle)?.result;
    if (!result) continue;
    played += 1;
    points += result.score;
    lines.push(`${g.name} #${puzzle} ${result.summary}`);
  }
  if (!played) return null;
  return formatShare([`${siteConfig.name} #${puzzle} · ${played}/${games.length} · ${points} pts`, ...lines], siteConfig.url);
}

/**
 * Combined streak = consecutive days on which EVERY game was finished.
 * If today isn't complete yet, the streak is still alive from yesterday.
 */
export function combinedStreak(allSlugs: string[], todayPuzzle: number) {
  const history = getHistory();
  const complete = (p: number) => allSlugs.every((s) => history[p]?.includes(s));
  let current = 0;
  let p = complete(todayPuzzle) ? todayPuzzle : todayPuzzle - 1;
  while (p >= 1 && complete(p)) (current++, p--);
  let max = 0;
  let run = 0;
  let prev = -1;
  for (const d of Object.keys(history).map(Number).sort((a, b) => a - b)) {
    run = complete(d) ? (prev === d - 1 && run > 0 ? run + 1 : 1) : 0;
    max = Math.max(max, run);
    prev = d;
  }
  return { current, max: Math.max(max, current) };
}

/* ───────── Archive (past days) ───────── */

/**
 * Archive plays live only on this device, separate from daily stats, so they
 * never change streaks, stats or leaderboards. Keyed by game, then date.
 */
const ARCHIVE_KEY = "archive";
type ArchiveStore = Record<string, Record<string, { guesses: unknown[]; result: GameResult | null }>>;

export const getArchive = () => readJSON<ArchiveStore>(ARCHIVE_KEY, {});

export function getArchiveDay(slug: string, date: string) {
  return getArchive()[slug]?.[date] ?? null;
}

export function saveArchiveDay(slug: string, date: string, guesses: unknown[], result: GameResult | null) {
  const all = getArchive();
  all[slug] = { ...(all[slug] ?? {}), [date]: { guesses, result } };
  writeJSON(ARCHIVE_KEY, all);
}

/** Guesses from the day itself, if this game was finished live on that date (read-only in the archive). */
export const getLivePlay = (slug: string, date: string) => getLog().find((l) => l.game === slug && l.date === date) ?? null;

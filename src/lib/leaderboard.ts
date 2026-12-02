import "server-only";
import { unstable_cache } from "next/cache";
import { getAdminSupabase } from "./supabase/admin";
import { addDays, todayKey } from "./date";

/** Leaderboard chip that sums every game, rather than one game's slug. */
export const ALL_GAMES = "all";

export type Board = "today" | "week" | "streak" | "winpct";
export const BOARDS: { id: Board; label: string }[] = [
  { id: "today", label: "Today" },
  { id: "week", label: "This week" },
  { id: "streak", label: "Streak" },
  { id: "winpct", label: "Win %" },
];
export const MIN_PLAYS_FOR_WINPCT = 5;
const LIMIT = 50;

export interface PublicProfile {
  id: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
}
export interface BoardRow {
  user: PublicProfile;
  primary: string;
  secondary: string;
}

async function profilesById(ids: string[]): Promise<Map<string, PublicProfile>> {
  const db = getAdminSupabase()!;
  if (!ids.length) return new Map();
  const { data } = await db.from("profiles").select("id, username, display_name, avatar_url").in("id", ids);
  return new Map((data ?? []).map((p) => [p.id as string, p as PublicProfile]));
}

/** Days in a row, ending today or yesterday, present in a set of YYYY-MM-DD keys. */
function currentRun(dates: Set<string>, today: string) {
  let d = dates.has(today) ? today : addDays(today, -1);
  let n = 0;
  while (dates.has(d)) {
    n++;
    d = addDays(d, -1);
  }
  return n;
}

function bestRun(dates: Set<string>) {
  const sorted = [...dates].sort();
  let best = 0;
  let run = 0;
  let prev = "";
  for (const date of sorted) {
    run = prev && addDays(prev, 1) === date ? run + 1 : 1;
    best = Math.max(best, run);
    prev = date;
  }
  return best;
}

/** Leaderboard rows. Pass `members` to restrict to a league. `game` may be ALL_GAMES. */
export async function getBoard(game: string, board: Board, members?: string[]): Promise<BoardRow[]> {
  const db = getAdminSupabase();
  if (!db) return [];
  if (members && !members.length) return [];
  const all = game === ALL_GAMES;
  const today = todayKey();

  if (board === "today" || board === "week") {
    const from = board === "today" ? today : addDays(today, -6);
    let q = db
      .from("plays")
      .select("user_id, score, solved, guess_count, created_at, puzzle_date")
      .gte("puzzle_date", from)
      .lte("puzzle_date", today)
      .limit(5000);
    if (!all) q = q.eq("game", game);
    if (members) q = q.in("user_id", members);
    const { data, error } = await q;
    if (error) throw error;
    const agg = new Map<string, { score: number; wins: number; played: number; first: string }>();
    for (const p of data ?? []) {
      const a = agg.get(p.user_id) ?? { score: 0, wins: 0, played: 0, first: p.created_at };
      a.score += Number(p.score) || 0;
      a.wins += p.solved ? 1 : 0;
      a.played += 1;
      if (p.created_at < a.first) a.first = p.created_at;
      agg.set(p.user_id, a);
    }
    // Ties broken by who finished first.
    const sorted = [...agg.entries()].sort((x, y) => y[1].score - x[1].score || (x[1].first < y[1].first ? -1 : 1)).slice(0, LIMIT);
    const profiles = await profilesById(sorted.map(([id]) => id));
    return sorted
      .filter(([id]) => profiles.has(id))
      .map(([id, a]) => ({
        user: profiles.get(id)!,
        primary: `${a.score} pts`,
        secondary: all || board === "week" ? `${a.wins}/${a.played} solved` : a.wins ? "Solved" : "Missed",
      }));
  }

  if (all && board === "streak") {
    let q = db.from("plays").select("user_id, puzzle_date").limit(20000);
    if (members) q = q.in("user_id", members);
    const { data, error } = await q;
    if (error) throw error;
    const byUser = new Map<string, Set<string>>();
    for (const p of data ?? []) {
      const dates = byUser.get(p.user_id) ?? new Set<string>();
      dates.add(p.puzzle_date as string);
      byUser.set(p.user_id, dates);
    }
    const ranked = [...byUser.entries()]
      .map(([id, dates]) => ({ id, current: currentRun(dates, today), best: bestRun(dates) }))
      .filter((r) => r.current > 0)
      .sort((a, b) => b.current - a.current || b.best - a.best)
      .slice(0, LIMIT);
    const profiles = await profilesById(ranked.map((r) => r.id));
    return ranked
      .filter((r) => profiles.has(r.id))
      .map((r) => ({
        user: profiles.get(r.id)!,
        primary: `🔥 ${r.current}`,
        secondary: `best ${Math.max(r.best, r.current)}`,
      }));
  }

  if (all && board === "winpct") {
    let q = db.from("user_game_stats").select("user_id, played, wins").limit(10000);
    if (members) q = q.in("user_id", members);
    const { data, error } = await q;
    if (error) throw error;
    const agg = new Map<string, { played: number; wins: number }>();
    for (const r of data ?? []) {
      const a = agg.get(r.user_id) ?? { played: 0, wins: 0 };
      a.played += Number(r.played) || 0;
      a.wins += Number(r.wins) || 0;
      agg.set(r.user_id, a);
    }
    const ranked = [...agg.entries()]
      .filter(([, a]) => a.played >= MIN_PLAYS_FOR_WINPCT)
      .sort((x, y) => y[1].wins / y[1].played - x[1].wins / x[1].played || y[1].played - x[1].played)
      .slice(0, LIMIT);
    const profiles = await profilesById(ranked.map(([id]) => id));
    return ranked
      .filter(([id]) => profiles.has(id))
      .map(([id, a]) => ({
        user: profiles.get(id)!,
        primary: `${Math.round((a.wins / a.played) * 100)}%`,
        secondary: `${a.wins}/${a.played} won`,
      }));
  }

  let q = db.from("user_game_stats").select("user_id, played, wins, win_pct, current_streak, max_streak").eq("game", game);
  if (members) q = q.in("user_id", members);
  if (board === "streak") q = q.gt("current_streak", 0).order("current_streak", { ascending: false }).order("max_streak", { ascending: false });
  else q = q.gte("played", MIN_PLAYS_FOR_WINPCT).order("win_pct", { ascending: false }).order("played", { ascending: false });
  const { data, error } = await q.limit(LIMIT);
  if (error) throw error;
  const profiles = await profilesById((data ?? []).map((r) => r.user_id));
  return (data ?? [])
    .filter((r) => profiles.has(r.user_id))
    .map((r) => ({
      user: profiles.get(r.user_id)!,
      primary: board === "streak" ? `🔥 ${r.current_streak}` : `${Number(r.win_pct).toFixed(0)}%`,
      secondary: board === "streak" ? `best ${r.max_streak}` : `${r.wins}/${r.played} won`,
    }));
}

export interface GameStatRow {
  game: string;
  played: number;
  wins: number;
  win_pct: number;
  current_streak: number;
  max_streak: number;
  distribution: Record<string, number>;
}

export interface ProfileStats {
  games: Record<string, GameStatRow>;
  overall: { played: number; wins: number; winPct: number; dailyStreak: number; bestDailyStreak: number };
  recent: { game: string; puzzle_date: string; solved: boolean; score: number; guess_count: number; bucket: string }[];
}

/** Everything the profile page shows. */
export async function getProfileStats(userId: string, slugs: string[]): Promise<ProfileStats> {
  const db = getAdminSupabase()!;
  const [{ data: stats }, { data: plays }] = await Promise.all([
    db.from("user_game_stats").select("*").eq("user_id", userId),
    db.from("plays").select("game, puzzle_date, solved, score, guess_count, bucket").eq("user_id", userId).order("puzzle_date", { ascending: false }).limit(2000),
  ]);
  const games: Record<string, GameStatRow> = {};
  for (const s of stats ?? []) games[s.game] = { ...s, win_pct: Number(s.win_pct), distribution: {} };
  for (const p of plays ?? []) {
    const g = games[p.game];
    if (!g) continue;
    g.distribution[p.bucket] = (g.distribution[p.bucket] ?? 0) + 1;
  }

  // Daily streak: days on which every game was finished.
  const byDate = new Map<string, Set<string>>();
  for (const p of plays ?? []) byDate.set(p.puzzle_date, (byDate.get(p.puzzle_date) ?? new Set()).add(p.game));
  const full = (d: string) => slugs.every((s) => byDate.get(d)?.has(s));
  const today = todayKey();
  let d = full(today) ? today : addDays(today, -1);
  let dailyStreak = 0;
  while (full(d)) (dailyStreak++, (d = addDays(d, -1)));
  let best = 0;
  let run = 0;
  let prev = "";
  for (const date of [...byDate.keys()].sort()) {
    run = full(date) ? (prev && addDays(prev, 1) === date && run ? run + 1 : 1) : 0;
    best = Math.max(best, run);
    prev = date;
  }
  const played = plays?.length ?? 0;
  const wins = plays?.filter((p) => p.solved).length ?? 0;
  return {
    games,
    overall: { played, wins, winPct: played ? Math.round((wins / played) * 100) : 0, dailyStreak, bestDailyStreak: Math.max(best, dailyStreak) },
    recent: (plays ?? []).slice(0, 15),
  };
}

/**
 * Cached leaderboard. Saving a play clears that game's boards (boardTag), so new
 * scores show up straight away; the 60 s limit is only a safety net.
 */
export const boardTag = (game: string) => `board:${game}`;
export const getBoardCached = (game: string, board: Board) =>
  unstable_cache(() => getBoard(game, board), ["board", game, board, todayKey()], { revalidate: 60, tags: [boardTag(game)] })();

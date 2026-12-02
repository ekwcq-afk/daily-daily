import { revalidateTag } from "next/cache";
import { boardTag } from "@/lib/leaderboard";
import { NextResponse } from "next/server";
import { siteConfig } from "@config";
import { getUser } from "@/lib/supabase/server";
import { getAdminSupabase } from "@/lib/supabase/admin";
import { getContentPool, getDailyItems, getGameServer } from "@/lib/puzzles";
import { isDateKey, todayKey } from "@/lib/date";

export const dynamic = "force-dynamic";

type Status = "saved" | "duplicate" | "invalid";
interface Entry {
  game: string;
  date: string;
  guesses: unknown;
}

/**
 * POST { entries: [{ game, date, guesses }] } — submit finished games.
 * Used after every finished game AND to merge a guest's local history on sign-up.
 * The score is never taken from the client: we re-run the game's evaluate()
 * on the pinned puzzle for that date. One row per user/game/day is enforced by
 * a UNIQUE constraint, so repeats come back as "duplicate".
 */
export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  const db = getAdminSupabase();
  if (!db) return NextResponse.json({ error: "Server not configured" }, { status: 503 });

  const body = (await req.json().catch(() => null)) as { entries?: Entry[] } | null;
  const entries = Array.isArray(body?.entries) ? body!.entries.slice(0, 200) : [];
  const today = todayKey();
  const results: { game: string; date: string; status: Status; reason?: string }[] = [];

  for (const e of entries) {
    const r = (status: Status, reason?: string) => results.push({ game: String(e?.game), date: String(e?.date), status, reason });
    const game = getGameServer(String(e?.game));
    if (!game || !isDateKey(e.date) || e.date > today || e.date < siteConfig.launchDate) {
      r("invalid", "bad game or date");
      continue;
    }
    // Only today's puzzle may be pinned on demand; past days must already exist.
    const items = await getDailyItems(game.slug, e.date, { assign: e.date === today });
    if (!items?.length) {
      r("invalid", "no puzzle on record for that date");
      continue;
    }
    const pool = await getContentPool(game.slug);
    const guesses = game.parseGuesses(e.guesses, items, pool);
    const evaluated = guesses && game.evaluate(items, guesses, pool, e.date);
    if (!guesses || !evaluated || !evaluated.result) {
      r("invalid", "game not finished");
      continue;
    }
    const { error } = await db.from("plays").insert({
      user_id: user.id,
      game: game.slug,
      puzzle_date: e.date,
      guesses,
      solved: evaluated.result.won,
      score: evaluated.result.score,
      guess_count: guesses.length,
      bucket: evaluated.result.bucket,
    });
    if (!error) {
      r("saved");
      revalidateTag(boardTag(game.slug));
    }
    else if (error.code === "23505") r("duplicate");
    else {
      console.error("plays insert", error);
      return NextResponse.json({ error: "Database error", results }, { status: 500 });
    }
  }
  return NextResponse.json({ results });
}

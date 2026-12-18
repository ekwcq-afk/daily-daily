import { NextResponse } from "next/server";
import { getArchiveItems, getContentPool, getDailyItems, getGameServer } from "@/lib/puzzles";
import { isDateKey, puzzleNumberForDate, todayKey } from "@/lib/date";
import { siteConfig } from "@config";
import type { PuzzleResponse } from "@/games/types";

export const dynamic = "force-dynamic";

const noStore = { "Cache-Control": "no-store" };

/**
 * POST { date?, guesses? } → today's view of the puzzle given those guesses.
 * Stateless: the client keeps its guesses and re-sends them; answers only
 * appear in the response once the round is over.
 * If `date` isn't today (e.g. the tab was open past midnight), guesses are
 * ignored and the fresh puzzle is returned.
 *
 * Archive: { archive: true, date } replays a PAST day (launch ≤ date < today).
 * The client keeps archive plays on the device and never posts them to
 * /api/plays, so they never touch streaks or leaderboards.
 */
export async function POST(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const game = getGameServer(slug);
  if (!game) return NextResponse.json({ error: "Unknown game" }, { status: 404 });

  const body = (await req.json().catch(() => ({}))) as { date?: string; guesses?: unknown; archive?: boolean };
  const today = todayKey();
  const archive = body?.archive === true;
  if (archive && !(isDateKey(body.date) && body.date >= siteConfig.launchDate && body.date < today)) {
    return NextResponse.json({ error: "That day isn't in the archive" }, { status: 400, headers: noStore });
  }
  const date = archive ? body.date! : today;
  const raw = body?.date === date && Array.isArray(body.guesses) ? body.guesses : [];

  try {
    const items = archive ? await getArchiveItems(slug, date) : await getDailyItems(slug, today);
    if (!items?.length) {
      return NextResponse.json({ error: archive ? "This game didn't have a puzzle that day" : "No puzzle available today" }, { status: archive ? 404 : 503, headers: noStore });
    }
    const pool = await getContentPool(slug);
    const guesses = game.parseGuesses(raw, items, pool);
    if (!guesses) return NextResponse.json({ error: "Invalid guesses" }, { status: 400, headers: noStore });
    const { view, result } = game.evaluate(items, guesses, pool, date);
    const res: PuzzleResponse = { date, puzzle: puzzleNumberForDate(date), view, result };
    return NextResponse.json(res, { headers: noStore });
  } catch (e) {
    console.error("puzzle error", e);
    return NextResponse.json({ error: "Couldn't load the puzzle" }, { status: 500, headers: noStore });
  }
}

export const GET = (req: Request, ctx: { params: Promise<{ slug: string }> }) =>
  POST(new Request(req.url, { method: "POST", body: "{}" }), ctx);

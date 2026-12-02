import { NextResponse } from "next/server";
import { getContentPool, getDailyItems, getGameServer } from "@/lib/puzzles";
import { puzzleNumberForDate, todayKey } from "@/lib/date";
import type { PuzzleResponse } from "@/games/types";

export const dynamic = "force-dynamic";

const noStore = { "Cache-Control": "no-store" };

/**
 * POST { date?, guesses? } → today's view of the puzzle given those guesses.
 * Stateless: the client keeps its guesses and re-sends them; answers only
 * appear in the response once the round is over.
 * If `date` isn't today (e.g. the tab was open past midnight), guesses are
 * ignored and the fresh puzzle is returned.
 */
export async function POST(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const game = getGameServer(slug);
  if (!game) return NextResponse.json({ error: "Unknown game" }, { status: 404 });

  const body = (await req.json().catch(() => ({}))) as { date?: string; guesses?: unknown };
  const today = todayKey();
  const raw = body?.date === today && Array.isArray(body.guesses) ? body.guesses : [];

  try {
    const items = await getDailyItems(slug, today);
    if (!items?.length) return NextResponse.json({ error: "No puzzle available today" }, { status: 503, headers: noStore });
    const pool = await getContentPool(slug);
    const guesses = game.parseGuesses(raw, items, pool);
    if (!guesses) return NextResponse.json({ error: "Invalid guesses" }, { status: 400, headers: noStore });
    const { view, result } = game.evaluate(items, guesses, pool, today);
    const res: PuzzleResponse = { date: today, puzzle: puzzleNumberForDate(today), view, result };
    return NextResponse.json(res, { headers: noStore });
  } catch (e) {
    console.error("puzzle error", e);
    return NextResponse.json({ error: "Couldn't load the puzzle" }, { status: 500, headers: noStore });
  }
}

export const GET = (req: Request, ctx: { params: Promise<{ slug: string }> }) =>
  POST(new Request(req.url, { method: "POST", body: "{}" }), ctx);

import type { Metadata } from "next";
import Link from "next/link";
import { Page, SetupNotice } from "@/components/Page";
import { BoardView, parseBoardParams } from "@/components/BoardView";
import { getBoard } from "@/lib/leaderboard";
import { getUser } from "@/lib/supabase/server";
import { getAdminSupabase } from "@/lib/supabase/admin";
import { siteConfig } from "@config";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Leaderboards",
  description: `Today's scores and all-time boards for each ${siteConfig.name} game. Every finished game is worth 0 to 5 points, and a win is 3 or higher.`,
  path: "/leaderboard",
});
export const dynamic = "force-dynamic";

export default async function LeaderboardPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  if (!getAdminSupabase()) return <Page><SetupNotice /></Page>;
  const { game, board } = parseBoardParams(await searchParams);
  let rows: Awaited<ReturnType<typeof getBoard>> = [];
  let failure: string | null = null;
  try {
    rows = await getBoard(game, board);
  } catch (e) {
    // Show the database's own message (e.g. a bad key) instead of a blank error page.
    const err = e as { message?: string; code?: string; hint?: string };
    failure = [err.code, err.message, err.hint].filter(Boolean).join(" · ") || String(e);
    console.error("leaderboard", e);
  }
  const user = await getUser().catch(() => null);
  return (
    <Page>
      <div className="mb-5">
        <h1 className="font-display text-3xl font-semibold tracking-tight">Leaderboards</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Each finished game scores 0 to 5 points. A win is 3 or higher. These boards are today and all-time, one game at a time. Sign in if you want a result to count here. A guest game stays on that device.
        </p>
      </div>
      {failure ? (
        <div className="chunky p-6 text-center text-sm">
          <p className="font-medium">The leaderboard couldn&apos;t load.</p>
          <p className="mt-2 break-words font-mono text-xs text-muted">{failure}</p>
        </div>
      ) : (
        BoardView({ game, board, rows, basePath: "/leaderboard", meId: user?.id })
      )}
      {!user && (
        <p className="mt-5 text-center text-sm">
          <Link href="/login?next=/leaderboard" className="font-medium underline underline-offset-4">Sign in</Link> to get on the board.
        </p>
      )}
    </Page>
  );
}

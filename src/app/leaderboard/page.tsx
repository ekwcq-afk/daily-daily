import type { Metadata } from "next";
import Link from "next/link";
import { Page, SetupNotice } from "@/components/Page";
import { BoardView, parseBoardParams } from "@/components/BoardView";
import { getBoard } from "@/lib/leaderboard";
import { getUser } from "@/lib/supabase/server";
import { getAdminSupabase } from "@/lib/supabase/admin";

export const metadata: Metadata = { title: "Leaderboards" };
export const dynamic = "force-dynamic";

export default async function LeaderboardPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  if (!getAdminSupabase()) return <Page><SetupNotice /></Page>;
  const { game, board } = parseBoardParams(await searchParams);
  const [rows, user] = await Promise.all([getBoard(game, board), getUser()]);
  return (
    <Page>
      <div className="mb-5 flex items-end justify-between gap-3">
        <h1 className="font-display text-4xl font-extrabold">🏆 Leaderboards</h1>
        <Link href="/leagues" className="text-sm font-bold underline">Friend leagues →</Link>
      </div>
      <BoardView game={game} board={board} rows={rows} basePath="/leaderboard" meId={user?.id} />
      {!user && (
        <p className="mt-5 text-center text-sm">
          <Link href="/login?next=/leaderboard" className="font-bold underline">Sign in</Link> to get on the board.
        </p>
      )}
    </Page>
  );
}

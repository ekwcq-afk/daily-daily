import type { Metadata } from "next";
import Link from "next/link";
import { Page, SetupNotice } from "@/components/Page";
import { BoardView, parseBoardParams } from "@/components/BoardView";
import { getBoard } from "@/lib/leaderboard";
import { getUser } from "@/lib/supabase/server";
import { getAdminSupabase } from "@/lib/supabase/admin";

export const metadata: Metadata = { alternates: { canonical: "/leaderboard" }, title: "Leaderboards" };
export const dynamic = "force-dynamic";

async function LeaderboardPageInner({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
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
      <div className="mb-5 flex items-end justify-between gap-3">
        <h1 className="font-display text-3xl font-semibold tracking-tight">Leaderboards</h1>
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

/** Runs the page body here so a crash shows its real message instead of a hidden production error. */
export default async function LeaderboardPage(props: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  try {
    return await LeaderboardPageInner(props);
  } catch (e) {
    if (e && typeof e === "object" && "digest" in e && String((e as { digest: unknown }).digest).startsWith("NEXT_")) throw e; // redirects / notFound
    const err = e as Error;
    console.error("LeaderboardPage", e);
    return (
      <main className="mx-auto max-w-md px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-semibold">This page hit an error</h1>
        <p className="mt-4 break-words font-mono text-xs text-muted">{err?.name}: {err?.message}</p>
        <pre className="mt-3 whitespace-pre-wrap break-words text-left font-mono text-[10px] text-muted">{(err?.stack ?? "").split("\n").slice(1, 6).join("\n")}</pre>
      </main>
    );
  }
}

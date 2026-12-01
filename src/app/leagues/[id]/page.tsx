import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { siteConfig } from "@config";
import { Page } from "@/components/Page";
import { BoardView, parseBoardParams } from "@/components/BoardView";
import { ShareButton } from "@/components/ShareButton";
import { getServerSupabase } from "@/lib/supabase/server";
import { getBoard } from "@/lib/leaderboard";
import { deleteLeague, leaveLeague } from "../actions";

export const metadata: Metadata = { title: "League", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function LeaguePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { id } = await params;
  const sb = await getServerSupabase();
  if (!sb) notFound();
  const { data: auth } = await sb.auth.getUser();
  if (!auth.user) redirect(`/login?next=/leagues/${id}`);
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();

  // RLS: non-members get nothing back.
  const { data: league } = await sb.from("leagues").select("id, name, owner_id, invite_code").eq("id", id).maybeSingle();
  if (!league) notFound();
  const { data: members } = await sb.from("league_members").select("user_id").eq("league_id", id);
  const memberIds = (members ?? []).map((m) => m.user_id as string);

  const { game, board } = parseBoardParams(await searchParams);
  const rows = await getBoard(game, board, memberIds);
  const invite = `${siteConfig.url}/join/${league.invite_code}`;
  const isOwner = league.owner_id === auth.user.id;

  return (
    <Page>
      <h1 className="font-display text-4xl font-extrabold">{league.name}</h1>
      <p className="mb-5 text-muted">{memberIds.length} member{memberIds.length === 1 ? "" : "s"}</p>

      <div className="chunky mb-6 space-y-3 bg-close p-5 text-onbright">
        <div className="font-display text-lg font-extrabold">Invite friends</div>
        <code className="block break-all rounded-lg border-2 border-ink bg-white/70 px-3 py-2 text-sm">{invite}</code>
        <ShareButton text={`Join my ${siteConfig.name} league "${league.name}": ${invite}`} />
      </div>

      <BoardView game={game} board={board} rows={rows} basePath={`/leagues/${id}`} meId={auth.user.id} />

      <div className="mt-8 flex gap-3">
        <form action={leaveLeague}>
          <input type="hidden" name="id" value={id} />
          <button className="chunky-sm press bg-card px-4 py-2 text-sm font-bold">Leave league</button>
        </form>
        {isOwner && (
          <form action={deleteLeague}>
            <input type="hidden" name="id" value={id} />
            <button className="chunky-sm press bg-bad px-4 py-2 text-sm font-bold text-white">Delete league</button>
          </form>
        )}
      </div>
    </Page>
  );
}

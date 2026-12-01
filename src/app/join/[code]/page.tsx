import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Page, SetupNotice } from "@/components/Page";
import { getServerSupabase } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Join league", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function JoinPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const sb = await getServerSupabase();
  if (!sb) return <Page><SetupNotice /></Page>;
  const { data: auth } = await sb.auth.getUser();
  if (!auth.user) redirect(`/login?next=${encodeURIComponent(`/join/${code}`)}`);

  const { data: leagueId, error } = await sb.rpc("join_league", { p_code: code });
  if (!error && leagueId) redirect(`/leagues/${leagueId}`);
  return (
    <Page>
      <div className="chunky p-6 text-center">
        <div className="text-4xl">😕</div>
        <h1 className="mt-2 font-display text-2xl font-extrabold">Couldn&apos;t join</h1>
        <p className="mt-2 text-muted">{error?.message ?? "That invite link isn't valid."}</p>
        <Link href="/leagues" className="mt-4 inline-block font-bold underline">Your leagues →</Link>
      </div>
    </Page>
  );
}

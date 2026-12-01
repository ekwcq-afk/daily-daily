import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Page, SetupNotice } from "@/components/Page";
import { getServerSupabase } from "@/lib/supabase/server";
import { accountsEnabled } from "@/lib/supabase/env";
import { CreateLeague } from "./CreateLeague";

export const metadata: Metadata = { title: "Friend leagues", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function LeaguesPage() {
  if (!accountsEnabled) return <Page><SetupNotice /></Page>;
  const sb = (await getServerSupabase())!;
  const { data: auth } = await sb.auth.getUser();
  if (!auth.user) redirect("/login?next=/leagues");
  // RLS returns only leagues I'm a member of.
  const { data: leagues } = await sb.from("leagues").select("id, name, owner_id, league_members(count)").order("created_at");

  return (
    <Page>
      <h1 className="mb-5 font-display text-4xl font-extrabold">🏟️ Friend leagues</h1>
      <div className="space-y-3">
        {(leagues ?? []).map((l) => (
          <Link key={l.id} href={`/leagues/${l.id}`} className="chunky press flex items-center justify-between p-4">
            <span className="font-display text-xl font-extrabold">{l.name}</span>
            <span className="text-sm font-semibold text-muted">
              {(l.league_members as unknown as { count: number }[])?.[0]?.count ?? 0} members {l.owner_id === auth.user!.id && "· owner"}
            </span>
          </Link>
        ))}
        {!leagues?.length && <p className="text-muted">You&apos;re not in any leagues yet.</p>}
      </div>
      <div className="mt-6">
        <CreateLeague />
      </div>
    </Page>
  );
}

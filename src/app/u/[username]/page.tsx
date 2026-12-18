import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { siteConfig } from "@config";
import { Page, SetupNotice } from "@/components/Page";
import { ProfileView } from "@/components/ProfileView";
import { getAdminSupabase } from "@/lib/supabase/admin";
import { getProfileStats, type PublicProfile } from "@/lib/leaderboard";
import { allSlugs } from "@/games/registry";

export const dynamic = "force-dynamic";

async function load(username: string) {
  const db = getAdminSupabase();
  if (!db) return null;
  const { data } = await db.from("profiles").select("id, username, display_name, avatar_url").eq("username", username.toLowerCase()).maybeSingle<PublicProfile>();
  return data;
}

export async function generateMetadata({ params }: { params: Promise<{ username: string }> }): Promise<Metadata> {
  const p = await load((await params).username);
  return p
    ? { title: `${p.display_name || p.username} (@${p.username})`, description: `${p.username}'s ${siteConfig.name} stats and streaks`, robots: { index: false, follow: false } }
    : { robots: { index: false, follow: false } };
}

export default async function PublicProfilePage({ params }: { params: Promise<{ username: string }> }) {
  if (!getAdminSupabase()) return <Page><SetupNotice /></Page>;
  const profile = await load((await params).username);
  if (!profile) notFound();
  const stats = await getProfileStats(profile.id, allSlugs);
  return (
    <Page>
      <ProfileView profile={profile} stats={stats} />
    </Page>
  );
}

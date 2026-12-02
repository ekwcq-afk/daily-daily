import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { siteConfig } from "@config";
import { Page, SetupNotice } from "@/components/Page";
import { ProfileView } from "@/components/ProfileView";
import { ShareButton } from "@/components/ShareButton";
import { getServerSupabase, getUser, isAdmin } from "@/lib/supabase/server";
import { getProfileStats, type PublicProfile } from "@/lib/leaderboard";
import { accountsEnabled } from "@/lib/supabase/env";
import { allSlugs } from "@/games/registry";
import { ProfileForm } from "./ProfileForm";

export const metadata: Metadata = { title: "Your profile", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  if (!accountsEnabled) return <Page><SetupNotice /></Page>;
  const user = await getUser();
  if (!user) redirect("/login?next=/profile");
  const sb = (await getServerSupabase())!;
  const { data: profile } = await sb.from("profiles").select("id, username, display_name, avatar_url").eq("id", user.id).single<PublicProfile>();
  if (!profile) return <Page><p>Profile not found — try signing out and in again.</p></Page>;
  const stats = await getProfileStats(user.id, allSlugs);
  const publicUrl = `${siteConfig.url}/u/${profile.username}`;

  return (
    <Page>
      <ProfileView profile={profile} stats={stats} />
      <div className="mt-4 chunky flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="min-w-0">
          <div className="text-xs text-muted">Your public profile</div>
          <Link href={`/u/${profile.username}`} className="block truncate text-sm font-medium underline-offset-4 hover:underline">{publicUrl.replace(/^https?:\/\//, "")}</Link>
        </div>
        <ShareButton text={`My ${siteConfig.name} stats: ${publicUrl}`} />
      </div>
      <div className="mt-4 space-y-4">
        <ProfileForm username={profile.username} displayName={profile.display_name ?? ""} avatarUrl={profile.avatar_url ?? ""} />
        <div className="flex flex-wrap gap-3">
          <Link href="/leagues" className="chunky-sm press bg-card px-4 py-2 text-sm font-semibold">My leagues</Link>
          {isAdmin(user) && <Link href="/admin" className="chunky-sm press bg-card px-4 py-2 text-sm font-semibold">Admin</Link>}
          <form action="/auth/signout" method="post">
            <button className="chunky-sm press bg-card px-4 py-2 text-sm font-semibold text-muted">Sign out</button>
          </form>
        </div>
      </div>
    </Page>
  );
}

import type { Metadata } from "next";
import { siteConfig } from "@config";
import { games } from "@/games/registry";
import { Page } from "@/components/Page";
import { ArchiveList, type ArchiveDay } from "@/components/ArchiveList";
import { getArchiveAvailability } from "@/lib/puzzles";
import { addDays, puzzleNumberForDate, todayKey } from "@/lib/date";

export const metadata: Metadata = {
  title: "Archive: every past puzzle",
  description: `Missed a day? Play every past ${siteConfig.name} puzzle. Archive games are just for fun and don't change your streaks.`,
  alternates: { canonical: "/archive" },
};
// The list changes once a day (and when a game is first played on a day).
export const revalidate = 600;

export default async function ArchivePage() {
  const today = todayKey();
  const available = await getArchiveAvailability().catch(() => null);
  const days: ArchiveDay[] = [];
  for (let d = addDays(today, -1); d >= siteConfig.launchDate; d = addDays(d, -1)) {
    const slugs = games
      .map((g) => g.slug)
      .filter((s) => {
        const a = available?.[s];
        return !available || a === "all" || (a instanceof Set && a.has(d));
      });
    days.push({ date: d, puzzle: puzzleNumberForDate(d), slugs });
  }
  return (
    <Page>
      <h1 className="font-display text-3xl font-semibold tracking-tight">Archive</h1>
      <p className="mb-5 mt-1 text-sm text-muted">Every past day&apos;s puzzles. Play the ones you missed, or try again for fun. Archive games don&apos;t change your streaks, stats or the leaderboards.</p>
      <ArchiveList days={days} />
    </Page>
  );
}

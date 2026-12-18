import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { siteConfig } from "@config";
import { getGame } from "@/games/registry";
import { GameShell } from "@/components/GameShell";
import { Footer } from "@/components/Footer";
import { addDays, puzzleNumberForDate, todayKey } from "@/lib/date";

export const dynamic = "force-dynamic";

/** "/shade/12" → the date of puzzle #12, or null if that isn't a past day. */
function pastDate(n: string): string | "today" | null {
  if (!/^\d{1,5}$/.test(n)) return null;
  const num = Number(n);
  const today = puzzleNumberForDate(todayKey());
  if (num < 1 || num > today) return null;
  return num === today ? "today" : addDays(siteConfig.launchDate, num - 1);
}

export async function generateMetadata({ params }: { params: Promise<{ game: string; n: string }> }): Promise<Metadata> {
  const { game, n } = await params;
  const g = getGame(game);
  if (!g) return {};
  return {
    title: `${g.name} #${n} (archive)`,
    alternates: { canonical: `/${g.slug}` },
    robots: { index: false },
  };
}

export default async function ArchiveGamePage({ params }: { params: Promise<{ game: string; n: string }> }) {
  const { game, n } = await params;
  const g = getGame(game);
  const date = pastDate(n);
  if (!g || !date) notFound();
  if (date === "today") redirect(`/${g.slug}`);
  return (
    <>
      <GameShell key={date} slug={g.slug} archiveDate={date} />
      <Footer />
    </>
  );
}

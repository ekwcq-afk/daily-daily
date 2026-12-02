import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { siteConfig } from "@config";
import { games, getGame } from "@/games/registry";
import { GameShell } from "@/components/GameShell";
import { GameIcon } from "@/components/GameIcon";
import { Footer } from "@/components/Footer";

export const dynamicParams = false;
export const generateStaticParams = () => games.map((g) => ({ game: g.slug }));

const kindOf = (group?: string) => (group === "trivia" ? "daily trivia game" : "daily skill game");

export async function generateMetadata({ params }: { params: Promise<{ game: string }> }): Promise<Metadata> {
  const g = getGame((await params).game);
  if (!g) return {};
  const title = `${g.name}: a free ${kindOf(g.group)}`;
  const description = `${g.tagline} A new puzzle every day, free and about a minute to play. ${g.howToPlay[0]}`;
  return {
    title,
    description,
    alternates: { canonical: `/${g.slug}` },
    openGraph: { title: g.name, description: g.tagline, url: `/${g.slug}` },
    twitter: { card: "summary_large_image", title: g.name, description: g.tagline },
  };
}

export default async function GamePage({ params }: { params: Promise<{ game: string }> }) {
  const { game } = await params;
  const g = getGame(game);
  if (!g) notFound();
  const others = games.filter((x) => x.slug !== g.slug);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "VideoGame",
    name: g.name,
    description: g.tagline,
    url: `${siteConfig.url}/${g.slug}`,
    genre: g.group === "trivia" ? "Trivia" : "Skill",
    gamePlatform: "Web browser",
    applicationCategory: "Game",
    isAccessibleForFree: true,
    publisher: { "@type": "Organization", name: siteConfig.name, url: siteConfig.url },
  };
  return (
    <>
      <GameShell slug={game} />
      {/* Readable description of the game (for players and search engines). */}
      <section className="mx-auto max-w-xl px-4 pb-4">
        <div className="chunky space-y-3 p-5 text-sm leading-relaxed">
          <h2 className="font-display text-lg font-semibold">About {g.name}</h2>
          <p className="text-muted">
            {g.name} is a free {kindOf(g.group)} from {siteConfig.name}. {g.tagline} There&apos;s a new puzzle every day at midnight Pacific time, it takes
            about a minute, and everyone gets the same one, so you can compare results with friends.
          </p>
          <h3 className="pt-1 font-semibold">How to play</h3>
          <ul className="list-disc space-y-1 pl-5 text-muted">
            {g.howToPlay.map((t, i) => <li key={i}>{t}</li>)}
          </ul>
          <h3 className="pt-1 font-semibold">More daily games</h3>
          <div className="flex flex-wrap gap-2">
            {others.map((o) => (
              <Link key={o.slug} href={`/${o.slug}`} className="flex items-center gap-2 rounded-full border border-line px-2.5 py-1 text-xs font-medium hover:border-ink/30">
                <GameIcon game={o} size={18} /> {o.name}
              </Link>
            ))}
          </div>
        </div>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Footer />
    </>
  );
}

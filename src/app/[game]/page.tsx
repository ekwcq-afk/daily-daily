import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { siteConfig } from "@config";
import { games, getGame } from "@/games/registry";
import { guideFor } from "@/content/game-guides";
import { GameShell } from "@/components/GameShell";
import { GameGuide } from "@/components/GameGuide";
import { AdSenseScript } from "@/components/AdSenseScript";
import { Footer } from "@/components/Footer";
import { pageMeta } from "@/lib/seo";

export const dynamicParams = false;
export const generateStaticParams = () => games.map((g) => ({ game: g.slug }));

export async function generateMetadata({ params }: { params: Promise<{ game: string }> }): Promise<Metadata> {
  const g = getGame((await params).game);
  if (!g) return {};
  return pageMeta({ title: g.name, description: guideFor(g.slug).summary, path: `/${g.slug}` });
}

export default async function GamePage({ params }: { params: Promise<{ game: string }> }) {
  const { game } = await params;
  const g = getGame(game);
  if (!g) notFound();
  const guide = guideFor(g.slug);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "VideoGame",
    name: g.name,
    description: guide.summary,
    url: `${siteConfig.url}/${g.slug}`,
    genre: g.group === "trivia" ? "Trivia" : "Skill",
    gamePlatform: "Web browser",
    playMode: "SinglePlayer",
    applicationCategory: "Game",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    publisher: { "@type": "Organization", name: siteConfig.name, url: siteConfig.url },
  };
  return (
    <>
      <AdSenseScript />
      <GameShell slug={game}>
        <GameGuide slug={game} />
      </GameShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Footer />
    </>
  );
}

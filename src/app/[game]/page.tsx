import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { games, getGame } from "@/games/registry";
import { GameShell } from "@/components/GameShell";
import { Footer } from "@/components/Footer";

export const dynamicParams = false;
export const generateStaticParams = () => games.map((g) => ({ game: g.slug }));

export async function generateMetadata({ params }: { params: Promise<{ game: string }> }): Promise<Metadata> {
  const g = getGame((await params).game);
  return g ? { title: g.name, description: g.tagline, openGraph: { title: `${g.emoji} ${g.name}`, description: g.tagline } } : {};
}

export default async function GamePage({ params }: { params: Promise<{ game: string }> }) {
  const { game } = await params;
  if (!getGame(game)) notFound();
  return (
    <>
      <GameShell slug={game} />
      <Footer />
    </>
  );
}

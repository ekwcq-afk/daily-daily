import { getGame, games } from "@/games/registry";
import { ogCard, ogSize } from "@/lib/og";

export const size = ogSize;
export const contentType = "image/png";
export const alt = "Daily game";
export const dynamicParams = false;
export const generateStaticParams = () => games.map((g) => ({ game: g.slug }));

export default async function Image({ params }: { params: Promise<{ game: string }> }) {
  const { game } = await params;
  const g = getGame(game);
  return ogCard({ title: g?.name ?? "Daily game", line: g?.tagline ?? "", slug: game });
}

import type { GameMeta } from "@/games/types";

export function GameIcon({ game, size = 44 }: { game: Pick<GameMeta, "slug" | "name">; size?: number }) {
  return <img className="shrink-0" src={`/brand/${game.slug}.png`} width={size} height={size} alt={`${game.name} icon`} />;
}

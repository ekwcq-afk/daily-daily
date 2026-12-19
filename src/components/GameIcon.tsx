import type { GameMeta } from "@/games/types";

/** Pixel-art tile for a game, matching the Morning Glory homepage cards. */
export function GameIcon({ game, size = 44 }: { game: Pick<GameMeta, "slug" | "name">; size?: number }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/brand/games/${game.slug}.png`}
      alt=""
      width={size}
      height={size}
      className="pixel shrink-0 object-contain"
      style={{ width: size, height: size }}
      aria-hidden
    />
  );
}

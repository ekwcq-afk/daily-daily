import type { GameMeta } from "@/games/types";

/** App-icon style tile for a game: soft gradient square with its emoji. */
export function GameIcon({ game, size = 44 }: { game: Pick<GameMeta, "emoji" | "gradient">; size?: number }) {
  return (
    <span
      className={`relative grid shrink-0 place-items-center overflow-hidden bg-gradient-to-br ${game.gradient} shadow-[inset_0_1px_0_rgb(255_255_255/0.35),0_4px_12px_-4px_rgb(0_0_0/0.25)]`}
      style={{ width: size, height: size, borderRadius: size * 0.28, fontSize: size * 0.5 }}
      aria-hidden
    >
      <span className="absolute inset-0 bg-gradient-to-b from-white/20 to-transparent" />
      <span className="relative">{game.emoji}</span>
    </span>
  );
}

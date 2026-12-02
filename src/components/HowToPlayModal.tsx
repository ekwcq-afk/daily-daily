"use client";
import type { GameMeta } from "@/games/types";
import { Modal } from "./Modal";
import { GameIcon } from "./GameIcon";

export function HowToPlayModal({ game, open, onClose }: { game: GameMeta; open: boolean; onClose: () => void }) {
  return (
    <Modal open={open} onClose={onClose} title="How to play">
      <div className="mb-4 flex items-center gap-3 font-display text-lg font-semibold">
        <GameIcon game={game} size={36} /> {game.name}
      </div>
      <ul className="space-y-3">
        {game.howToPlay.map((t, i) => (
          <li key={i} className="flex gap-3">
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-ink/[0.06] text-xs font-semibold tabular-nums text-muted">{i + 1}</span>
            <span className="leading-relaxed">{t}</span>
          </li>
        ))}
      </ul>
      <p className="mt-5 text-sm text-muted">A new puzzle drops every day at midnight Pacific time.</p>
      <button onClick={onClose} className="press mt-6 w-full rounded-xl bg-ink py-3 font-display text-base font-semibold text-paper">
        Let&apos;s play
      </button>
    </Modal>
  );
}

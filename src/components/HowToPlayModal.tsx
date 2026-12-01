"use client";
import type { GameMeta } from "@/games/types";
import { Modal } from "./Modal";

export function HowToPlayModal({ game, open, onClose }: { game: GameMeta; open: boolean; onClose: () => void }) {
  return (
    <Modal open={open} onClose={onClose} title="How to play">
      <div className={`mb-4 rounded-xl border-2 border-ink bg-gradient-to-r ${game.gradient} p-4 font-display text-xl font-extrabold text-white`}>
        {game.emoji} {game.name}
      </div>
      <ul className="space-y-3">
        {game.howToPlay.map((t, i) => (
          <li key={i} className="flex gap-3">
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-ink text-xs font-extrabold text-paper">{i + 1}</span>
            <span>{t}</span>
          </li>
        ))}
      </ul>
      <p className="mt-5 text-sm text-muted">A new puzzle drops every day at midnight Pacific time.</p>
      <button onClick={onClose} className="chunky press mt-5 w-full bg-ink py-3 font-display text-lg font-extrabold text-paper">
        Let&apos;s play
      </button>
    </Modal>
  );
}

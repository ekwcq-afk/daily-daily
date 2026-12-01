"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { games, allSlugs } from "@/games/registry";
import type { GameMeta, GameResult } from "@/games/types";
import { combinedStreak, emptyStats, getStats, liveStreak, type GameStats } from "@/lib/stats";
import { puzzleNumberFor } from "@/lib/date";
import { Modal } from "./Modal";
import { Countdown } from "./Countdown";
import { ShareButton } from "./ShareButton";
import { useAuth } from "./AuthProvider";

function Stat({ value, label }: { value: string | number; label: string }) {
  return (
    <div className="text-center">
      <div className="font-display text-3xl font-extrabold tabular-nums">{value}</div>
      <div className="text-[11px] font-bold uppercase leading-tight text-muted">{label}</div>
    </div>
  );
}

function Distribution({ game, stats, highlight }: { game: GameMeta; stats: GameStats; highlight?: string }) {
  const max = Math.max(1, ...Object.values(stats.distribution));
  return (
    <div className="space-y-1.5">
      {game.distributionBuckets.map((b) => {
        const n = stats.distribution[b] ?? 0;
        return (
          <div key={b} className="flex items-center gap-2 text-sm font-bold">
            <span className="w-4 text-right">{b}</span>
            <div
              className={`flex h-6 items-center justify-end rounded-md px-2 text-xs ${b === highlight ? "bg-good text-onbright" : "bg-ink/80 text-paper"}`}
              style={{ width: `${Math.max(8, (n / max) * 100)}%` }}
            >
              {n}
            </div>
          </div>
        );
      })}
    </div>
  );
}

interface Props {
  open: boolean;
  onClose: () => void;
  /** Omit for the all-games overview (home page). */
  game?: GameMeta;
  puzzle?: number;
  result?: GameResult | null;
  share?: string;
}

export function StatsModal({ open, onClose, game, puzzle, result, share }: Props) {
  const { user, enabled } = useAuth();
  const [all, setAll] = useState<Record<string, GameStats>>({});
  const today = puzzle ?? puzzleNumberFor();
  useEffect(() => {
    if (open) setAll(Object.fromEntries(allSlugs.map((s) => [s, getStats(s)])));
  }, [open]);

  const s = game ? (all[game.slug] ?? emptyStats()) : null;
  const totals = Object.values(all).reduce((a, x) => ({ played: a.played + x.played, wins: a.wins + x.wins }), { played: 0, wins: 0 });
  const combo = open ? combinedStreak(allSlugs, today) : { current: 0, max: 0 };

  return (
    <Modal open={open} onClose={onClose} title={game ? `${game.emoji} ${game.name} stats` : "Your stats"}>
      {s && game && (
        <>
          <div className="mb-5 grid grid-cols-4 gap-2">
            <Stat value={s.played} label="Played" />
            <Stat value={s.played ? Math.round((s.wins / s.played) * 100) : 0} label="Win %" />
            <Stat value={liveStreak(s, today)} label="Current streak" />
            <Stat value={s.maxStreak} label="Max streak" />
          </div>
          <h3 className="mb-2 text-sm font-extrabold uppercase tracking-wide">{game.distributionLabel ?? "Distribution"}</h3>
          <Distribution game={game} stats={s} highlight={result?.bucket} />
        </>
      )}

      <div className={game ? "mt-6 border-t-2 border-dashed border-ink/20 pt-4" : ""}>
        <h3 className="mb-3 text-sm font-extrabold uppercase tracking-wide">All games</h3>
        <div className="grid grid-cols-4 gap-2">
          <Stat value={totals.played} label="Played" />
          <Stat value={totals.played ? Math.round((totals.wins / totals.played) * 100) : 0} label="Win %" />
          <Stat value={combo.current} label="🔥 Daily streak" />
          <Stat value={combo.max} label="Best" />
        </div>
        <p className="mt-2 text-center text-xs text-muted">Daily streak = days in a row you finished all {games.length} games.</p>
        {!game && (
          <ul className="mt-4 space-y-1 text-sm">
            {games.map((g) => {
              const x = all[g.slug] ?? emptyStats();
              return (
                <li key={g.slug} className="flex justify-between font-semibold">
                  <span>{g.emoji} {g.name}</span>
                  <span className="text-muted">
                    {x.played} played · {x.played ? Math.round((x.wins / x.played) * 100) : 0}% · 🔥{liveStreak(x, today)}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {result && share && (
        <div className="mt-6 flex items-center justify-between gap-3 border-t-2 border-dashed border-ink/20 pt-4">
          <Countdown />
          <ShareButton text={share} />
        </div>
      )}

      {enabled && (
        <p className="mt-5 text-center text-sm">
          {user ? (
            <Link href="/profile" className="font-bold underline">See your full profile →</Link>
          ) : (
            <>
              <Link href="/login" className="font-bold underline">Sign in</Link> to save stats across devices and join leaderboards.
            </>
          )}
        </p>
      )}
    </Modal>
  );
}

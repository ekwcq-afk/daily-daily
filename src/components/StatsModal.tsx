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
import { GameIcon } from "./GameIcon";
import { useAuth } from "./AuthProvider";

function Stat({ value, label }: { value: string | number; label: string }) {
  return (
    <div className="rounded-xl bg-ink/[0.04] px-2 py-3 text-center">
      <div className="font-display text-2xl font-semibold tabular-nums">{value}</div>
      <div className="mt-0.5 text-[11px] leading-tight text-muted">{label}</div>
    </div>
  );
}

function Distribution({ game, stats, highlight }: { game: GameMeta; stats: GameStats; highlight?: string }) {
  const max = Math.max(1, ...Object.values(stats.distribution));
  return (
    <div className="space-y-1.5">
      {game.distributionBuckets.map((b) => {
        const n = stats.distribution[b] ?? 0;
        const on = b === highlight;
        return (
          <div key={b} className="flex items-center gap-3 text-sm">
            <span className="w-12 shrink-0 text-right text-xs tabular-nums text-muted">{b}</span>
            <div className="h-6 flex-1 overflow-hidden rounded-md bg-ink/[0.05]">
              {n > 0 && (
                <div className={`h-full rounded-md ${on ? "bg-good" : "bg-ink/25"}`} style={{ width: `${Math.max(6, (n / max) * 100)}%` }} />
              )}
            </div>
            <span className={`w-6 shrink-0 text-right text-xs font-semibold tabular-nums ${n ? "" : "text-muted"}`}>{n}</span>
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
  const pct = (w: number, p: number) => (p ? Math.round((w / p) * 100) : 0);

  return (
    <Modal open={open} onClose={onClose} title={game ? `${game.name} stats` : "Your stats"}>
      {s && game && (
        <>
          <div className="mb-6 grid grid-cols-4 gap-2">
            <Stat value={s.played} label="Played" />
            <Stat value={`${pct(s.wins, s.played)}%`} label="Wins" />
            <Stat value={liveStreak(s, today)} label="Streak" />
            <Stat value={s.maxStreak} label="Best streak" />
          </div>
          <h3 className="mb-3 text-sm font-medium text-muted">{game.distributionLabel ?? "Results"}</h3>
          <Distribution game={game} stats={s} highlight={result?.bucket} />
        </>
      )}

      <div className={game ? "mt-6 border-t border-line pt-5" : ""}>
        <h3 className="mb-3 text-sm font-medium text-muted">All games</h3>
        <div className="grid grid-cols-4 gap-2">
          <Stat value={totals.played} label="Played" />
          <Stat value={`${pct(totals.wins, totals.played)}%`} label="Wins" />
          <Stat value={combo.current} label="Daily streak" />
          <Stat value={combo.max} label="Best" />
        </div>
        <p className="mt-3 text-xs leading-relaxed text-muted">
          Streaks count days in a row you play, win or lose. Your daily streak counts days you finished all {games.length} games.
        </p>
        {!game && (
          <ul className="mt-4 divide-y divide-line">
            {games.map((g) => {
              const x = all[g.slug] ?? emptyStats();
              return (
                <li key={g.slug} className="flex items-center gap-3 py-2.5 text-sm">
                  <GameIcon game={g} size={28} />
                  <span className="flex-1 font-medium">{g.name}</span>
                  <span className="tabular-nums text-muted">
                    {x.played} played · {pct(x.wins, x.played)}% · streak {liveStreak(x, today)}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {result && share && (
        <div className="mt-6 flex items-center justify-between gap-3 border-t border-line pt-5">
          <Countdown className="text-left" />
          <ShareButton text={share} />
        </div>
      )}

      {enabled && (
        <p className="mt-5 text-center text-sm text-muted">
          {user ? (
            <Link href="/profile" className="font-medium text-ink underline-offset-4 hover:underline">See your full profile</Link>
          ) : (
            <>
              <Link href="/login" className="font-medium text-ink underline-offset-4 hover:underline">Sign in</Link> to save stats across devices and join leaderboards.
            </>
          )}
        </p>
      )}
    </Modal>
  );
}

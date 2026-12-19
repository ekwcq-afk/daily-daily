/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { games } from "@/games/registry";
import type { ProfileStats, PublicProfile } from "@/lib/leaderboard";
import { puzzleNumberForDate } from "@/lib/date";
import { GameIcon } from "./GameIcon";
import { FlameIcon } from "./icons";

function Tile({ v, l, hot = false }: { v: string | number; l: string; hot?: boolean }) {
  return (
    <div className={`rounded-xl px-2 py-3 text-center ${hot ? "bg-orange-500/10" : "bg-ink/[0.04]"}`}>
      <div className={`flex items-center justify-center gap-1 font-display text-2xl font-semibold tabular-nums ${hot ? "text-orange-600 dark:text-orange-400" : ""}`}>
        {hot && <FlameIcon className="h-4 w-4" />}
        {v}
      </div>
      <div className="mt-0.5 text-[11px] leading-tight text-muted">{l}</div>
    </div>
  );
}

export function ProfileView({ profile, stats }: { profile: PublicProfile; stats: ProfileStats }) {
  const name = profile.display_name || profile.username;
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4 px-1 pt-2">
        {profile.avatar_url ? (
          <img src={profile.avatar_url} alt={`${name} avatar`} referrerPolicy="no-referrer" className="h-16 w-16 rounded-full object-cover ring-1 ring-line" />
        ) : (
          <div className="grid h-16 w-16 place-items-center rounded-full bg-ink/[0.06] font-display text-2xl font-semibold">{profile.username[0].toUpperCase()}</div>
        )}
        <div className="min-w-0">
          <h1 className="truncate font-display text-2xl font-semibold tracking-tight">{name}</h1>
          <div className="text-sm text-muted">@{profile.username}</div>
        </div>
      </div>

      <section className="chunky p-4">
        <h2 className="mb-3 text-sm font-medium text-muted">All games</h2>
        <div className="grid grid-cols-4 gap-2">
          <Tile v={stats.overall.dailyStreak} l="Daily streak" hot />
          <Tile v={stats.overall.bestDailyStreak} l="Best streak" />
          <Tile v={stats.overall.played} l="Played" />
          <Tile v={`${stats.overall.winPct}%`} l="Wins" />
        </div>
      </section>

      <section className="chunky divide-y divide-line overflow-hidden">
        <h2 className="px-4 py-3 text-sm font-medium text-muted">By game</h2>
        {games.map((g) => {
          const s = stats.games[g.slug];
          if (!s)
            return (
              <div key={g.slug} className="flex items-center gap-3 px-4 py-3">
                <GameIcon game={g} size={32} />
                <span className="flex-1 font-medium">{g.name}</span>
                <Link href={`/${g.slug}`} className="text-sm font-medium text-muted underline-offset-4 hover:text-ink hover:underline">Play today&apos;s</Link>
              </div>
            );
          const max = Math.max(1, ...Object.values(s.distribution ?? {}));
          return (
            <details key={g.slug} className="group">
              <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3 hover:bg-ink/[0.02] [&::-webkit-details-marker]:hidden">
                <GameIcon game={g} size={32} />
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">{g.name}</span>
                  <span className="block text-xs tabular-nums text-muted">
                    {s.played} played · {Math.round(s.win_pct)}% wins · streak {s.current_streak} (best {s.max_streak})
                  </span>
                </span>
                <svg viewBox="0 0 24 24" className="h-4 w-4 text-muted transition group-open:rotate-180" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden><path d="m6 9 6 6 6-6" /></svg>
              </summary>
              <div className="space-y-1.5 px-4 pb-4 pt-1">
                <div className="mb-1 text-xs text-muted">{g.distributionLabel ?? "Results"}</div>
                {g.distributionBuckets.map((b) => {
                  const n = s.distribution[b] ?? 0;
                  return (
                    <div key={b} className="flex items-center gap-3 text-sm">
                      <span className="w-14 shrink-0 text-right text-xs tabular-nums text-muted">{b}</span>
                      <div className="h-5 flex-1 overflow-hidden rounded-md bg-ink/[0.05]">
                        {n > 0 && <div className="h-full rounded-md bg-ink/25" style={{ width: `${Math.max(6, (n / max) * 100)}%` }} />}
                      </div>
                      <span className={`w-6 shrink-0 text-right text-xs font-semibold tabular-nums ${n ? "" : "text-muted"}`}>{n}</span>
                    </div>
                  );
                })}
              </div>
            </details>
          );
        })}
      </section>

      {stats.recent.length > 0 && (
        <section className="chunky divide-y divide-line overflow-hidden">
          <h2 className="px-4 py-3 text-sm font-medium text-muted">Recent games</h2>
          {stats.recent.map((p) => {
            const g = games.find((x) => x.slug === p.game);
            return (
              <div key={`${p.game}-${p.puzzle_date}`} className="flex items-center gap-3 px-4 py-2.5 text-sm">
                {g ? <GameIcon game={g} size={24} /> : <span className="h-6 w-6" />}
                <span className="flex-1 font-medium">
                  {g?.name ?? p.game} <span className="font-normal text-muted">#{puzzleNumberForDate(p.puzzle_date)}</span>
                </span>
                <span className="tabular-nums text-muted">{p.bucket}</span>
                <span className={`h-2.5 w-2.5 rounded-full ${p.solved ? "bg-good" : "bg-bad"}`} aria-label={p.solved ? "Won" : "Lost"} />
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
}

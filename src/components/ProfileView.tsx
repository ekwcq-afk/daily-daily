/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { games } from "@/games/registry";
import type { ProfileStats, PublicProfile } from "@/lib/leaderboard";
import { puzzleNumberForDate } from "@/lib/date";

function Big({ v, l }: { v: string | number; l: string }) {
  return (
    <div className="text-center">
      <div className="font-display text-3xl font-extrabold tabular-nums">{v}</div>
      <div className="text-[11px] font-bold uppercase leading-tight text-muted">{l}</div>
    </div>
  );
}

export function ProfileView({ profile, stats }: { profile: PublicProfile; stats: ProfileStats }) {
  return (
    <div className="space-y-5">
      <div className="chunky flex items-center gap-4 p-5">
        {profile.avatar_url ? (
          <img src={profile.avatar_url} alt="" referrerPolicy="no-referrer" className="h-16 w-16 rounded-full border-2 border-ink object-cover" />
        ) : (
          <div className="grid h-16 w-16 place-items-center rounded-full border-2 border-ink bg-close font-display text-3xl font-extrabold text-onbright">
            {profile.username[0].toUpperCase()}
          </div>
        )}
        <div className="min-w-0">
          <h1 className="truncate font-display text-2xl font-extrabold">{profile.display_name || profile.username}</h1>
          <div className="font-semibold text-muted">@{profile.username}</div>
        </div>
      </div>

      <section className="chunky bg-close p-5 text-onbright">
        <h2 className="mb-3 font-display text-lg font-extrabold">All games</h2>
        <div className="grid grid-cols-4 gap-2">
          <Big v={stats.overall.played} l="Played" />
          <Big v={`${stats.overall.winPct}%`} l="Win %" />
          <Big v={stats.overall.dailyStreak} l="🔥 Daily streak" />
          <Big v={stats.overall.bestDailyStreak} l="Best" />
        </div>
      </section>

      {games.map((g) => {
        const s = stats.games[g.slug];
        const max = Math.max(1, ...Object.values(s?.distribution ?? {}));
        return (
          <section key={g.slug} className="chunky overflow-hidden">
            <div className={`bg-gradient-to-r ${g.gradient} px-5 py-3 font-display text-xl font-extrabold text-white`}>
              {g.emoji} {g.name}
            </div>
            {s ? (
              <div className="p-5">
                <div className="mb-4 grid grid-cols-4 gap-2">
                  <Big v={s.played} l="Played" />
                  <Big v={`${Math.round(s.win_pct)}%`} l="Win %" />
                  <Big v={s.current_streak} l="Streak" />
                  <Big v={s.max_streak} l="Max" />
                </div>
                <div className="space-y-1">
                  {g.distributionBuckets.map((b) => {
                    const n = s.distribution[b] ?? 0;
                    return (
                      <div key={b} className="flex items-center gap-2 text-xs font-bold">
                        <span className="w-4 text-right">{b}</span>
                        <div className="flex h-5 items-center justify-end rounded bg-ink/80 px-1.5 text-paper" style={{ width: `${Math.max(7, (n / max) * 100)}%` }}>{n}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <p className="p-5 text-muted">
                No games yet. <Link href={`/${g.slug}`} className="font-bold underline">Play today&apos;s →</Link>
              </p>
            )}
          </section>
        );
      })}

      {stats.recent.length > 0 && (
        <section className="chunky p-5">
          <h2 className="mb-3 font-display text-lg font-extrabold">Recent games</h2>
          <ul className="divide-y-2 divide-dashed divide-ink/10 text-sm">
            {stats.recent.map((p) => {
              const g = games.find((x) => x.slug === p.game);
              return (
                <li key={`${p.game}-${p.puzzle_date}`} className="flex justify-between py-2 font-semibold">
                  <span>{g?.emoji} {g?.name ?? p.game} #{puzzleNumberForDate(p.puzzle_date)}</span>
                  <span className={p.solved ? "text-good" : "text-bad"}>
                    {p.solved ? "✓" : "✗"} {p.bucket} · {p.score} pts
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}

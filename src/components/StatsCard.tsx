"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { games, allSlugs } from "@/games/registry";
import { combinedStreak, getDayFor, getHistory, getStats } from "@/lib/stats";
import { useDayIndex, useStorageVersion } from "@/lib/hooks";
import { useAuth } from "./AuthProvider";
import { Avatar } from "./UserMenu";
import { GameIcon } from "./GameIcon";
import { FlameIcon } from "./icons";
import { ThemeToggle } from "./ThemeToggle";

/**
 * A quick look at your progress for signed-in players: streak, today's games,
 * the last 7 days and totals. Opens from the logo (hover) or your avatar (tap).
 */
export function StatsCard({ onClose }: { onClose: () => void }) {
  const { user, profile } = useAuth();
  const day = useDayIndex();
  const v = useStorageVersion();
  const puzzle = day === null ? null : day + 1;
  const [data, setData] = useState<null | {
    streak: { current: number; max: number };
    today: Record<string, boolean>;
    week: { puzzle: number; n: number }[];
    played: number;
    wins: number;
  }>(null);

  useEffect(() => {
    if (puzzle === null) return;
    const history = getHistory();
    const totals = allSlugs.map(getStats).reduce((a, s) => ({ played: a.played + s.played, wins: a.wins + s.wins }), { played: 0, wins: 0 });
    setData({
      streak: combinedStreak(puzzle),
      today: Object.fromEntries(allSlugs.map((s) => [s, !!getDayFor(s, puzzle)?.result])),
      // Up to 7 days, never before puzzle #1 (launch day).
      week: Array.from({ length: 7 }, (_, i) => puzzle - 6 + i)
        .filter((p) => p >= 1)
        .map((p) => ({ puzzle: p, n: (history[p] ?? []).filter((s) => allSlugs.includes(s)).length })),
      ...totals,
    });
  }, [puzzle, v]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  if (!user || !data) return null;
  const doneToday = Object.values(data.today).filter(Boolean).length;
  const name = profile?.display_name || profile?.username || user.email;
  const avatarName = profile?.display_name || profile?.username;
  const dayLabel = (p: number) => {
    if (p === puzzle) return "Today";
    const d = new Date();
    d.setDate(d.getDate() - ((puzzle ?? p) - p));
    return d.toLocaleDateString("en-US", { weekday: "narrow" });
  };

  return (
    <div role="dialog" aria-label="Your stats" className="chunky w-[min(22rem,calc(100vw-1.5rem))] space-y-4 p-4 text-left shadow-[var(--shadow-lift)] animate-rise">
      <div className="flex items-center gap-3">
        <Avatar url={profile?.avatar_url} name={avatarName} size={40} />
        <div className="min-w-0 flex-1">
          <div className="truncate font-display font-semibold">{name}</div>
          {profile?.username && <div className="truncate text-xs text-muted">@{profile.username}</div>}
        </div>
        <Link href="/profile" onClick={onClose} className="rounded-full bg-ink/[0.06] px-3 py-1.5 text-xs font-semibold hover:bg-ink/10">Profile</Link>
      </div>

      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="rounded-xl bg-orange-500/10 px-2 py-2.5">
          <div className="flex items-center justify-center gap-1 font-display text-xl font-semibold tabular-nums text-orange-600 dark:text-orange-400">
            <FlameIcon className="h-4 w-4" /> {data.streak.current}
          </div>
          <div className="text-[11px] text-muted">Daily streak</div>
        </div>
        <div className="rounded-xl bg-ink/[0.04] px-2 py-2.5">
          <div className="font-display text-xl font-semibold tabular-nums">{data.streak.max}</div>
          <div className="text-[11px] text-muted">Best streak</div>
        </div>
        <div className="rounded-xl bg-ink/[0.04] px-2 py-2.5">
          <div className="font-display text-xl font-semibold tabular-nums">{data.played ? Math.round((data.wins / data.played) * 100) : 0}%</div>
          <div className="text-[11px] text-muted">Wins · {data.played} played</div>
        </div>
      </div>

      <div>
        <div className="mb-2 flex items-baseline justify-between text-xs">
          <span className="font-medium text-muted">Today</span>
          <span className="tabular-nums text-muted">{doneToday} played</span>
        </div>
        <div className="grid grid-cols-9 gap-1.5">
          {games.map((g) => (
            <Link key={g.slug} href={`/${g.slug}`} onClick={onClose} title={g.name} aria-label={`${g.name}${data.today[g.slug] ? ", played" : ""}`} className={`relative transition ${data.today[g.slug] ? "" : "opacity-35 grayscale hover:opacity-80 hover:grayscale-0"}`}>
              <GameIcon game={g} size={28} />
              {data.today[g.slug] && <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-card bg-good" />}
            </Link>
          ))}
        </div>
      </div>

      <div>
        <div className="mb-2 text-xs font-medium text-muted">{data.week.length < 7 ? "Since launch" : "Last 7 days"}</div>
        <div className="flex items-end gap-1.5">
          {data.week.map((d) => (
            <div key={d.puzzle} className="flex max-w-10 flex-1 flex-col items-center gap-1">
              <div className="flex h-12 w-full items-end overflow-hidden rounded-md bg-ink/[0.05]">
                <div className={`w-full rounded-md ${d.n > 0 ? "bg-good" : "bg-ink/30"}`} style={{ height: `${(d.n / games.length) * 100}%` }} />
              </div>
              <span className={`text-[10px] tabular-nums ${d.puzzle === puzzle ? "font-semibold" : "text-muted"}`}>{dayLabel(d.puzzle)}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-line pt-3 text-sm sm:hidden">
        <span className="font-medium">Theme</span>
        <ThemeToggle />
      </div>
      <div className="flex items-center justify-between border-t border-line pt-3 text-sm">
        <div className="flex gap-4">
          <Link href="/leaderboard" onClick={onClose} className="font-medium text-muted hover:text-ink">Leaderboards</Link>
        </div>
        <form action="/auth/signout" method="post">
          <button className="font-medium text-muted hover:text-ink">Sign out</button>
        </form>
      </div>
    </div>
  );
}

"use client";
import Link from "next/link";
import { Fragment, useEffect, useState } from "react";
import { games, allSlugs } from "@/games/registry";
import { combinedStreak, getDayFor } from "@/lib/stats";
import { useDayIndex, useStorageVersion } from "@/lib/hooks";
import { AdSlot } from "./AdSlot";
import { Countdown } from "./Countdown";
import { StatsModal } from "./StatsModal";

export function HomeGames() {
  const day = useDayIndex();
  const v = useStorageVersion();
  const puzzle = day === null ? null : day + 1;
  const [done, setDone] = useState<Record<string, string | null>>({});
  const [streak, setStreak] = useState({ current: 0, max: 0 });
  const [statsOpen, setStatsOpen] = useState(false);

  useEffect(() => {
    if (puzzle === null) return;
    setDone(Object.fromEntries(allSlugs.map((s) => [s, getDayFor(s, puzzle)?.result?.summary ?? null])));
    setStreak(combinedStreak(allSlugs, puzzle));
  }, [puzzle, v]);

  const finished = Object.values(done).filter(Boolean).length;

  return (
    <>
      <button onClick={() => setStatsOpen(true)} className="chunky press mb-5 flex w-full items-center justify-between bg-close px-4 py-3 text-left text-onbright">
        <span>
          <span className="block font-display text-2xl font-extrabold">🔥 {streak.current}-day streak</span>
          <span className="text-sm font-semibold">
            {finished === games.length ? "All done today. See you tomorrow!" : `${finished}/${games.length} played today — finish all ${games.length} to keep it alive`}
          </span>
        </span>
        <span className="font-display text-sm font-extrabold">Stats →</span>
      </button>

      <div className="space-y-4">
        {games.map((g, i) => (
          <Fragment key={g.slug}>
            <Link href={`/${g.slug}`} className="chunky press group block overflow-hidden">
              <div className={`flex items-center gap-4 bg-gradient-to-r ${g.gradient} px-5 py-5 text-white`}>
                <span className="text-5xl drop-shadow-[2px_2px_0_rgba(0,0,0,0.35)] transition-transform group-hover:-rotate-6 group-hover:scale-110">{g.emoji}</span>
                <div className="min-w-0 flex-1">
                  <div className="font-display text-3xl font-extrabold leading-none drop-shadow-[2px_2px_0_rgba(0,0,0,0.25)]">{g.name}</div>
                  <div className="mt-1 text-sm font-semibold opacity-95">{g.tagline}</div>
                </div>
              </div>
              <div className="flex items-center justify-between px-5 py-3">
                <span className="text-sm font-bold text-muted">{puzzle ? `Puzzle #${puzzle}` : "Today's puzzle"}</span>
                {done[g.slug] ? (
                  <span className="rounded-full border-2 border-ink bg-good px-3 py-0.5 text-sm font-extrabold text-onbright">✓ Played · {done[g.slug]!.match(/(\d+|X)\/\d+/)?.[0]}</span>
                ) : (
                  <span className="rounded-full bg-ink px-4 py-1 font-display text-sm font-extrabold text-paper">Play →</span>
                )}
              </div>
            </Link>
            {i < games.length - 1 && <AdSlot placement="home" />}
          </Fragment>
        ))}
      </div>

      <Countdown className="mt-8" />
      <StatsModal open={statsOpen} onClose={() => setStatsOpen(false)} puzzle={puzzle ?? undefined} />
    </>
  );
}

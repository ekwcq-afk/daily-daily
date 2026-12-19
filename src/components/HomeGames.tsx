"use client";
import Link from "next/link";
import { Fragment, useEffect, useState } from "react";
import { productionUrl } from "@config";
import { games, allSlugs } from "@/games/registry";
import { combinedStreak, getDayFor } from "@/lib/stats";
import { useDayIndex, useStorageVersion } from "@/lib/hooks";
import { AdSlot } from "./AdSlot";
import { Countdown } from "./Countdown";
import { StatsModal } from "./StatsModal";
import { GameIcon } from "./GameIcon";
import { Summary } from "./Summary";
import { ShareButton } from "./ShareButton";
import { ShareTotal } from "./ShareTotal";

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
    setStreak(combinedStreak(puzzle));
  }, [puzzle, v]);

  const finished = Object.values(done).filter(Boolean).length;

  return (
    <>
      <div className="mb-5 flex flex-col gap-3 border-b-[3px] border-ink pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">Today&apos;s games</h2>
          <p className="mt-1 text-sm font-semibold text-muted">
            {finished ? "Streak safe. Seconds, anyone?" : "Finish any one to keep your streak."}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => setStatsOpen(true)}
            className="flex flex-wrap items-center gap-3 text-left"
            aria-label={`View statistics, ${streak.current} day streak, ${finished} of ${games.length} played`}
          >
            <span className="flex items-center gap-2 font-display text-lg font-semibold tabular-nums">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/flame.png" alt="" width={28} height={28} className="pixel h-7 w-7" />
              {streak.current} day streak
            </span>
            <span className="hidden h-6 w-px bg-ink/30 sm:block" aria-hidden />
            <span className="flex items-center gap-2 text-sm font-semibold tabular-nums text-muted">
              {finished} / {games.length} played
              <span className="flex gap-1" aria-hidden>
                {games.map((g) => (
                  <span
                    key={g.slug}
                    className={`h-3.5 w-3.5 border-2 border-ink ${done[g.slug] ? "bg-accent" : "bg-card"}`}
                  />
                ))}
              </span>
            </span>
          </button>
          <ShareButton text={productionUrl + "/?ref=share"} linkOnly label="Share" className="!px-4 !py-2 text-sm" />
        </div>
      </div>
      {finished > 0 && <ShareTotal className="mb-6" />}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {games.map((g, i) => (
          <Fragment key={g.slug}>
            <Link href={`/${g.slug}`} className="chunky press group flex items-center gap-3 px-3 py-3.5">
              <GameIcon game={g} size={56} />
              <div className="min-w-0 flex-1">
                <div className="font-display text-[20px] font-bold leading-tight">{g.name}</div>
                <div className="mt-0.5 truncate text-sm text-muted">{done[g.slug] ? <Summary text={done[g.slug]!} size="sm" /> : g.tagline}</div>
              </div>
              <span className="font-display text-2xl leading-none text-ink" aria-hidden>▸</span>
            </Link>
            {i === 2 && <div className="sm:col-span-2 lg:col-span-3"><AdSlot placement="home" /></div>}
          </Fragment>
        ))}
      </div>

      <Link href="/archive" className="chunky press mt-8 flex items-center gap-4 px-4 py-3.5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/logo-96.png" alt="" width={48} height={48} className="pixel h-12 w-12" />
        <span className="min-w-0 flex-1">
          <span className="block font-display text-[17px] font-semibold leading-tight">Archive</span>
          <span className="mt-0.5 block truncate text-sm text-muted">Missed a day? Play every past puzzle.</span>
        </span>
        <span className="font-display text-2xl leading-none" aria-hidden>▸</span>
      </Link>

      <Countdown className="mt-10" />
      <StatsModal open={statsOpen} onClose={() => setStatsOpen(false)} puzzle={puzzle ?? undefined} />
    </>
  );
}

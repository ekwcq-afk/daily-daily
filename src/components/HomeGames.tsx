"use client";
import Link from "next/link";
import { Fragment, useEffect, useState } from "react";
import { games, allSlugs } from "@/games/registry";
import { combinedStreak, getDayFor } from "@/lib/stats";
import { useDayIndex, useStorageVersion } from "@/lib/hooks";
import { AdSlot } from "./AdSlot";
import { Countdown } from "./Countdown";
import { StatsModal } from "./StatsModal";
import { GameIcon } from "./GameIcon";
import { Summary } from "./Summary";
import { ArrowIcon, CheckIcon } from "./icons";
import { productionUrl } from "@config";
import { ShareButton } from "./ShareButton";
import { ShareTotal } from "./ShareTotal";

const hints: Record<string, string> = {
  ten: "Stop the hidden timer.",
  shade: "Remember the color.",
  "sweet-spot": "Hit the green.",
  balance: "Find the tipping point.",
  "blind-catch": "Time the catch.",
  "size-up": "Redraw from memory.",
  "dead-center": "Tap the exact center.",
  "who-said-it": "Real quote or AI?",
  halfway: "Find the year in between.",
};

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
      <div className="daily-strip">
        <div>
          <h2>Today&apos;s games</h2>
          <p>{finished ? "Streak safe. Seconds, anyone?" : "Finish any one to keep your streak."}</p>
        </div>
        <button className="streak-link" onClick={() => setStatsOpen(true)} aria-label={`View statistics, ${streak.current} day streak, ${finished} played`}>
          <img src="/brand/flame.png" alt="Streak flame icon" width="32" height="32" />
          {streak.current} day streak
        </button>
        <ShareButton text={productionUrl + "/?ref=share"} linkOnly label="Share" className="share-site" />
      </div>
      {finished > 0 && <ShareTotal className="mb-6" />}
      <div className="game-grid">
        {games.map((g, index) => (
          <Fragment key={g.slug}>
            {index === 6 && <AdSlot placement="home" className="col-span-full my-4" />}
            <Link href={`/${g.slug}`} className="game-tile">
              <GameIcon game={g} size={112} />
              <div className="min-w-0 flex-1">
                <h3>{g.name}</h3>
                <div className="tile-detail">{done[g.slug] ? <Summary text={done[g.slug]!} size="sm" /> : hints[g.slug] ?? g.tagline}</div>
              </div>
              {done[g.slug] ? (
                <span aria-label="Played" className="rounded-full bg-good p-1 text-onbright"><CheckIcon className="size-5" /></span>
              ) : <span className="play-arrow" aria-hidden />}
            </Link>
          </Fragment>
        ))}
      </div>
      <Link href="/archive" className="chunky press mt-8 flex items-center gap-4 px-4 py-3.5">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-[13px] bg-ink/[0.06] text-2xl" aria-hidden><img src="/brand/roll.png" alt="Archive icon" width="40" height="40" /></span>
        <span className="min-w-0 flex-1">
          <span className="block font-display text-[17px] font-semibold leading-tight">Archive</span>
          <span className="mt-0.5 block truncate text-sm text-muted">Still sitting? Try a past puzzle.</span>
        </span>
        <ArrowIcon className="h-4 w-4 text-muted" />
      </Link>

      <Countdown className="mt-10" />
      <StatsModal open={statsOpen} onClose={() => setStatsOpen(false)} puzzle={puzzle ?? undefined} />
    </>
  );
}

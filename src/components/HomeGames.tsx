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
import { ArrowIcon, CheckIcon, FlameIcon } from "./icons";
import { ShareTotal } from "./ShareTotal";

const SECTIONS = [
  { key: "skill", title: "Skill", blurb: "Quick tests of eye and timing" },
  { key: "trivia", title: "Trivia", blurb: "How much do you know?" },
] as const;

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
  const pct = games.length ? (finished / games.length) * 100 : 0;

  return (
    <>
      <button onClick={() => setStatsOpen(true)} className="chunky press mb-6 block w-full px-5 py-4 text-left">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className={`grid h-10 w-10 place-items-center rounded-full ${streak.current ? "bg-orange-500/10 text-orange-500" : "bg-ink/[0.05] text-muted"}`}>
              <FlameIcon />
            </span>
            <div>
              <div className="font-display text-lg font-semibold tabular-nums">{streak.current}-day streak</div>
              <div className="text-sm text-muted">
                {finished === games.length ? "All done today. See you tomorrow." : `${finished} of ${games.length} played today`}
              </div>
            </div>
          </div>
          <span className="text-sm font-medium text-muted">Stats</span>
        </div>
        <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-ink/[0.06]">
          <div className="h-full rounded-full bg-ink transition-all duration-500" style={{ width: `${pct}%` }} />
        </div>
      </button>
      {finished > 0 && <ShareTotal className="mb-6" />}

      {SECTIONS.map((sec, si) => {
        const list = games.filter((g) => (g.group ?? "skill") === sec.key);
        if (!list.length) return null;
        return (
          <section key={sec.key} className={si ? "mt-8" : ""}>
            <div className="mb-3 flex items-baseline justify-between px-1">
              <h2 className="font-display text-lg font-semibold">{sec.title}</h2>
              <span className="text-sm text-muted">{sec.blurb}</span>
            </div>
            <div className="space-y-3">
              {list.map((g, i) => (
                <Fragment key={g.slug}>
                  <Link href={`/${g.slug}`} className="chunky press group flex items-center gap-4 px-4 py-3.5">
                    <GameIcon game={g} size={48} />
                    <div className="min-w-0 flex-1">
                      <div className="font-display text-[17px] font-semibold leading-tight">{g.name}</div>
                      <div className="mt-0.5 truncate text-sm text-muted">{done[g.slug] ? <Summary text={done[g.slug]!} size="sm" /> : g.tagline}</div>
                    </div>
                    {done[g.slug] ? (
                      <span className="grid h-8 w-8 place-items-center rounded-full bg-good/15 text-good" aria-label="Played">
                        <CheckIcon className="h-4 w-4" />
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 rounded-full bg-ink px-3.5 py-1.5 text-sm font-semibold text-paper transition-transform group-hover:translate-x-0.5">
                        Play <ArrowIcon className="h-3.5 w-3.5" />
                      </span>
                    )}
                  </Link>
                  {si === 0 && i === 2 && <AdSlot placement="home" />}
                </Fragment>
              ))}
            </div>
          </section>
        );
      })}

      <Countdown className="mt-10" />
      <StatsModal open={statsOpen} onClose={() => setStatsOpen(false)} puzzle={puzzle ?? undefined} />
    </>
  );
}

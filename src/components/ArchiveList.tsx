"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { games } from "@/games/registry";
import { getArchive, getLog } from "@/lib/stats";
import { GameIcon } from "./GameIcon";
import { shortDate } from "@/lib/date";

export interface ArchiveDay {
  date: string;
  puzzle: number;
  /** Games that have a puzzle that day. */
  slugs: string[];
}

/** Past days, newest first. Each game tile links to that day's puzzle; a dot marks ones finished on this device. */
export function ArchiveList({ days }: { days: ArchiveDay[] }) {
  const [done, setDone] = useState<Set<string>>(new Set());
  useEffect(() => {
    const s = new Set<string>();
    for (const l of getLog()) s.add(`${l.game}|${l.date}`);
    for (const [game, byDate] of Object.entries(getArchive())) for (const [date, rec] of Object.entries(byDate)) if (rec.result) s.add(`${game}|${date}`);
    setDone(s);
  }, []);

  if (!days.length) {
    return <div className="chunky p-8 text-center text-sm text-muted">No past days yet. Come back tomorrow!</div>;
  }
  return (
    <ol className="space-y-3">
      {days.map((d) => {
        const finished = d.slugs.filter((s) => done.has(`${s}|${d.date}`)).length;
        return (
          <li key={d.date} id={`d${d.puzzle}`} className="chunky scroll-mt-20 p-4">
            <div className="mb-3 flex items-baseline justify-between gap-3">
              <span className="font-display font-semibold">{shortDate(d.date)}</span>
              <span className="text-xs tabular-nums text-muted">
                #{d.puzzle}
                {finished > 0 && ` · ${finished}/${d.slugs.length} played`}
              </span>
            </div>
            <div className="grid grid-cols-6 gap-2 sm:grid-cols-12">
              {games.map((g) => {
                const on = d.slugs.includes(g.slug);
                const played = done.has(`${g.slug}|${d.date}`);
                if (!on) return <span key={g.slug} className="aspect-square rounded-[10px] border border-dashed border-line" title={`${g.name}: not available that day`} />;
                return (
                  <Link key={g.slug} href={`/${g.slug}/${d.puzzle}`} title={`${g.name} #${d.puzzle}`} aria-label={`${g.name}, ${shortDate(d.date)}${played ? ", played" : ""}`} className={`relative grid place-items-center transition hover:scale-105 ${played ? "opacity-45" : ""}`}>
                    <GameIcon game={g} size={40} />
                    {played && <span className="absolute -bottom-0.5 -right-0.5 grid h-4 w-4 place-items-center rounded-full bg-good text-[9px] font-bold text-white ring-2 ring-card">✓</span>}
                  </Link>
                );
              })}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

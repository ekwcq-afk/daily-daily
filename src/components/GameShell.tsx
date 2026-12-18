"use client";
import Link from "next/link";
import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { siteConfig } from "@config";
import { formatShare } from "@/lib/share";
import { games, getGame } from "@/games/registry";
import { GameContext } from "@/games/context";
import type { GameContextValue, PuzzleResponse } from "@/games/types";
import { getArchiveDay, getDay, getDayFor, getLivePlay, recordResult, saveArchiveDay, saveDay, type DayRecord } from "@/lib/stats";
import { resultHeadline } from "@/lib/result-label";
import { fetchOwnPlay } from "@/lib/plays";
import { todayKey } from "@/lib/date";
import { readJSON, writeJSON } from "@/lib/storage";
import { useDayIndex } from "@/lib/hooks";
import { Header } from "./Header";
import { AdSlot } from "./AdSlot";
import { StatsModal } from "./StatsModal";
import { HowToPlayModal } from "./HowToPlayModal";
import { ShareButton } from "./ShareButton";
import { Countdown } from "./Countdown";
import { useAuth } from "./AuthProvider";
import { GameIcon } from "./GameIcon";
import { Summary } from "./Summary";
import { ArrowIcon, CheckIcon } from "./icons";
import { addDays, puzzleNumberForDate, shortDate } from "@/lib/date";

async function fetchPuzzle(slug: string, date: string | undefined, guesses: unknown[], archive = false): Promise<PuzzleResponse> {
  const res = await fetch(`/api/puzzle/${slug}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ date, guesses, archive }),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error ?? "Something went wrong");
  return json as PuzzleResponse;
}

/**
 * `archiveDate` (YYYY-MM-DD, a past day) turns on archive mode: that day's
 * puzzle, saved only on this device, never counted in streaks/stats/leaderboards.
 * `children` is the server-rendered guide, rendered under the play area.
 */
export function GameShell({ slug, archiveDate, children }: { slug: string; archiveDate?: string; children?: ReactNode }) {
  const archive = Boolean(archiveDate);
  const game = getGame(slug)!;
  const Comp = useMemo(() => lazy(game.load), [game]);
  const dayIndex = useDayIndex(); // changes at midnight PT → reload
  const { enabled, loading, user } = useAuth();

  const [data, setData] = useState<PuzzleResponse | null>(null);
  const [guesses, setGuesses] = useState<unknown[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [helpOpen, setHelpOpen] = useState(false);
  const [statsOpen, setStatsOpen] = useState(false);
  const [playedLive, setPlayedLive] = useState(false);
  const prevDay = useRef<number | null>(null);

  const persist = useCallback(
    (res: PuzzleResponse, g: unknown[], synced = false) => {
      if (archiveDate) {
        saveArchiveDay(slug, res.date, g, res.result);
        return;
      }
      const rec: DayRecord = { date: res.date, puzzle: res.puzzle, guesses: g, result: res.result };
      saveDay(slug, rec);
      if (res.result) recordResult(slug, rec, { synced });
    },
    [slug, archiveDate],
  );

  const userId = user?.id ?? null;

  // A tab left open past midnight should not keep yesterday's puzzle on screen.
  useEffect(() => {
    if (dayIndex === null || archiveDate) return;
    if (prevDay.current !== null && prevDay.current !== dayIndex) {
      setData(null);
      setGuesses([]);
      setError(null);
      setStatsOpen(false);
    }
    prevDay.current = dayIndex;
  }, [dayIndex, archiveDate]);

  // Load (or restore) today's puzzle. Signed-in players use the account's
  // finished guesses, so a private window or a second device can't replay.
  // Signed-out play stays in localStorage.
  useEffect(() => {
    if (dayIndex === null) return;
    if (enabled && loading) return;
    let cancelled = false;
    if (archiveDate) {
      // Archive: replay saved archive progress, or show how it went if this day was played live.
      (async () => {
        const live = getLivePlay(slug, archiveDate)?.guesses ?? (userId ? await fetchOwnPlay(slug, archiveDate).catch(() => null) : null);
        const guesses = live ?? getArchiveDay(slug, archiveDate)?.guesses ?? [];
        try {
          const res = await fetchPuzzle(slug, archiveDate, guesses, true);
          if (cancelled) return;
          setGuesses(guesses);
          setData(res);
          setPlayedLive(Boolean(live));
          setError(null);
          if (!live) persist(res, guesses);
        } catch (e) {
          if (!cancelled) setError((e as Error).message);
        }
      })();
      return () => {
        cancelled = true;
      };
    }
    (async () => {
      const saved = getDay(slug);
      let date = saved?.date;
      let guesses = saved?.guesses ?? [];
      let fromAccount = false;
      if (userId) {
        try {
          const remote = await fetchOwnPlay(slug, todayKey());
          if (cancelled) return;
          if (remote) {
            date = todayKey();
            guesses = remote;
            fromAccount = true;
          }
        } catch {
          // Offline, or the account couldn't be read: keep the local copy.
        }
      }
      try {
        const res = await fetchPuzzle(slug, date, guesses);
        if (cancelled) return;
        const g = date === res.date ? guesses : [];
        setGuesses(g);
        setData(res);
        setError(null);
        persist(res, g, fromAccount && g === guesses);
      } catch (e) {
        if (!cancelled) setError((e as Error).message);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [slug, dayIndex, persist, enabled, loading, userId, archiveDate]);

  // First visit → show how to play.
  useEffect(() => {
    if (!readJSON(`${slug}:seenHelp`, false)) {
      setHelpOpen(true);
      writeJSON(`${slug}:seenHelp`, true);
    }
  }, [slug]);

  const submit = useCallback(
    async (guess: unknown) => {
      if (!data || data.result || busy) return;
      setBusy(true);
      setError(null);
      try {
        const next = [...guesses, guess];
        const res = await fetchPuzzle(slug, data.date, next, archive);
        if (res.date !== data.date) {
          // Midnight passed while playing.
          setGuesses([]);
          setData(res);
          persist(res, []);
          setError("A new puzzle just dropped — here it is!");
          return;
        }
        setGuesses(next);
        setData(res);
        persist(res, next);
      } catch (e) {
        setError((e as Error).message);
      } finally {
        setBusy(false);
      }
    },
    [data, guesses, busy, slug, persist, archive],
  );

  const ctx: GameContextValue | null = data
    ? { puzzle: data.puzzle, date: data.date, view: data.view, guesses, result: data.result, submit, busy, error }
    : null;

  const share = data?.result
    ? formatShare([`${game.name} #${data.puzzle} ${data.result.summary}`], archive ? `${siteConfig.url}/${slug}/${data.puzzle}` : `${siteConfig.url}/${slug}`)
    : undefined;
  const others = games.filter((g) => g.slug !== slug);
  // Next up: the games not finished yet today (up to 4), so the list stays short.
  const [upNext, setUpNext] = useState<string[] | null>(null);
  useEffect(() => {
    if (!data?.result) return;
    setUpNext(others.filter((g) => !getDayFor(g.slug, data.puzzle)?.result).map((g) => g.slug));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data?.result, data?.puzzle, slug]);

  return (
    <>
      <Header
        title={game.name}
        subtitle={archiveDate ? `Archive · #${puzzleNumberForDate(archiveDate)}` : data ? `#${data.puzzle}` : undefined}
        onHelp={() => setHelpOpen(true)}
        onStats={archive ? undefined : () => setStatsOpen(true)}
      />
      <main className="mx-auto max-w-xl px-4 pb-16 pt-4">
        <div className="space-y-5">
        {archiveDate && <ArchiveBar slug={slug} date={archiveDate} playedLive={playedLive && !!data?.result} />}
        {!ctx ? (
          error ? (
            <div className="chunky p-6 text-center">
              <p className="font-bold">{error}</p>
              <button onClick={() => location.reload()} className="mt-3 underline">Try again</button>
            </div>
          ) : (
            <GameSkeleton />
          )
        ) : (
          <GameContext.Provider value={ctx}>
            <Suspense fallback={<GameSkeleton />}>
              <Comp key={ctx.date} />
            </Suspense>
          </GameContext.Provider>
        )}

        {archive && data?.result && share && (
          <section className="chunky space-y-4 p-5 text-center animate-rise">
            <div className="text-sm font-medium text-muted">{resultHeadline(slug, data.result)}</div>
            <Summary text={data.result.summary} className="justify-center font-display text-2xl font-semibold tabular-nums" />
            <div className="flex flex-wrap items-center justify-center gap-3">
              <ShareButton text={share} />
              <Link href={`/archive#d${data.puzzle}`} className="press rounded-2xl border border-line px-4 py-2.5 text-sm font-semibold">More past puzzles</Link>
            </div>
            <p className="text-xs text-muted">Archive games are just for fun: they don&apos;t change your streaks, stats or the leaderboards.</p>
            <div className="space-y-2 border-t border-line pt-4 text-left">
              <div className="text-sm font-medium text-muted">Same day, other games</div>
              {others.slice(0, 4).map((g) => (
                <Link key={g.slug} href={`/${g.slug}/${data.puzzle}`} className="chunky-sm press flex items-center gap-3 bg-card px-3 py-2.5">
                  <GameIcon game={g} size={32} />
                  <span className="flex-1 font-display font-semibold">{g.name}</span>
                  <ArrowIcon className="h-4 w-4 text-muted" />
                </Link>
              ))}
            </div>
          </section>
        )}
        {!archive && data?.result && share && (
          <section className="chunky space-y-4 p-5 text-center animate-rise">
            <div className="text-sm font-medium text-muted">{resultHeadline(slug, data.result)}</div>
            <Summary text={data.result.summary} className="justify-center font-display text-2xl font-semibold tabular-nums" />
            <div className="flex flex-wrap items-center justify-center gap-4">
              <ShareButton text={share} />
              <Countdown />
            </div>
            {enabled && !user && (
              <p className="text-sm">
                <Link href="/login" className="font-medium underline underline-offset-4">Sign in</Link> to save this result and get on the leaderboard.
              </p>
            )}
            <div className="border-t border-line pt-4">
              {upNext && upNext.length === 0 ? (
                <p className="text-sm font-medium">All {games.length} done today. Your daily streak is safe. 🔥</p>
              ) : (
                <>
                  <div className="mb-3 flex items-baseline justify-between text-sm">
                    <span className="font-medium text-muted">Up next</span>
                    {upNext && <span className="text-muted">{upNext.length} left today</span>}
                  </div>
                  <div className="space-y-2">
                    {(upNext ?? others.map((g) => g.slug)).slice(0, 4).map((g) => (
                      <NextGameLink key={g} slug={g} puzzle={data.puzzle} />
                    ))}
                  </div>
                </>
              )}
            </div>
            <div className="flex flex-wrap justify-center gap-x-5 gap-y-1 text-sm font-medium text-muted">
              <Link href={`/leaderboard?game=${slug}`} className="underline-offset-4 hover:underline">See today&apos;s leaderboard</Link>
              <Link href="/archive" className="underline-offset-4 hover:underline">Play past puzzles</Link>
            </div>
          </section>
        )}
        {!archive && data?.result && <AdSlot placement="result" className="pt-2" />}
        </div>
        {children}
      </main>

      <HowToPlayModal game={game} open={helpOpen} onClose={() => setHelpOpen(false)} />
      <StatsModal open={statsOpen} onClose={() => setStatsOpen(false)} game={game} puzzle={data?.puzzle} result={data?.result} share={share} />
    </>
  );
}

function NextGameLink({ slug, puzzle }: { slug: string; puzzle: number }) {
  const g = getGame(slug)!;
  const [done, setDone] = useState(false);
  useEffect(() => setDone(!!getDayFor(slug, puzzle)?.result), [slug, puzzle]);
  return (
    <Link href={`/${slug}`} className="chunky-sm press flex items-center gap-3 bg-card px-3 py-2.5 text-left">
      <GameIcon game={g} size={32} />
      <span className="flex-1 font-display font-semibold">{g.name}</span>
      {done ? <CheckIcon className="h-4 w-4 text-good" /> : <ArrowIcon className="h-4 w-4 text-muted" />}
    </Link>
  );
}

function GameSkeleton() {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Loading">
      <div className="h-64 animate-pulse rounded-2xl bg-ink/10" />
      <div className="h-12 animate-pulse rounded-xl bg-ink/10" />
      <div className="h-12 animate-pulse rounded-xl bg-ink/10" />
    </div>
  );
}


/** Archive mode: which day this is, plus previous / next day. */
function ArchiveBar({ slug, date, playedLive }: { slug: string; date: string; playedLive: boolean }) {
  const n = puzzleNumberForDate(date);
  const prev = date > siteConfig.launchDate ? n - 1 : null;
  const next = addDays(date, 1) < todayKey() ? n + 1 : null;
  const step = "grid h-9 w-9 place-items-center rounded-full border border-line text-muted hover:border-ink/30 hover:text-ink";
  return (
    <div className="flex items-center gap-2">
      {prev ? <Link href={`/${slug}/${prev}`} aria-label="Previous day" className={step}><ArrowIcon className="h-4 w-4 rotate-180" /></Link> : <span className="h-9 w-9" />}
      <div className="min-w-0 flex-1 text-center">
        <div className="font-display font-semibold">{shortDate(date)}</div>
        <div className="text-xs text-muted">
          {playedLive ? "You played this on the day" : "Doesn't count toward stats"} · <Link href="/archive" className="underline underline-offset-2">All days</Link>
        </div>
      </div>
      {next ? <Link href={`/${slug}/${next}`} aria-label="Next day" className={step}><ArrowIcon className="h-4 w-4" /></Link> : <Link href={`/${slug}`} aria-label="Today's puzzle" className={step}><ArrowIcon className="h-4 w-4" /></Link>}
    </div>
  );
}

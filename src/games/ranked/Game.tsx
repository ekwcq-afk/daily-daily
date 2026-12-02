"use client";
import { useEffect, useMemo, useState } from "react";
import { useGame } from "../context";
import type { RankedGuess, RankedView } from "./types";
import { markTiles } from "@/lib/scoring";
import { Summary } from "@/components/Summary";

export default function Ranked() {
  const { view, submit, busy, result, error } = useGame<RankedGuess, RankedView>();
  const last = view.attempts.at(-1);
  // Start from the last attempt (or the shuffled order) so locked rows stay where they were.
  const startOrder = useMemo(() => last?.order ?? view.names.map((_, i) => i), [last, view.names]);
  const locked = useMemo(() => last?.correct ?? view.names.map(() => false), [last, view.names]);
  const [order, setOrder] = useState<number[]>(startOrder);
  useEffect(() => setOrder(startOrder), [startOrder]);

  const canPlay = !result && view.attempts.length < view.maxTries;

  /** Move the row at `pos` up/down, skipping over locked rows. */
  function move(pos: number, dir: -1 | 1) {
    let to = pos + dir;
    while (to >= 0 && to < order.length && locked[to]) to += dir;
    if (to < 0 || to >= order.length) return;
    const next = [...order];
    [next[pos], next[to]] = [next[to], next[pos]];
    setOrder(next);
  }

  return (
    <div className="space-y-4">
      <div className="chunky p-4 text-center">
        <div className="text-xs font-medium text-muted">Today&apos;s rule</div>
        <div className="mt-1 font-display text-xl font-semibold">{view.prompt}</div>
      </div>

      {view.answer ? (
        <ol className="space-y-2">
          {view.answer.map((a, i) => (
            <li key={a.name} className="chunky-sm flex items-center gap-3 bg-card px-4 py-3 animate-rise">
              <span className="w-5 text-sm font-semibold tabular-nums text-muted">{i + 1}</span>
              <span className="min-w-0 flex-1 font-semibold">{a.name}</span>
              {a.source ? (
                <a href={a.source} target="_blank" rel="noopener noreferrer" className="text-sm tabular-nums text-muted underline-offset-4 hover:underline">{a.value}</a>
              ) : (
                <span className="text-sm tabular-nums text-muted">{a.value}</span>
              )}
            </li>
          ))}
        </ol>
      ) : (
        <ol className="space-y-2">
          {order.map((d, pos) => (
            <li
              key={d}
              className={`chunky-sm flex items-center gap-3 px-3 py-2.5 transition-colors ${locked[pos] ? "border-transparent bg-good text-onbright" : "bg-card"}`}
            >
              <span className="w-5 text-center text-sm font-semibold tabular-nums opacity-60">{pos + 1}</span>
              <span className="min-w-0 flex-1 font-semibold">{view.names[d]}</span>
              {locked[pos] ? (
                <span className="px-2 text-sm font-semibold">Locked</span>
              ) : (
                <span className="flex gap-1">
                  <button type="button" disabled={!canPlay || busy} onClick={() => move(pos, -1)} aria-label={`Move ${view.names[d]} up`} className="grid h-9 w-9 place-items-center rounded-lg border border-line text-lg disabled:opacity-30">↑</button>
                  <button type="button" disabled={!canPlay || busy} onClick={() => move(pos, 1)} aria-label={`Move ${view.names[d]} down`} className="grid h-9 w-9 place-items-center rounded-lg border border-line text-lg disabled:opacity-30">↓</button>
                </span>
              )}
            </li>
          ))}
        </ol>
      )}

      {view.attempts.length > 0 && (
        <div className="flex flex-wrap justify-center gap-3" aria-label="Your attempts">
          {view.attempts.map((a, i) => (
            <Summary key={i} text={markTiles(a.correct)} />
          ))}
        </div>
      )}

      {canPlay && (
        <button onClick={() => submit(order)} disabled={busy} className="press w-full rounded-2xl bg-ink py-4 font-display text-lg font-semibold text-paper disabled:opacity-50">
          {busy ? "…" : `Check order · try ${view.attempts.length + 1} of ${view.maxTries}`}
        </button>
      )}
      {error && <p className="text-center text-sm font-semibold text-bad">{error}</p>}
    </div>
  );
}

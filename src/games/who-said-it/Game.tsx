"use client";
import { useState } from "react";
import { useGame } from "../context";
import type { WhoSaidItView } from "./types";

const Check = () => (
  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
);
const Cross = () => (
  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" aria-hidden><path d="M7 7l10 10M17 7 7 17" /></svg>
);

export default function WhoSaidIt() {
  const { view, guesses, submit, busy, result, error } = useGame<boolean, WhoSaidItView>();
  // Which quote is on screen. After answering we stay on it until "Next".
  const [viewing, setViewing] = useState(() => Math.min(guesses.length, view.total - 1));
  const q = view.quotes[viewing];
  const answered = !!q?.reveal;
  const isLast = viewing === view.total - 1;

  if (!q) return null;
  return (
    <div className="space-y-4">
      {/* Progress: one dot per quote */}
      <div className="flex items-center justify-center gap-2" role="tablist" aria-label="Quotes">
        {view.quotes.map((x, i) => {
          const current = i === viewing;
          const base = "grid h-8 w-8 place-items-center rounded-full text-xs font-semibold tabular-nums transition";
          const look = x.reveal
            ? x.reveal.correct
              ? "bg-good text-onbright"
              : "bg-bad text-white"
            : current
              ? "bg-ink text-paper"
              : "bg-ink/[0.06] text-muted";
          return (
            <button
              key={i}
              role="tab"
              aria-selected={current}
              onClick={() => x.reveal && setViewing(i)}
              aria-label={`Quote ${i + 1}${x.reveal ? (x.reveal.correct ? ", correct" : ", wrong") : ""}`}
              className={`${base} ${look} ${current && x.reveal ? "scale-110 shadow-[0_0_0_2px_var(--paper),0_0_0_3.5px_var(--ink)]" : ""}`}
            >
              {x.reveal ? (x.reveal.correct ? <Check /> : <Cross />) : i + 1}
            </button>
          );
        })}
      </div>

      <figure key={viewing} className="chunky p-6 animate-rise">
        <div aria-hidden className="font-display text-5xl leading-[0.6] text-muted/30">“</div>
        <blockquote className="mt-2 font-display text-[1.45rem] font-semibold leading-snug tracking-tight sm:text-2xl">{q.text}</blockquote>
        {q.reveal && (
          <figcaption className="mt-5 space-y-1.5 border-t border-line pt-4 animate-pop">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${q.reveal.correct ? "bg-good/15 text-good" : "bg-bad/15 text-bad"}`}>
                {q.reveal.correct ? "Correct" : "Wrong"}
              </span>
              <span className="text-sm font-semibold">{q.reveal.isReal ? "A real quote" : "AI made this up"}</span>
            </div>
            <p className="text-sm text-muted">
              {q.reveal.isReal ? q.reveal.attribution : "Not said by anyone. Invented for the game."}
              {q.reveal.sourceUrl && (
                <>
                  {" · "}
                  <a href={q.reveal.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:text-ink hover:underline">Source</a>
                </>
              )}
            </p>
          </figcaption>
        )}
      </figure>

      {!answered && (
        <div className="grid grid-cols-2 gap-3">
          <button disabled={busy} onClick={() => submit(true)} className="chunky press py-4 font-display text-lg font-semibold disabled:opacity-50">
            Real quote
          </button>
          <button disabled={busy} onClick={() => submit(false)} className="chunky press py-4 font-display text-lg font-semibold disabled:opacity-50">
            AI made it up
          </button>
        </div>
      )}
      {answered && !isLast && !result && (
        <button onClick={() => setViewing(Math.min(guesses.length, view.total - 1))} className="press w-full rounded-2xl bg-ink py-4 font-display text-lg font-semibold text-paper">
          {viewing < guesses.length - 1 ? "Back to current quote" : "Next quote"}
        </button>
      )}

      {/* Recap of all five once the day is done */}
      {result && (
        <div className="chunky divide-y divide-line">
          <div className="px-4 py-3 text-sm font-medium text-muted">Today&apos;s quotes</div>
          {view.quotes.map((x, i) =>
            x.reveal ? (
              <button key={i} onClick={() => setViewing(i)} className={`flex w-full items-start gap-3 px-4 py-3 text-left transition hover:bg-ink/[0.03] ${i === viewing ? "bg-ink/[0.03]" : ""}`}>
                <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full ${x.reveal.correct ? "bg-good text-onbright" : "bg-bad text-white"}`}>
                  {x.reveal.correct ? <Check /> : <Cross />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-2 text-sm">{x.text}</span>
                  <span className="mt-0.5 block truncate text-xs text-muted">{x.reveal.isReal ? x.reveal.attribution.split(" (")[0] : "AI-generated"}</span>
                </span>
              </button>
            ) : null,
          )}
        </div>
      )}

      {error && <p className="text-center text-sm font-semibold text-bad">{error}</p>}
      {!result && <p className="text-center text-sm text-muted">Quote {Math.min(guesses.length + 1, view.total)} of {view.total}</p>}
    </div>
  );
}

"use client";
import { useState } from "react";
import { useGame } from "../context";
import type { WhoSaidItView } from "./types";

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
      {/* progress pips */}
      <div className="flex justify-center gap-2">
        {view.quotes.map((x, i) => (
          <button
            key={i}
            onClick={() => x.reveal && setViewing(i)}
            aria-label={`Quote ${i + 1}`}
            className={`grid h-9 w-9 place-items-center rounded-full border border-line text-sm font-bold ${
              x.reveal ? (x.reveal.correct ? "bg-good text-onbright" : "bg-bad text-white") : i === viewing ? "bg-ink text-paper" : "bg-card"
            } ${i === viewing ? "ring-2 ring-ink/20 ring-offset-2 ring-offset-paper" : ""}`}
          >
            {x.reveal ? (x.reveal.correct ? "✓" : "✗") : i + 1}
          </button>
        ))}
      </div>

      <figure key={viewing} className="chunky relative bg-card p-6 pt-10 animate-rise">
        <span className="absolute -top-5 left-5 font-display text-7xl leading-none text-muted/40">“</span>
        <blockquote className="font-display text-2xl font-semibold leading-snug sm:text-[1.7rem]">{q.text}</blockquote>
        {q.reveal && (
          <figcaption className="mt-5 border-t border-line pt-4 animate-pop">
            <div className="mb-1 text-lg font-bold">
              {q.reveal.correct ? "✅ Correct!" : "❌ Nope!"}{" "}
              <span className="font-semibold">{q.reveal.isReal ? "Real. They really said this." : "AI made this one up."}</span>
            </div>
            <div className="text-muted">— {q.reveal.attribution}</div>
            {q.reveal.sourceUrl && (
              <a href={q.reveal.sourceUrl} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-sm font-medium text-muted underline underline-offset-4 hover:text-ink">
                Source ↗
              </a>
            )}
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
      {answered && !isLast && (
        <button onClick={() => setViewing(Math.min(guesses.length, view.total - 1))} className="press w-full rounded-2xl bg-ink py-4 font-display text-lg font-semibold text-paper">
          {viewing < guesses.length - 1 ? "Back to current quote →" : "Next quote →"}
        </button>
      )}
      {error && <p className="text-center text-sm font-semibold text-bad">{error}</p>}
      {!result && <p className="text-center text-sm text-muted">Quote {Math.min(guesses.length + 1, view.total)} of {view.total}</p>}
    </div>
  );
}

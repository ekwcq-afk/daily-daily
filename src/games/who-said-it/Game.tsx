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
            className={`grid h-9 w-9 place-items-center rounded-full border-2 border-ink text-sm font-extrabold ${
              x.reveal ? (x.reveal.correct ? "bg-good" : "bg-bad text-white") : i === viewing ? "bg-ink text-paper" : "bg-card"
            } ${i === viewing ? "ring-4 ring-pink-300" : ""}`}
          >
            {x.reveal ? (x.reveal.correct ? "✓" : "✗") : i + 1}
          </button>
        ))}
      </div>

      <figure key={viewing} className="chunky relative bg-card p-6 pt-10 animate-rise">
        <span className="absolute -top-5 left-5 font-display text-7xl leading-none text-pink-500">“</span>
        <blockquote className="font-display text-2xl font-semibold leading-snug sm:text-[1.7rem]">{q.text}</blockquote>
        {q.reveal && (
          <figcaption className="mt-5 border-t-2 border-dashed border-ink/20 pt-4 animate-pop">
            <div className="mb-1 text-lg font-extrabold">
              {q.reveal.correct ? "✅ Correct!" : "❌ Nope!"}{" "}
              <span className="font-semibold">{q.reveal.isReal ? "A real CEO said this." : "AI made this one up."}</span>
            </div>
            <div className="text-muted">— {q.reveal.attribution}</div>
            {q.reveal.sourceUrl && (
              <a href={q.reveal.sourceUrl} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-sm font-bold text-pink-600 underline dark:text-pink-400">
                Source ↗
              </a>
            )}
          </figcaption>
        )}
      </figure>

      {!answered && (
        <div className="grid grid-cols-2 gap-3">
          <button disabled={busy} onClick={() => submit(true)} className="chunky press bg-good py-4 font-display text-lg font-extrabold text-onbright disabled:opacity-50">
            👔 Real CEO
          </button>
          <button disabled={busy} onClick={() => submit(false)} className="chunky press bg-fuchsia-500 py-4 font-display text-lg font-extrabold text-white disabled:opacity-50">
            🤖 AI Made It Up
          </button>
        </div>
      )}
      {answered && !isLast && (
        <button onClick={() => setViewing(Math.min(guesses.length, view.total - 1))} className="chunky press w-full bg-ink py-4 font-display text-lg font-extrabold text-paper">
          {viewing < guesses.length - 1 ? "Back to current quote →" : "Next quote →"}
        </button>
      )}
      {error && <p className="text-center text-sm font-semibold text-bad">{error}</p>}
      {!result && <p className="text-center text-sm text-muted">Quote {Math.min(guesses.length + 1, view.total)} of {view.total}</p>}
    </div>
  );
}

"use client";
import { useState } from "react";
import { useGame } from "../context";
import type { CrowdGuessView } from "./types";

export default function CrowdGuess() {
  const { view, submit, busy, error } = useGame<number, CrowdGuessView>();
  const [value, setValue] = useState(50);
  const a = view.answer;
  const shown = view.guess ?? value;

  return (
    <div className="space-y-4">
      <div className="chunky p-5 text-center">
        <div className="text-xs font-medium text-muted">What percent?</div>
        <h2 className="mt-1 font-display text-xl font-semibold leading-snug">{view.question}</h2>
      </div>

      <div className="chunky space-y-4 p-5">
        <div className="text-center font-display text-5xl font-semibold tabular-nums">{shown}%</div>
        {/* Track: your guess, and once revealed the true answer */}
        <div className="relative h-3 rounded-full bg-ink/[0.07]">
          <div className="absolute inset-y-0 left-0 rounded-full bg-ink/25" style={{ width: `${shown}%` }} />
          {a && (
            <div className="absolute -top-2 h-7 w-1 -translate-x-1/2 rounded-full bg-good animate-pop" style={{ left: `${a.value}%` }} title={`Answer: ${a.value}%`} />
          )}
        </div>
        {!a && (
          <>
            <input
              type="range"
              min={0}
              max={100}
              value={value}
              onChange={(e) => setValue(Number(e.target.value))}
              aria-label="Your guess in percent"
              className="w-full accent-ink"
            />
            <div className="flex items-center justify-center gap-2">
              {[-5, -1, 1, 5].map((d) => (
                <button key={d} type="button" onClick={() => setValue((v) => Math.min(100, Math.max(0, v + d)))} className="press rounded-full border border-line px-3 py-1 text-sm font-medium tabular-nums">
                  {d > 0 ? `+${d}` : d}
                </button>
              ))}
            </div>
            <button disabled={busy} onClick={() => submit(value)} className="press w-full rounded-2xl bg-ink py-3 font-display text-lg font-semibold text-paper disabled:opacity-50">
              {busy ? "…" : "Lock it in"}
            </button>
          </>
        )}
      </div>

      {a && (
        <div className="chunky p-4 text-center animate-pop">
          <div className="text-sm text-muted">The answer is</div>
          <div className="font-display text-4xl font-semibold tabular-nums">{a.value}%</div>
          <div className="mt-1 font-medium">{a.off === 0 ? "🎯 Spot on!" : `You were off by ${a.off} point${a.off === 1 ? "" : "s"}`}</div>
          <div className="mt-2 text-xs text-muted">
            Source:{" "}
            {a.url ? <a href={a.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{a.source}</a> : a.source}
            {a.year ? `, ${a.year}` : ""}
          </div>
        </div>
      )}
      {error && <p className="text-center text-sm font-semibold text-bad">{error}</p>}
    </div>
  );
}

"use client";
import { useState } from "react";
import { useGame } from "../context";
import type { HalfwayView } from "./types";

const toneCls = { good: "bg-good text-onbright", close: "bg-close text-onbright", bad: "bg-bad text-white" };

export default function Halfway() {
  const { view, submit, busy, result, error } = useGame<number, HalfwayView>();
  const [input, setInput] = useState("");
  const canGuess = !result && view.rows.length < view.maxTries;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const n = Number(input);
    if (!Number.isInteger(n) || n < 1 || n > 3000) return;
    await submit(n);
    setInput("");
  }

  const Event = ({ label, year }: { label: string; year?: number }) => (
    <div className="chunky flex min-h-24 flex-1 flex-col justify-center p-4 text-center">
      <div className="font-display text-base font-semibold leading-snug">{label}</div>
      {year !== undefined && <div className="mt-1 text-sm font-semibold tabular-nums text-muted animate-pop">{year}</div>}
    </div>
  );

  return (
    <div className="space-y-4">
      <p className="text-center text-sm font-medium text-muted">Which year is exactly halfway between…</p>
      <div className="flex items-stretch gap-2">
        <Event label={view.a} year={view.answer?.aYear} />
        <div className="grid place-items-center text-sm font-semibold text-muted">and</div>
        <Event label={view.b} year={view.answer?.bYear} />
      </div>

      <ol className="space-y-2">
        {Array.from({ length: view.maxTries }).map((_, i) => {
          const r = view.rows[i];
          if (!r) return <li key={i} className="h-12 rounded-xl border border-dashed border-line" />;
          return (
            <li key={i} className={`chunky-sm flex h-12 items-center justify-between px-4 font-semibold animate-pop ${toneCls[r.tone]}`}>
              <span className="font-display text-lg tabular-nums">{r.guess}</span>
              <span className="text-sm">{r.direction === "exact" ? "🎯 Exactly right" : r.direction === "later" ? "⬆️ Later" : "⬇️ Earlier"}</span>
            </li>
          );
        })}
      </ol>

      {view.answer && (
        <div className="chunky p-4 text-center animate-pop">
          <div className="text-sm text-muted">Halfway between {view.answer.aYear} and {view.answer.bYear} is</div>
          <div className="font-display text-4xl font-semibold tabular-nums">{view.answer.mid}</div>
        </div>
      )}

      {canGuess && (
        <form onSubmit={onSubmit} className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value.replace(/\D/g, "").slice(0, 4))}
            inputMode="numeric"
            autoComplete="off"
            placeholder="Halfway year"
            aria-label="Year guess"
            className="chunky-sm min-w-0 flex-1 bg-card px-4 py-3 font-display text-xl font-semibold tabular-nums outline-none focus:ring-2 focus:ring-ink/20"
          />
          <button disabled={busy || !input} className="press rounded-2xl bg-ink px-6 font-display text-lg font-semibold text-paper disabled:opacity-50">
            {busy ? "…" : "Guess"}
          </button>
        </form>
      )}
      {error && <p className="text-center text-sm font-semibold text-bad">{error}</p>}
      {canGuess && <p className="text-center text-sm text-muted">Guess {view.rows.length + 1} of {view.maxTries}</p>}
    </div>
  );
}

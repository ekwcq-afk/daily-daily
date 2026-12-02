"use client";
import { useState } from "react";
import { useGame } from "../context";
import type { HowManyView } from "./types";

const toneCls = { good: "bg-good text-onbright", close: "bg-close text-onbright", bad: "bg-bad text-white" };

export default function HowMany() {
  const { view, submit, busy, result, error } = useGame<number, HowManyView>();
  const [input, setInput] = useState("");
  const [shake, setShake] = useState(false);
  const canGuess = !result && view.rows.length < view.maxTries;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const n = Number(input.replace(/[^\d]/g, ""));
    if (!n) {
      setShake(true);
      setTimeout(() => setShake(false), 400);
      return;
    }
    await submit(n);
    setInput("");
  }

  return (
    <div className="space-y-4">
      <h2 className="text-center font-display text-xl font-semibold">{view.prompt}</h2>
      <div className="chunky overflow-hidden">
        {/* Drawn by our server: the markup is ours, never user input. */}
        <div className="aspect-square w-full [&>svg]:h-full [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: view.svg }} />
      </div>

      <ol className="space-y-2">
        {Array.from({ length: view.maxTries }).map((_, i) => {
          const r = view.rows[i];
          if (!r) return <li key={i} className="h-12 rounded-xl border border-dashed border-line" />;
          return (
            <li key={i} className={`chunky-sm flex h-12 items-center justify-between px-4 font-semibold animate-pop ${toneCls[r.tone]}`}>
              <span className="font-display text-lg tabular-nums">{r.guess.toLocaleString("en-US")}</span>
              <span className="text-sm">{r.direction === "exact" ? "🎯 Exact!" : `${r.direction === "higher" ? "⬆️ More" : "⬇️ Fewer"} · ${r.pctOff}% off`}</span>
            </li>
          );
        })}
      </ol>

      {view.answer !== null && (
        <div className="chunky p-4 text-center animate-pop">
          <div className="text-sm text-muted">There were exactly</div>
          <div className="font-display text-4xl font-semibold tabular-nums">{view.answer.toLocaleString("en-US")}</div>
        </div>
      )}

      {canGuess && (
        <form onSubmit={onSubmit} className={`flex gap-2 ${shake ? "animate-shake" : ""}`}>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value.replace(/[^\d]/g, "").slice(0, 6))}
            inputMode="numeric"
            autoComplete="off"
            placeholder="Your guess"
            aria-label="How many?"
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

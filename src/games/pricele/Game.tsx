"use client";
/* eslint-disable @next/next/no-img-element */
import { useState } from "react";
import { useGame } from "../context";
import type { PriceleView } from "./types";

const usd = (n: number) => "$" + Math.round(n).toLocaleString("en-US");

/** "450k" → 450000, "1.2m" → 1200000, "$725,000" → 725000 */
export function parsePrice(input: string): number | null {
  const s = input.trim().toLowerCase().replace(/[$,\s]/g, "");
  const m = s.match(/^(\d+(?:\.\d+)?)([km])?$/);
  if (!m) return null;
  const n = parseFloat(m[1]) * (m[2] === "m" ? 1e6 : m[2] === "k" ? 1e3 : 1);
  return n >= 1000 ? Math.round(n) : null;
}

function formatTyping(raw: string) {
  const s = raw.replace(/[^\d.kKmM]/g, "");
  if (/[kKmM.]/.test(s)) return s ? "$" + s : "";
  return s ? "$" + Number(s).toLocaleString("en-US") : "";
}

const toneCls = { good: "bg-good text-onbright", close: "bg-close text-onbright", bad: "bg-bad text-white" };

export default function Pricele() {
  const { view, submit, busy, result, error } = useGame<number, PriceleView>();
  const [photo, setPhoto] = useState(0);
  const [input, setInput] = useState("");
  const [shake, setShake] = useState(false);

  const current = Math.min(photo, view.photos.length - 1);
  const canGuess = !result && view.rows.length < view.maxGuesses;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const n = parsePrice(input);
    if (!n) {
      setShake(true);
      setTimeout(() => setShake(false), 400);
      return;
    }
    const before = view.photos.length;
    await submit(n);
    setInput("");
    setPhoto(before); // jump to the newly revealed photo (clamped if none)
  }

  return (
    <div className="space-y-4">
      {/* Photo */}
      <div className="chunky overflow-hidden">
        <div className="relative aspect-[4/3] bg-black/5">
          <img key={view.photos[current]} src={view.photos[current]} alt={`Listing photo ${current + 1}`} className="h-full w-full object-cover animate-pop" />
          <span className="absolute right-3 top-3 rounded-full bg-black/70 px-2.5 py-1 text-xs font-bold text-white">
            {current + 1}/{view.totalPhotos}
          </span>
        </div>
        <div className="flex gap-2 overflow-x-auto p-2">
          {Array.from({ length: view.totalPhotos }).map((_, i) =>
            i < view.photos.length ? (
              <button key={i} onClick={() => setPhoto(i)} aria-label={`Photo ${i + 1}`}
                className={`h-12 w-16 shrink-0 overflow-hidden rounded-lg border-2 ${i === current ? "border-ink" : "border-transparent opacity-70"}`}>
                <img src={view.photos[i]} alt="" className="h-full w-full object-cover" />
              </button>
            ) : (
              <div key={i} className="grid h-12 w-16 shrink-0 place-items-center rounded-lg border-2 border-dashed border-ink/30 text-lg" title="Unlocks after a miss">🔒</div>
            ),
          )}
        </div>
      </div>

      {/* Details */}
      <div className="grid grid-cols-2 gap-2">
        {view.details.map((d) => (
          <div key={d.label} className="chunky-sm bg-card px-3 py-2 animate-rise">
            <div className="text-[11px] font-bold uppercase tracking-wide text-muted">{d.label}</div>
            <div className="font-display text-lg font-extrabold">{d.value}</div>
          </div>
        ))}
        {Array.from({ length: view.hiddenDetails }).map((_, i) => (
          <div key={i} className="grid place-items-center rounded-[0.8rem] border-2 border-dashed border-ink/30 px-3 py-2 text-sm font-semibold text-muted">🔒 Miss to unlock</div>
        ))}
      </div>

      {/* Guesses */}
      <ol className="space-y-2">
        {Array.from({ length: view.maxGuesses }).map((_, i) => {
          const r = view.rows[i];
          if (!r) return <li key={i} className="h-12 rounded-xl border-2 border-dashed border-ink/20" />;
          return (
            <li key={i} className={`chunky-sm flex h-12 items-center justify-between px-3 font-bold animate-pop ${toneCls[r.tone]}`}>
              <span className="font-display text-lg">{usd(r.guess)}</span>
              <span className="text-sm">
                {r.direction === "exact" ? "🎯 Exact!" : r.direction === "higher" ? "⬆️ Higher" : "⬇️ Lower"} · {r.pctOff}% off
              </span>
            </li>
          );
        })}
      </ol>

      {view.answer !== null && (
        <div className="chunky bg-card p-4 text-center animate-pop">
          <div className="text-sm font-bold uppercase text-muted">Sold for</div>
          <div className="font-display text-4xl font-extrabold">{usd(view.answer)}</div>
        </div>
      )}

      {canGuess && (
        <form onSubmit={onSubmit} className={`flex gap-2 ${shake ? "animate-shake" : ""}`}>
          <input
            value={input}
            onChange={(e) => setInput(formatTyping(e.target.value))}
            inputMode="decimal"
            autoComplete="off"
            placeholder="$450,000 or 450k"
            aria-label="Your price guess"
            className="chunky-sm min-w-0 flex-1 bg-card px-4 py-3 font-display text-xl font-extrabold outline-none focus:ring-4 focus:ring-teal-300"
          />
          <button disabled={busy || !input} className="chunky-sm press bg-ink px-5 font-display text-lg font-extrabold text-paper disabled:opacity-50">
            {busy ? "…" : "Guess"}
          </button>
        </form>
      )}
      {error && <p className="text-center text-sm font-semibold text-bad">{error}</p>}
      {canGuess && <p className="text-center text-sm text-muted">Guess {view.rows.length + 1} of {view.maxGuesses}</p>}
    </div>
  );
}

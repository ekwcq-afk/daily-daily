"use client";
/* eslint-disable @next/next/no-img-element */
import { useMemo, useState } from "react";
import { useGame } from "../context";
import type { PriceleView } from "./types";
import { TIER_COUNT, tierLabel } from "./tiers";

/** "FR" → 🇫🇷 */
const flag = (cc: string | null) =>
  cc && /^[A-Z]{2}$/.test(cc) ? String.fromCodePoint(...[...cc].map((c) => 0x1f1a5 + c.charCodeAt(0))) : "🏠";

const toneCls = { good: "bg-good text-onbright", close: "bg-close text-onbright", bad: "bg-bad text-white" };
const directionText = { exact: "🎯 Right tier!", near: "So close: one tier away", higher: "⬆️ Higher", lower: "⬇️ Lower" };

/** Tiers still possible given the feedback so far (same rules as the server). */
function possibleTiers(rows: PriceleView["rows"]) {
  const ok: boolean[] = [];
  for (let t = 0; t < TIER_COUNT; t++) {
    ok.push(
      rows.every((r) => {
        const off = Math.abs(r.guess - t);
        if (r.direction === "exact") return off === 0;
        if (r.direction === "near") return off === 1;
        return off >= 2 && (r.direction === "higher" ? t > r.guess : t < r.guess);
      }),
    );
  }
  return ok;
}

export default function Pricele() {
  const { view, submit, busy, result, error } = useGame<number, PriceleView>();
  const [photo, setPhoto] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);

  const current = Math.min(photo, view.photos.length - 1);
  const canGuess = !result && view.rows.length < view.maxGuesses;
  const possible = useMemo(() => possibleTiers(view.rows), [view.rows]);
  const guessed = new Set(view.rows.map((r) => r.guess));

  async function onGuess() {
    if (picked === null) return;
    const before = view.photos.length;
    await submit(picked);
    setPicked(null);
    setPhoto(before); // jump to the newly revealed photo (clamped if none)
  }

  return (
    <div className="space-y-4">
      {/* Photo */}
      <div className="chunky overflow-hidden">
        <div className="relative aspect-[4/3] bg-black/5">
          {view.photos.length ? (
            <img key={view.photos[current]} src={view.photos[current]} alt={`Photo ${current + 1} of the home`} className="h-full w-full object-cover animate-pop" />
          ) : (
            <div className="grid h-full w-full place-items-center bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900">
              <div className="text-center">
                <div className="text-7xl">{flag(view.country)}</div>
                <div className="mt-3 px-6 font-display text-2xl font-semibold">{view.location}</div>
              </div>
            </div>
          )}
          <span className="absolute left-3 top-3 rounded-full bg-black/70 px-3 py-1 text-sm font-bold text-white">📍 {view.location}</span>
          {view.totalPhotos > 0 && (
            <span className="absolute right-3 top-3 rounded-full bg-black/70 px-2.5 py-1 text-xs font-bold text-white">
              {current + 1}/{view.totalPhotos}
            </span>
          )}
        </div>
        {view.totalPhotos > 1 && (
          <div className="flex gap-2 overflow-x-auto p-2">
            {Array.from({ length: view.totalPhotos }).map((_, i) =>
              i < view.photos.length ? (
                <button key={i} onClick={() => setPhoto(i)} aria-label={`Photo ${i + 1}`}
                  className={`h-12 w-16 shrink-0 overflow-hidden rounded-lg border-2 ${i === current ? "border-ink" : "border-transparent opacity-70"}`}>
                  <img src={view.photos[i]} alt={`Photo ${i + 1} of the home`} className="h-full w-full object-cover" />
                </button>
              ) : (
                <div key={i} className="grid h-12 w-16 shrink-0 place-items-center rounded-lg border border-dashed border-line text-lg" title="Unlocks after a miss">🔒</div>
              ),
            )}
          </div>
        )}
        {view.photoCredit && <p className="px-3 pb-2 text-[11px] text-muted">{view.photoCredit}</p>}
      </div>

      {/* Clues */}
      <div className="grid grid-cols-2 gap-2">
        {view.details.map((d) => (
          <div key={d.label + d.value} className="chunky-sm bg-card px-3 py-2 animate-rise">
            <div className="text-[11px] font-bold uppercase tracking-wide text-muted">{d.label}</div>
            <div className="font-display text-lg font-bold">{d.value}</div>
          </div>
        ))}
        {Array.from({ length: view.hiddenDetails }).map((_, i) => (
          <div key={i} className="grid place-items-center rounded-[0.8rem] border border-dashed border-line px-3 py-2 text-sm font-semibold text-muted">🔒 Miss to unlock</div>
        ))}
      </div>

      {/* Guesses */}
      <ol className="space-y-2">
        {Array.from({ length: view.maxGuesses }).map((_, i) => {
          const r = view.rows[i];
          if (!r) return <li key={i} className="h-12 rounded-xl border border-dashed border-line" />;
          return (
            <li key={i} className={`chunky-sm flex h-12 items-center justify-between px-3 font-bold animate-pop ${toneCls[r.tone]}`}>
              <span className="font-display text-lg">{tierLabel(r.guess)}</span>
              <span className="text-sm">{directionText[r.direction]}</span>
            </li>
          );
        })}
      </ol>

      {view.answer !== null && (
        <div className="chunky bg-card p-4 text-center animate-pop">
          <div className="text-sm font-bold uppercase text-muted">Sold in the range</div>
          <div className="font-display text-4xl font-bold">{tierLabel(view.answer)}</div>
          {view.localRange && <div className="mt-1 text-sm text-muted">≈ {view.localRange} in local currency</div>}
        </div>
      )}

      {/* Tier picker */}
      {canGuess && (
        <div className="space-y-3">
          <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
            {Array.from({ length: TIER_COUNT }).map((_, t) => {
              const ruledOut = !possible[t] || guessed.has(t);
              return (
                <button
                  key={t}
                  type="button"
                  disabled={busy || ruledOut}
                  onClick={() => setPicked(t)}
                  aria-pressed={picked === t}
                  className={`rounded-xl border px-1 py-2 text-xs font-bold transition sm:text-sm ${
                    picked === t ? "border-ink bg-ink text-paper" : ruledOut ? "border-transparent text-muted/40 line-through" : "border-line bg-card hover:border-ink/40"
                  }`}
                >
                  {tierLabel(t)}
                </button>
              );
            })}
          </div>
          <button
            onClick={onGuess}
            disabled={busy || picked === null}
            className="chunky-sm press w-full bg-ink py-3 font-display text-lg font-bold text-paper disabled:opacity-50"
          >
            {busy ? "…" : picked === null ? "Pick a price range" : `Guess ${tierLabel(picked)}`}
          </button>
        </div>
      )}
      {error && <p className="text-center text-sm font-semibold text-bad">{error}</p>}
      {canGuess && <p className="text-center text-sm text-muted">Guess {view.rows.length + 1} of {view.maxGuesses}</p>}
      {view.dataCredit && <p className="text-center text-[11px] text-muted">{view.dataCredit}</p>}
    </div>
  );
}

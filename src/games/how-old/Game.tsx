"use client";
/* eslint-disable @next/next/no-img-element */
import { useState } from "react";
import { useGame } from "../context";
import type { HowOldView } from "./types";

const toneCls = { good: "bg-good text-onbright", close: "bg-close text-onbright", bad: "bg-bad text-white" };

export default function HowOld() {
  const { view, submit, busy, result, error } = useGame<number, HowOldView>();
  const [input, setInput] = useState("");
  const [photoFailed, setPhotoFailed] = useState(false);
  const canGuess = !result && view.rows.length < view.maxTries;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const n = Number(input);
    if (!Number.isInteger(n) || n < 1 || n > 130) return;
    await submit(n);
    setInput("");
  }

  return (
    <div className="space-y-4">
      <figure className="chunky overflow-hidden">
        <div className="relative aspect-[4/5] w-full bg-ink/5">
          {photoFailed ? (
            <div className="grid h-full w-full place-items-center bg-gradient-to-br from-rose-200 to-fuchsia-200 dark:from-rose-900/60 dark:to-fuchsia-900/60">
              <span className="font-display text-6xl font-semibold text-ink/70">{view.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}</span>
            </div>
          ) : (
            <img src={view.photo} alt={`Photo of ${view.name}`} className="h-full w-full object-cover object-[50%_22%]" onError={() => setPhotoFailed(true)} referrerPolicy="no-referrer" />
          )}
          {view.photoTaken && <span className="absolute right-3 top-3 rounded-full bg-black/65 px-2.5 py-1 text-xs font-semibold text-white">Taken {view.photoTaken}</span>}
        </div>
        <figcaption className="space-y-1 p-4">
          <div className="text-xs font-medium text-muted">How old were they in this photo?</div>
          <div className="font-display text-2xl font-semibold">{view.name}</div>
          {view.known && <div className="text-sm text-muted">{view.known}</div>}
          {view.photoCredit && (
            <div className="pt-1 text-[11px] text-muted">
              {view.photoPage ? <a href={view.photoPage} target="_blank" rel="noopener noreferrer" className="underline-offset-2 hover:underline">{view.photoCredit}</a> : view.photoCredit}
            </div>
          )}
        </figcaption>
      </figure>

      <ol className="space-y-2">
        {Array.from({ length: view.maxTries }).map((_, i) => {
          const r = view.rows[i];
          if (!r) return <li key={i} className="h-12 rounded-xl border border-dashed border-line" />;
          return (
            <li key={i} className={`chunky-sm flex h-12 items-center justify-between px-4 font-semibold animate-pop ${toneCls[r.tone]}`}>
              <span className="font-display text-lg tabular-nums">{r.guess}</span>
              <span className="text-sm">{r.direction === "exact" ? "🎯 Exactly right" : r.direction === "older" ? "⬆️ Older" : "⬇️ Younger"}</span>
            </li>
          );
        })}
      </ol>

      {view.answer && (
        <div className="chunky p-4 text-center animate-pop">
          <div className="text-sm text-muted">In this photo, {view.name} was</div>
          <div className="font-display text-4xl font-semibold tabular-nums">{view.answer.age}</div>
          <div className="mt-1 text-sm text-muted">
            Born {view.answer.born} · photo taken {view.answer.taken}
            {view.answer.source && (
              <> · <a href={view.answer.source} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">source</a></>
            )}
          </div>
        </div>
      )}

      {canGuess && (
        <form onSubmit={onSubmit} className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value.replace(/\D/g, "").slice(0, 3))}
            inputMode="numeric"
            autoComplete="off"
            placeholder="Their age in this photo"
            aria-label="Age guess"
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

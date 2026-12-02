"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useGame } from "../context";
import type { TenView } from "./types";
import { secs, signedOff } from "./format";
import { readJSON, writeJSON } from "@/lib/storage";
import { TEN_BANDS, toneOf } from "@/lib/scoring";

const toneCls = { good: "bg-good text-onbright", close: "bg-close text-onbright", bad: "bg-bad text-white" };

export default function Ten() {
  const { view, submit, busy, result, error, date } = useGame<number, TenView>();
  const [running, setRunning] = useState(false);
  const [shown, setShown] = useState(0); // ms on the display while visible
  const [hidden, setHidden] = useState(false);
  const [last, setLast] = useState<number | null>(null);
  const start = useRef(0);
  const raf = useRef(0);

  const tick = useCallback(() => {
    const ms = performance.now() - start.current;
    if (ms >= view.visibleFor * 1000) {
      setHidden(true);
      return; // stop drawing once hidden
    }
    setShown(ms);
    raf.current = requestAnimationFrame(tick);
  }, [view.visibleFor]);

  const canPlay = !result && view.tries.length < view.maxTries && !busy;
  // Set while the timer is running. A refresh spends the try, same as the other timing games.
  const startedKey = `ten:started:${date}:${view.tries.length}`;

  useEffect(() => {
    if (canPlay && readJSON(startedKey, false)) {
      writeJSON(startedKey, false);
      submit(120_000);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const press = useCallback(() => {
    if (!running) {
      if (!canPlay) return;
      setLast(null);
      setHidden(false);
      setShown(0);
      start.current = performance.now();
      writeJSON(startedKey, true);
      setRunning(true);
      raf.current = requestAnimationFrame(tick);
    } else {
      const ms = performance.now() - start.current;
      cancelAnimationFrame(raf.current);
      setRunning(false);
      setLast(ms);
      writeJSON(startedKey, false);
      submit(Math.round(ms));
    }
  }, [running, canPlay, tick, submit, startedKey]);

  // Space / Enter also start and stop.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.code === "Space" || e.code === "Enter") && !(e.target instanceof HTMLInputElement)) {
        e.preventDefault();
        if (!e.repeat) press();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [press]);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const lastTry = view.tries.at(-1);
  const display = running ? (hidden ? "?.??" : secs(shown)) : last !== null && lastTry ? secs(lastTry.ms) : "0.00";

  return (
    <div className="space-y-4">
      <div className="chunky grid place-items-center gap-2 px-4 py-12">
        <div className="text-xs font-medium text-muted">Target {secs(view.targetMs)}s</div>
        <div className={`font-display text-8xl font-semibold tabular-nums tracking-tighter transition-opacity duration-300 ${running && hidden ? "opacity-40" : ""}`}>{display}</div>
        {!running && last !== null && lastTry && <div className="font-display text-xl font-bold animate-pop">{signedOff(lastTry.offMs)}</div>}
        {running && <div className="text-sm text-muted">{hidden ? "Timer hidden. Trust your gut…" : "Watch the rhythm…"}</div>}
      </div>

      {canPlay || running ? (
        <button
          onPointerDown={(e) => {
            e.preventDefault();
            press();
          }}
          className={`press w-full select-none rounded-2xl py-5 font-display text-2xl font-semibold ${running ? "bg-bad text-white" : "bg-ink text-paper"}`}
        >
          {running ? "STOP" : view.tries.length ? "Try again" : "Start"}
        </button>
      ) : null}
      {canPlay && !running && <p className="text-center text-sm text-muted">Try {view.tries.length + 1} of {view.maxTries} · tap, or press space</p>}

      <ol className="space-y-2">
        {Array.from({ length: view.maxTries }).map((_, i) => {
          const t = view.tries[i];
          if (!t) return <li key={i} className="h-12 rounded-xl border border-dashed border-line" />;
          const best = view.bestOffMs === t.offMs;
          return (
            <li key={i} className={`chunky-sm flex h-12 items-center justify-between px-4 font-bold animate-pop ${toneCls[toneOf(Math.abs(t.offMs), TEN_BANDS, false, true)]}`}>
              <span className="font-display text-lg tabular-nums">{secs(t.ms)}s</span>
              <span className="text-sm tabular-nums">{signedOff(t.offMs)}{best && view.tries.length > 1 ? " · best" : ""}</span>
            </li>
          );
        })}
      </ol>
      {error && <p className="text-center text-sm font-semibold text-bad">{error}</p>}
    </div>
  );
}

"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useGame } from "../context";
import type { TenView } from "./types";
import { secs, signedOff } from "./format";

const tone = (off: number) => (Math.abs(off) < 50 ? "bg-good text-onbright" : Math.abs(off) < 250 ? "bg-close text-onbright" : "bg-bad text-white");

export default function Ten() {
  const { view, submit, busy, result, error } = useGame<number, TenView>();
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

  const press = useCallback(() => {
    if (!running) {
      if (!canPlay) return;
      setLast(null);
      setHidden(false);
      setShown(0);
      start.current = performance.now();
      setRunning(true);
      raf.current = requestAnimationFrame(tick);
    } else {
      const ms = performance.now() - start.current;
      cancelAnimationFrame(raf.current);
      setRunning(false);
      setLast(ms);
      submit(Math.round(ms));
    }
  }, [running, canPlay, tick, submit]);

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
      <div className="chunky grid place-items-center gap-2 bg-gradient-to-br from-amber-300 via-orange-400 to-rose-400 px-4 py-10 text-onbright">
        <div className="text-xs font-bold uppercase tracking-widest opacity-80">Target {secs(view.targetMs)}s</div>
        <div className={`font-display text-7xl font-extrabold tabular-nums transition-opacity duration-300 ${running && hidden ? "opacity-40" : ""}`}>{display}</div>
        {!running && last !== null && lastTry && <div className="font-display text-xl font-extrabold animate-pop">{signedOff(lastTry.offMs)}</div>}
        {running && <div className="text-sm font-semibold opacity-80">{hidden ? "Timer hidden. Trust your gut…" : "Watch the rhythm…"}</div>}
      </div>

      {canPlay || running ? (
        <button
          onPointerDown={(e) => {
            e.preventDefault();
            press();
          }}
          className={`chunky press w-full select-none py-6 font-display text-3xl font-extrabold ${running ? "bg-bad text-white" : "bg-ink text-paper"}`}
        >
          {running ? "STOP" : view.tries.length ? "Try again" : "Start"}
        </button>
      ) : null}
      {canPlay && !running && <p className="text-center text-sm text-muted">Try {view.tries.length + 1} of {view.maxTries} · tap, or press space</p>}

      <ol className="space-y-2">
        {Array.from({ length: view.maxTries }).map((_, i) => {
          const t = view.tries[i];
          if (!t) return <li key={i} className="h-12 rounded-xl border-2 border-dashed border-ink/20" />;
          const best = view.bestOffMs === t.offMs;
          return (
            <li key={i} className={`chunky-sm flex h-12 items-center justify-between px-4 font-bold animate-pop ${tone(t.offMs)}`}>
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

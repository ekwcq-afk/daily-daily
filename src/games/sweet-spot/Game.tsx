"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useGame } from "../context";
import { fitCanvas, onCanvasResize } from "@/lib/canvas";
import type { SweetSpotGuess, SweetSpotView } from "./types";
import { posAt, START_SPEED, SPEEDUP } from "./sim";
import { readJSON, writeJSON } from "@/lib/storage";

const W = 440, H = 150, X0 = 24, X1 = W - 24, BY = 70, BH = 26;
const toneCls = { good: "bg-good text-onbright", close: "bg-close text-onbright", bad: "bg-bad text-white" };

export default function SweetSpot() {
  const { view, submit, busy, result, error, date } = useGame<SweetSpotGuess, SweetSpotView>();
  const canvas = useRef<HTMLCanvasElement>(null);
  const run = useRef({ active: false, t0: 0, taps: [] as number[], hits: 0, speed: START_SPEED, d: 0, last: 0, raf: 0, flash: "" as "" | "hit" | "miss" });
  const [hits, setHits] = useState(0);
  const [running, setRunning] = useState(false);
  const [msg, setMsg] = useState("");
  const runsLeft = view.runs - view.results.length;
  const canPlay = !result && runsLeft > 0 && !busy;
  const startedKey = `sweet-spot:started:${date}:${view.results.length}`;

  const draw = useCallback(() => {
    const cv = canvas.current;
    if (!cv) return;
    const ctx = fitCanvas(cv, W, H);
    const dark = document.documentElement.classList.contains("dark");
    const ink = dark ? "#f2f3f5" : "#111318", soft = dark ? "rgba(255,255,255,0.07)" : "rgba(17,19,24,0.06)", line = dark ? "rgba(255,255,255,0.12)" : "rgba(17,19,24,0.12)";
    const r = run.current, len = X1 - X0;
    const z = view.zones[Math.min(r.hits, view.zones.length - 1)];
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = soft; ctx.beginPath(); ctx.roundRect(X0, BY, len, BH, BH / 2); ctx.fill();
    ctx.fillStyle = r.flash === "miss" ? "#f2545b" : "#22c55e";
    ctx.beginPath(); ctx.roundRect(X0 + (z.c - z.w / 2) * len, BY, z.w * len, BH, 6); ctx.fill();
    ctx.fillStyle = line; for (let i = 1; i < 10; i++) ctx.fillRect(X0 + (len * i) / 10 - 0.5, BY + BH + 8, 1, 6);
    const x = X0 + posAt(r.d) * len;
    ctx.fillStyle = ink; ctx.beginPath(); ctx.roundRect(x - 2, BY - 18, 4, BH + 36, 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x - 8, BY - 24); ctx.lineTo(x + 8, BY - 24); ctx.lineTo(x, BY - 14); ctx.closePath(); ctx.fill();
    if (r.flash === "hit") { ctx.strokeStyle = "#22c55e"; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(X0 - 4, BY - 4, len + 8, BH + 8, BH / 2 + 4); ctx.stroke(); }
  }, [view.zones]);
  useEffect(() => (canvas.current ? onCanvasResize(canvas.current, () => draw()) : undefined), [draw]);

  useEffect(() => { draw(); }, [draw, view.results.length]);
  useEffect(() => () => cancelAnimationFrame(run.current.raf), []);

  // Left mid-run (reload)? That run counts as it stood, so reloading can't erase a miss.
  useEffect(() => {
    const saved = readJSON<number[] | null>(startedKey, null);
    if (saved && canPlay) {
      writeJSON(startedKey, null);
      submit(saved.length ? saved : [60]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function start() {
    const r = run.current;
    Object.assign(r, { active: true, t0: performance.now(), taps: [], hits: 0, speed: START_SPEED, d: 0, last: 0, flash: "" });
    writeJSON(startedKey, []);
    setHits(0); setRunning(true); setMsg("Tap when the needle is in the green.");
    const loop = (t: number) => {
      const el = t - r.t0;
      r.d += (r.speed * (el - r.last)) / 1000;
      r.last = el;
      draw();
      if (r.active) r.raf = requestAnimationFrame(loop);
    };
    r.raf = requestAnimationFrame(loop);
  }

  async function tap() {
    if (!canPlay) return;
    const r = run.current;
    if (!r.active) return start();
    const t = Math.round(performance.now() - r.t0);
    if (r.taps.length && t < r.taps[r.taps.length - 1] + 60) return;
    // Advance to the exact tap moment, then judge.
    r.d += (r.speed * (t - r.last)) / 1000; r.last = t;
    r.taps.push(t);
    writeJSON(startedKey, r.taps);
    const z = view.zones[Math.min(r.hits, view.zones.length - 1)];
    if (Math.abs(posAt(r.d) - z.c) <= z.w / 2) {
      r.hits++; r.speed *= SPEEDUP; r.flash = "hit"; setHits(r.hits);
      window.setTimeout(() => { if (r.flash === "hit") r.flash = ""; }, 160);
      return;
    }
    r.active = false; cancelAnimationFrame(r.raf); r.flash = "miss"; draw();
    setRunning(false);
    setMsg(`Missed. ${r.hits} hit${r.hits === 1 ? "" : "s"} this run.`);
    writeJSON(startedKey, null);
    await submit(r.taps);
    window.setTimeout(() => { r.flash = ""; r.d = 0; r.hits = 0; draw(); }, 700);
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.code === "Space" || e.code === "Enter") && !(e.target instanceof HTMLInputElement) && !(e.target instanceof HTMLButtonElement)) {
        e.preventDefault();
        if (!e.repeat) tap();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <div className="space-y-4">
      <div className="flex items-end justify-between px-1">
        <div>
          <div className="text-xs text-muted">Hits this run</div>
          <div className="font-display text-5xl font-semibold leading-none tabular-nums">{running ? hits : (view.results.at(-1)?.hits ?? 0)}</div>
        </div>
        <div className="text-right">
          <div className="text-xs text-muted">Runs left</div>
          <div className="mt-1.5 flex justify-end gap-1.5">
            {Array.from({ length: view.runs }).map((_, i) => (
              <span key={i} className={`h-3 w-3 rounded-full ${i < runsLeft - (running ? 1 : 0) ? "bg-ink" : "bg-ink/15"}`} />
            ))}
          </div>
        </div>
      </div>

      <div className="chunky overflow-hidden" style={{ touchAction: "manipulation" }}>
        <canvas
          ref={canvas}
          className={`block h-auto w-full select-none ${canPlay ? "cursor-pointer" : ""}`}
          aria-label="A needle swings across a bar. Tap to stop it in the green zone."
          onPointerDown={(e) => { e.preventDefault(); tap(); }}
        />
      </div>
      <p className="text-center text-sm text-muted">
        {msg || (canPlay ? `Tap the bar (or press space) to start run ${view.results.length + 1} of ${view.runs}.` : "")}
        {msg && !running && canPlay ? ` Tap to start run ${view.results.length + 1} of ${view.runs}.` : ""}
      </p>

      <div className="grid grid-cols-3 gap-2">
        {Array.from({ length: view.runs }).map((_, i) => {
          const r = view.results[i];
          return r ? (
            <div key={i} className={`chunky-sm grid h-14 place-items-center text-center ${toneCls[r.tone]}`}>
              <span className="font-display text-lg font-semibold leading-tight tabular-nums">{r.hits}<span className="block text-[11px] font-medium opacity-70">run {i + 1}</span></span>
            </div>
          ) : (
            <div key={i} className="grid h-14 place-items-center rounded-xl border border-dashed border-line text-sm text-muted">Run {i + 1}</div>
          );
        })}
      </div>
      {error && <p className="text-center text-sm font-semibold text-bad">{error}</p>}
    </div>
  );
}

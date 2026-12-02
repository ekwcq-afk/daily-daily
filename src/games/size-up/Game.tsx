"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useGame } from "../context";
import type { ShapeKind, SizeUpShape, SizeUpView } from "./types";
import { readJSON, writeJSON } from "@/lib/storage";

const S = 360;
const ICON: Record<ShapeKind, string> = { circle: "⭕", square: "⬛", triangle: "🔺", hexagon: "⬢", star: "⭐" };
const toneCls = { good: "bg-good text-onbright", close: "bg-close text-onbright", bad: "bg-bad text-white" };
type Phase = "ready" | "flash" | "guess" | "reveal";

function shapePath(ctx: CanvasRenderingContext2D, kind: ShapeKind, cx: number, cy: number, size: number) {
  const r = size / 2;
  ctx.beginPath();
  if (kind === "circle") ctx.arc(cx, cy, r, 0, Math.PI * 2);
  else if (kind === "square") ctx.rect(cx - r, cy - r, size, size);
  else {
    const pts = kind === "triangle" ? 3 : kind === "hexagon" ? 6 : 10;
    for (let i = 0; i < pts; i++) {
      const a = -Math.PI / 2 + (i * Math.PI * 2) / pts;
      const rr = kind === "star" && i % 2 ? r * 0.45 : r;
      const x = cx + rr * Math.cos(a), y = cy + rr * Math.sin(a) + (kind === "triangle" ? r * 0.18 : 0);
      if (i) ctx.lineTo(x, y);
      else ctx.moveTo(x, y);
    }
    ctx.closePath();
  }
}

export default function SizeUp() {
  const { view, submit, busy, result, error, date } = useGame<number, SizeUpView>();
  const canvas = useRef<HTMLCanvasElement>(null);
  const done = view.results.length;
  const finished = view.average !== null;
  // Show the last finished round until the player moves on.
  const [phase, setPhase] = useState<Phase>(done > 0 ? "reveal" : "ready");
  const [round, setRound] = useState(finished ? done - 1 : done > 0 ? done - 1 : 0);
  const [guess, setGuess] = useState(150);
  const [left, setLeft] = useState(view.flashMs);
  const raf = useRef(0);
  const seenKey = (r: number) => `size-up:seen:${date}:${r}`;
  const shape: SizeUpShape | undefined = view.shapes[round];

  // Reloaded after peeking at the current shape? Go straight to guessing, no second look.
  useEffect(() => {
    if (!finished && phase === "ready" && readJSON(seenKey(round), false)) startGuess();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const draw = useCallback(() => {
    const cv = canvas.current;
    if (!cv || !shape) return;
    const ctx = cv.getContext("2d")!;
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    if (cv.width !== S * dpr) { cv.width = S * dpr; cv.height = S * dpr; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, S, S);
    const dark = document.documentElement.classList.contains("dark");
    if (phase === "flash") {
      ctx.fillStyle = shape.color; shapePath(ctx, shape.kind, shape.x, shape.y, shape.size); ctx.fill();
    } else if (phase === "guess") {
      ctx.fillStyle = shape.color; ctx.globalAlpha = 0.9; shapePath(ctx, shape.kind, S / 2, S / 2, guess); ctx.fill(); ctx.globalAlpha = 1;
      ctx.fillStyle = dark ? "#f2f3f5" : "#111318"; ctx.beginPath(); ctx.arc(S / 2 + guess / 2, S / 2, 7, 0, Math.PI * 2); ctx.fill();
    } else if (phase === "reveal") {
      const r = view.results[round];
      ctx.fillStyle = shape.color; ctx.globalAlpha = 0.85; shapePath(ctx, shape.kind, S / 2, S / 2, r?.guess ?? guess); ctx.fill(); ctx.globalAlpha = 1;
      ctx.strokeStyle = dark ? "rgba(255,255,255,0.65)" : "rgba(17,19,24,0.6)"; ctx.lineWidth = 2.5; ctx.setLineDash([6, 5]);
      shapePath(ctx, shape.kind, S / 2, S / 2, shape.size); ctx.stroke(); ctx.setLineDash([]);
    }
  }, [phase, shape, guess, round, view.results]);
  useEffect(() => { draw(); }, [draw]);

  function startFlash() {
    writeJSON(seenKey(round), true);
    setPhase("flash");
    const t0 = performance.now();
    const tick = () => {
      const ms = view.flashMs - (performance.now() - t0);
      setLeft(Math.max(0, ms));
      if (ms > 0) raf.current = requestAnimationFrame(tick);
      else startGuess();
    };
    raf.current = requestAnimationFrame(tick);
  }
  function startGuess() {
    const s = view.shapes[round]?.size ?? 150;
    setGuess(s > 170 ? 90 : 240); // start far from the answer
    setPhase("guess");
  }
  async function lockIn() {
    await submit(guess);
    setPhase("reveal");
  }
  function next() {
    setRound(done);
    setPhase("ready");
  }

  const dragging = useRef(false);
  const fromPointer = (e: React.PointerEvent) => {
    const r = canvas.current!.getBoundingClientRect();
    const x = (e.clientX - r.left) * (S / r.width) - S / 2, y = (e.clientY - r.top) * (S / r.height) - S / 2;
    setGuess(Math.max(30, Math.min(320, Math.round(Math.hypot(x, y) * 2))));
  };

  const res = view.results[round];
  return (
    <div className="space-y-4">
      <div className="chunky relative overflow-hidden" style={{ touchAction: "none" }}>
        {phase === "ready" ? (
          <div className="grid aspect-square place-items-center p-8 text-center">
            <div className="space-y-4">
              <div className="text-sm text-muted">Shape {round + 1} of {view.rounds}</div>
              <p className="font-display text-xl font-semibold">It shows for {view.flashMs / 1000} seconds, once.</p>
              <button onClick={startFlash} className="press rounded-2xl bg-ink px-8 py-4 font-display text-lg font-semibold text-paper">Show me</button>
            </div>
          </div>
        ) : (
          <canvas
            ref={canvas}
            className="block aspect-square h-auto w-full"
            aria-label={phase === "guess" ? "Drag to resize the shape" : "Shape"}
            onPointerDown={(e) => { if (phase === "guess") { dragging.current = true; e.currentTarget.setPointerCapture(e.pointerId); fromPointer(e); } }}
            onPointerMove={(e) => { if (dragging.current) fromPointer(e); }}
            onPointerUp={() => { dragging.current = false; }}
          />
        )}
        {phase === "flash" && <span className="absolute right-3 top-3 rounded-full bg-black/65 px-2.5 py-1 text-xs font-semibold tabular-nums text-white">{(left / 1000).toFixed(1)}s</span>}
      </div>

      {phase === "guess" && (
        <div className="space-y-3">
          <p className="text-center text-sm text-muted">Make it the same size: drag on the shape or use the slider.</p>
          <input type="range" min={30} max={320} value={guess} onChange={(e) => setGuess(Number(e.target.value))} aria-label="Shape size" className="w-full accent-ink" />
          <button onClick={lockIn} disabled={busy} className="press w-full rounded-2xl bg-ink py-4 font-display text-lg font-semibold text-paper disabled:opacity-50">
            {busy ? "…" : "Lock it in"}
          </button>
        </div>
      )}
      {phase === "reveal" && res && (
        <div className="space-y-3">
          <p className="text-center text-sm text-muted">
            {res.offPct < 0.5 ? "Spot on!" : `${res.offPct}% ${res.bigger ? "too big" : "too small"}.`} The dashed line is the real size.
          </p>
          {!finished && round === done - 1 && (
            <button onClick={next} className="press w-full rounded-2xl bg-ink py-4 font-display text-lg font-semibold text-paper">Next shape</button>
          )}
        </div>
      )}

      <div className="grid grid-cols-3 gap-2">
        {Array.from({ length: view.rounds }).map((_, i) => {
          const r = view.results[i];
          const s = view.shapes[i];
          return r && s ? (
            <button key={i} onClick={() => { if (finished) { setRound(i); setPhase("reveal"); } }} className={`chunky-sm grid h-14 place-items-center text-center font-display font-semibold tabular-nums ${toneCls[r.tone]}`}>
              <span className="leading-tight">{ICON[s.kind]} {r.match}%<span className="block text-[11px] font-medium opacity-80">{r.offPct}% {r.bigger ? "big" : "small"}</span></span>
            </button>
          ) : (
            <div key={i} className="grid h-14 place-items-center rounded-xl border border-dashed border-line text-sm text-muted">{i + 1}</div>
          );
        })}
      </div>

      {view.average !== null && (
        <div className="chunky p-4 text-center animate-pop">
          <div className="text-sm text-muted">Average match</div>
          <div className="font-display text-4xl font-semibold tabular-nums">{view.average}%</div>
        </div>
      )}
      {error && <p className="text-center text-sm font-semibold text-bad">{error}</p>}
    </div>
  );
}

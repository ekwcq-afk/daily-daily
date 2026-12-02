"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useGame } from "../context";
import type { DcGuess, DeadCenterView } from "./types";

const S = 360;
const toneCls = { good: "bg-good text-onbright", close: "bg-close text-onbright", bad: "bg-bad text-white" };
const toneHex = { good: "#22c55e", close: "#f5b942", bad: "#f2545b" };

export default function DeadCenter() {
  const { view, submit, busy, result, error } = useGame<DcGuess, DeadCenterView>();
  const canvas = useRef<HTMLCanvasElement>(null);
  const done = view.results.length;
  // Show the last finished shape until the player taps "Next shape".
  const [showing, setShowing] = useState(done > 0 ? done - 1 : 0);
  const res = view.results[showing];
  const shape = view.shapes[showing];
  const canTap = !result && !res && !busy;

  const draw = useCallback(() => {
    const cv = canvas.current;
    if (!cv || !shape) return;
    const ctx = cv.getContext("2d")!;
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    if (cv.width !== S * dpr) { cv.width = S * dpr; cv.height = S * dpr; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const dark = document.documentElement.classList.contains("dark");
    const ink = dark ? "#f2f3f5" : "#111318", card = dark ? "#15171c" : "#ffffff";
    ctx.clearRect(0, 0, S, S);
    const path = new Path2D();
    shape.points.forEach(([x, y], i) => (i ? path.lineTo(x, y) : path.moveTo(x, y)));
    path.closePath();
    ctx.fillStyle = shape.color; ctx.fill(path);
    ctx.fillStyle = "rgba(255,255,255,0.12)"; ctx.fill(path);
    if (res) {
      const { center: c, tap: t } = res;
      ctx.strokeStyle = ink; ctx.lineWidth = 2;
      ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(t.x, t.y); ctx.stroke(); ctx.setLineDash([]);
      ctx.beginPath(); ctx.moveTo(c.x - 11, c.y); ctx.lineTo(c.x + 11, c.y); ctx.moveTo(c.x, c.y - 11); ctx.lineTo(c.x, c.y + 11); ctx.stroke();
      ctx.beginPath(); ctx.arc(c.x, c.y, 5, 0, Math.PI * 2); ctx.fillStyle = card; ctx.fill(); ctx.stroke();
      ctx.fillStyle = toneHex[res.tone]; ctx.strokeStyle = card; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(t.x, t.y, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  }, [shape, res]);

  useEffect(() => { draw(); }, [draw]);
  useEffect(() => {
    const obs = new MutationObserver(draw);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => obs.disconnect();
  }, [draw]);

  function onTap(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!canTap) return;
    const r = e.currentTarget.getBoundingClientRect();
    submit({ x: (e.clientX - r.left) * (S / r.width), y: (e.clientY - r.top) * (S / r.height) });
  }

  return (
    <div className="space-y-4">
      <div className="chunky overflow-hidden">
        <canvas ref={canvas} onPointerDown={onTap} className={`block aspect-square h-auto w-full select-none ${canTap ? "cursor-crosshair" : ""}`} aria-label="A shape. Tap its center." />
      </div>
      <p className="text-center text-sm text-muted">
        {res
          ? res.pct <= 2 ? "Dead center!" : `${res.pct}% off. The cross marks the true center.`
          : `Shape ${showing + 1} of ${view.rounds}. Tap its center.`}
      </p>
      {res && !result && showing === done - 1 && done < view.rounds && (
        <button onClick={() => setShowing(done)} className="press w-full rounded-2xl bg-ink py-4 font-display text-lg font-semibold text-paper">Next shape</button>
      )}

      <div className="grid grid-cols-3 gap-2">
        {Array.from({ length: view.rounds }).map((_, i) => {
          const r = view.results[i];
          return r ? (
            <button key={i} onClick={() => setShowing(i)} className={`chunky-sm grid h-14 place-items-center text-center font-display font-semibold tabular-nums ${toneCls[r.tone]} ${i === showing ? "ring-2 ring-ink/30 ring-offset-2 ring-offset-paper" : ""}`}>
              <span className="leading-tight">{r.pct}%<span className="block text-[11px] font-medium opacity-80">shape {i + 1}</span></span>
            </button>
          ) : (
            <div key={i} className="grid h-14 place-items-center rounded-xl border border-dashed border-line text-sm text-muted">Shape {i + 1}</div>
          );
        })}
      </div>
      {view.average !== null && (
        <div className="chunky p-4 text-center animate-pop">
          <div className="text-sm text-muted">Average distance</div>
          <div className="font-display text-4xl font-semibold tabular-nums">{view.average}% off</div>
        </div>
      )}
      {error && <p className="text-center text-sm font-semibold text-bad">{error}</p>}
    </div>
  );
}

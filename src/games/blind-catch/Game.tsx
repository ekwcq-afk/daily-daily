"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useGame } from "../context";
import { fitCanvas, onCanvasResize } from "@/lib/canvas";
import type { BlindCatchView } from "./types";
import { readJSON, writeJSON } from "@/lib/storage";

const W = 440, H = 200, Y = 120, R = 11;
const toneCls = { good: "bg-good text-onbright", close: "bg-close text-onbright", bad: "bg-bad text-white" };

export default function BlindCatch() {
  const { view, submit, busy, result, error, date } = useGame<number, BlindCatchView>();
  const canvas = useRef<HTMLCanvasElement>(null);
  const st = useRef({ rolling: false, t0: 0, raf: 0, x: view.start, reveal: false });
  const [phase, setPhase] = useState<"ready" | "rolling" | "shown">("ready");
  const [msg, setMsg] = useState("");
  const [shownIdx, setShownIdx] = useState(0);
  // While showing a finished roll, keep drawing that roll (the next one is already in view.track).
  const round = phase === "shown" ? shownIdx : Math.min(view.results.length, view.rolls - 1);
  const roll = view.track[round];
  const canPlay = !result && view.results.length < view.rolls && !busy;
  const startedKey = `blind-catch:started:${date}:${view.results.length}`;

  const draw = useCallback((x: number | null, reveal: boolean) => {
    const cv = canvas.current;
    if (!cv || !roll) return;
    const ctx = fitCanvas(cv, W, H);
    const dark = document.documentElement.classList.contains("dark");
    const ink = dark ? "#f2f3f5" : "#111318", soft = dark ? "rgba(255,255,255,0.07)" : "rgba(17,19,24,0.06)";
    const card = dark ? "#15171c" : "#ffffff", muted = dark ? "#8d929e" : "#6b6f7a", accent = dark ? "#7c9cff" : "#3a6df0";
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = soft; ctx.beginPath(); ctx.roundRect(16, Y + R + 2, W - 32, 6, 3); ctx.fill();
    const flag = () => {
      ctx.strokeStyle = ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(roll.flag, Y + R + 6); ctx.lineTo(roll.flag, Y - 54); ctx.stroke();
      ctx.fillStyle = "#f2545b"; ctx.beginPath(); ctx.moveTo(roll.flag, Y - 54); ctx.lineTo(roll.flag + 22, Y - 46); ctx.lineTo(roll.flag, Y - 38); ctx.closePath(); ctx.fill();
    };
    flag();
    if (x !== null) {
      const g = ctx.createRadialGradient(x - 4, Y - 4, 1, x, Y, R);
      g.addColorStop(0, "#fff"); g.addColorStop(0.3, accent); g.addColorStop(1, accent);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, Y, R, 0, Math.PI * 2); ctx.fill();
    }
    if (!reveal) {
      ctx.fillStyle = card; ctx.fillRect(roll.wallX, 30, W - roll.wallX, Y + R + 12 - 30);
      ctx.fillStyle = soft; ctx.fillRect(roll.wallX, 30, W - roll.wallX, Y + R + 12 - 30);
      const wg = ctx.createLinearGradient(roll.wallX, 0, roll.wallX + 16, 0);
      wg.addColorStop(0, "rgba(0,0,0,0.12)"); wg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = wg; ctx.fillRect(roll.wallX, 30, 16, Y + R + 12 - 30);
      flag();
      ctx.setLineDash([4, 4]); ctx.strokeStyle = muted; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(roll.flag, 30); ctx.lineTo(roll.flag, Y + R + 10); ctx.stroke(); ctx.setLineDash([]);
    }
    ctx.fillStyle = muted; ctx.font = "500 12px Inter, sans-serif"; ctx.fillText(`Roll ${round + 1} of ${view.rolls}`, 18, 22);
  }, [roll, round, view.rolls]);
  useEffect(() => (canvas.current ? onCanvasResize(canvas.current, () => { if (!st.current.rolling) draw(phase === "shown" ? st.current.x : view.start, phase === "shown"); }) : undefined), [draw, phase, view.start]);

  useEffect(() => { if (phase !== "rolling") draw(phase === "shown" ? st.current.x : view.start, phase === "shown"); }, [draw, phase, view.start]);
  useEffect(() => () => cancelAnimationFrame(st.current.raf), []);

  // Left mid-roll? It counts as a miss, so reloading can't buy a second look.
  useEffect(() => {
    if (canPlay && readJSON(startedKey, false) && roll) {
      writeJSON(startedKey, false);
      submit(Math.round(((roll.flag - view.start) / roll.speed) * 1000 + 1500));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function stop() {
    const s = st.current;
    cancelAnimationFrame(s.raf);
    s.rolling = false;
    const ms = Math.round(performance.now() - s.t0);
    s.x = view.start + (roll.speed * ms) / 1000;
    writeJSON(startedKey, false);
    setShownIdx(view.results.length);
    setPhase("shown");
    await submit(ms);
  }

  function press() {
    if (!canPlay || !roll) return;
    const s = st.current;
    if (phase === "shown") { setPhase("ready"); setMsg(""); return; }
    if (!s.rolling) {
      s.rolling = true; s.t0 = performance.now(); writeJSON(startedKey, true);
      setPhase("rolling"); setMsg("Tap when it reaches the flag!");
      const eta = ((roll.flag - view.start) / roll.speed) * 1000;
      const step = () => {
        const ms = performance.now() - s.t0;
        draw(view.start + (roll.speed * ms) / 1000, false);
        if (ms > eta + 1500) { stop(); return; }
        s.raf = requestAnimationFrame(step);
      };
      s.raf = requestAnimationFrame(step);
      return;
    }
    stop();
  }

  // Message after each roll comes from the server's verdict.
  useEffect(() => {
    const r = view.results.at(-1);
    if (r && phase === "shown") setMsg(`${Math.abs(r.off)} ms ${r.off > 0 ? "late" : r.off < 0 ? "early" : "exactly on time"}. That's where the ball was.${view.results.length < view.rolls ? " Tap for the next roll." : ""}`);
  }, [view.results, phase, view.rolls]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.code === "Space" || e.code === "Enter") && !(e.target instanceof HTMLInputElement) && !(e.target instanceof HTMLButtonElement)) {
        e.preventDefault();
        if (!e.repeat) press();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <div className="space-y-4">
      <div className="chunky overflow-hidden" style={{ touchAction: "manipulation" }}>
        <canvas ref={canvas} className={`block h-auto w-full select-none ${canPlay ? "cursor-pointer" : ""}`} aria-label="A ball rolls toward a wall. Tap when it reaches the flag." onPointerDown={(e) => { e.preventDefault(); press(); }} />
      </div>
      <p className="min-h-5 text-center text-sm text-muted">{msg || (canPlay ? "Tap the track (or press space) to roll the ball." : "")}</p>

      <ol className="space-y-2">
        {Array.from({ length: view.rolls }).map((_, i) => {
          const r = view.results[i];
          if (!r) return <li key={i} className="h-12 rounded-xl border border-dashed border-line" />;
          return (
            <li key={i} className={`chunky-sm flex h-12 items-center justify-between px-4 font-semibold animate-pop ${toneCls[r.tone]}`}>
              <span className="font-display text-lg tabular-nums">{Math.abs(r.off)} ms</span>
              <span className="text-sm">{r.off > 0 ? "Late" : r.off < 0 ? "Early" : "Perfect"}</span>
            </li>
          );
        })}
      </ol>
      {view.average !== null && (
        <div className="chunky p-4 text-center animate-pop">
          <div className="text-sm text-muted">Average</div>
          <div className="font-display text-4xl font-semibold tabular-nums">{view.average} ms off</div>
        </div>
      )}
      {error && <p className="text-center text-sm font-semibold text-bad">{error}</p>}
    </div>
  );
}

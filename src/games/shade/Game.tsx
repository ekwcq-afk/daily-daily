"use client";
import { useEffect, useRef, useState } from "react";
import { useGame } from "../context";
import type { ShadeView } from "./types";
import { hsbCss, type HSB } from "./color";
import { readJSON, writeJSON } from "@/lib/storage";

type Phase = "ready" | "flash" | "build";

function Slider({ label, value, max, unit, track, onChange }: { label: string; value: number; max: number; unit: string; track: string; onChange: (v: number) => void }) {
  return (
    <label className="block">
      <div className="mb-1 flex justify-between text-xs font-bold uppercase tracking-wide text-muted">
        <span>{label}</span>
        <span className="tabular-nums">{value}{unit}</span>
      </div>
      <input
        type="range"
        min={0}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="shade-slider h-9 w-full cursor-pointer appearance-none rounded-xl border-2 border-ink"
        style={{ background: track }}
      />
    </label>
  );
}

export default function Shade() {
  const { view, submit, busy, result, error, date } = useGame<HSB, ShadeView>();
  const seenKey = `shade:seen:${date}`;
  const [phase, setPhase] = useState<Phase>("ready");
  const [c, setC] = useState<HSB>({ h: 180, s: 50, b: 60 });
  const [left, setLeft] = useState(view.flashMs);
  const timer = useRef<ReturnType<typeof setInterval>>(undefined);

  // Already looked at today's color (e.g. reloaded mid-game)? No second peek.
  useEffect(() => {
    if (!result && readJSON(seenKey, false)) setPhase("build");
  }, [seenKey, result]);
  useEffect(() => () => clearInterval(timer.current), []);

  function show() {
    writeJSON(seenKey, true);
    setPhase("flash");
    const end = performance.now() + view.flashMs;
    timer.current = setInterval(() => {
      const ms = end - performance.now();
      if (ms <= 0) {
        clearInterval(timer.current);
        setPhase("build");
      } else setLeft(ms);
    }, 50);
  }

  if (result && view.guess) {
    const t = view.target, g = view.guess;
    const hueOff = Math.round(Math.min(Math.abs(t.h - g.h), 360 - Math.abs(t.h - g.h)));
    return (
      <div className="space-y-4">
        <div className="chunky grid grid-cols-2 overflow-hidden">
          <div className="grid aspect-square place-items-end p-3" style={{ background: hsbCss(t) }}>
            <span className="rounded-full bg-black/60 px-3 py-1 text-xs font-bold text-white">Target</span>
          </div>
          <div className="grid aspect-square place-items-end p-3" style={{ background: hsbCss(g) }}>
            <span className="rounded-full bg-black/60 px-3 py-1 text-xs font-bold text-white">Yours</span>
          </div>
        </div>
        <div className="chunky bg-card p-4 text-center animate-pop">
          <div className="text-sm font-bold uppercase text-muted">Match</div>
          <div className="font-display text-5xl font-extrabold">{view.match}%</div>
        </div>
        <div className="grid grid-cols-3 gap-2 text-center">
          {[
            ["Hue", `${hueOff}° off`],
            ["Saturation", `${g.s - t.s > 0 ? "+" : ""}${g.s - t.s}`],
            ["Brightness", `${g.b - t.b > 0 ? "+" : ""}${g.b - t.b}`],
          ].map(([k, v]) => (
            <div key={k} className="chunky-sm bg-card px-2 py-2">
              <div className="text-[11px] font-bold uppercase tracking-wide text-muted">{k}</div>
              <div className="font-display text-lg font-extrabold">{v}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (phase === "ready") {
    return (
      <div className="chunky grid place-items-center gap-4 bg-card px-6 py-14 text-center">
        <div className="text-6xl">👀</div>
        <p className="max-w-xs font-semibold">Today&apos;s color shows for {view.flashMs / 1000} seconds, once. Ready?</p>
        <button onClick={show} className="chunky-sm press bg-ink px-8 py-4 font-display text-2xl font-extrabold text-paper">Show me</button>
      </div>
    );
  }

  if (phase === "flash") {
    return (
      <div className="chunky relative aspect-square w-full overflow-hidden" style={{ background: hsbCss(view.target) }}>
        <span className="absolute right-3 top-3 rounded-full bg-black/60 px-3 py-1 font-display font-extrabold tabular-nums text-white">{(left / 1000).toFixed(1)}s</span>
      </div>
    );
  }

  const hueTrack = "linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)";
  const satTrack = `linear-gradient(to right, ${hsbCss({ ...c, s: 0 })}, ${hsbCss({ ...c, s: 100 })})`;
  const briTrack = `linear-gradient(to right, #000, ${hsbCss({ ...c, b: 100 })})`;
  return (
    <div className="space-y-4">
      <div className="chunky aspect-[4/3] w-full" style={{ background: hsbCss(c) }} aria-label="Your color" />
      <div className="space-y-3">
        <Slider label="Hue" value={c.h} max={360} unit="°" track={hueTrack} onChange={(h) => setC({ ...c, h })} />
        <Slider label="Saturation" value={c.s} max={100} unit="%" track={satTrack} onChange={(s) => setC({ ...c, s })} />
        <Slider label="Brightness" value={c.b} max={100} unit="%" track={briTrack} onChange={(b) => setC({ ...c, b })} />
      </div>
      <button onClick={() => submit(c)} disabled={busy} className="chunky-sm press w-full bg-ink py-4 font-display text-xl font-extrabold text-paper disabled:opacity-50">
        {busy ? "…" : "Lock it in"}
      </button>
      {error && <p className="text-center text-sm font-semibold text-bad">{error}</p>}
    </div>
  );
}

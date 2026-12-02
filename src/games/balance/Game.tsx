"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useGame } from "../context";
import type { BalancePart, BalanceView } from "./types";

const W = 440, H = 330, PLINTH = 262, BEAM_Y = 150, TIP = BEAM_Y + 6;
const toneCls = { good: "bg-good text-onbright", close: "bg-close text-onbright", bad: "bg-bad text-white" };

function palette(dark: boolean) {
  return dark
    ? { wallA: "#1d2028", wallB: "#111318", plA: "#2b2e37", plB: "#1c1e25", stand: "#d9dce3", standHi: "#ffffff", string: "rgba(255,255,255,0.4)", brassA: "#e7c27a", brassB: "#b8863a", good: "#22c55e", close: "#f5b942", bad: "#f2545b" }
    : { wallA: "#fbfaf7", wallB: "#ecebe6", plA: "#e3e1da", plB: "#cfccc3", stand: "#2a2d35", standHi: "#4a4e5a", string: "rgba(17,19,24,0.45)", brassA: "#e7c27a", brassB: "#b8863a", good: "#22c55e", close: "#f5b942", bad: "#f2545b" };
}
const halfH = (p: BalancePart) => (p.kind === "cone" ? ((p.s * Math.sqrt(3)) / 2) * 0.6 : p.s / 2);
const bottomH = (p: BalancePart) => (p.kind === "cone" ? ((p.s * Math.sqrt(3)) / 2) * 0.4 : p.s / 2);
const restAngle = (side: "left" | "right", pct: number, good: boolean) => (good ? 0 : (side === "right" ? 1 : -1) * Math.min(0.36, 0.05 + pct / 40));

function drawWeight(ctx: CanvasRenderingContext2D, p: BalancePart, cx: number, cy: number) {
  const [light, dark] = p.color;
  const s = p.s;
  if (p.kind === "orb") {
    const g = ctx.createRadialGradient(cx - s * 0.18, cy - s * 0.2, s * 0.05, cx, cy, s * 0.55);
    g.addColorStop(0, "#ffffff"); g.addColorStop(0.18, light); g.addColorStop(1, dark);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, s / 2, 0, Math.PI * 2); ctx.fill();
  } else if (p.kind === "block") {
    const r = Math.min(8, s * 0.18);
    const g = ctx.createLinearGradient(cx - s / 2, cy - s / 2, cx + s / 2, cy + s / 2);
    g.addColorStop(0, light); g.addColorStop(1, dark);
    ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(cx - s / 2, cy - s / 2, s, s, r); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.28)"; ctx.beginPath(); ctx.roundRect(cx - s / 2 + 3, cy - s / 2 + 3, s - 6, s * 0.22, r * 0.7); ctx.fill();
  } else {
    const h = (s * Math.sqrt(3)) / 2, top = cy - h * 0.6, base = cy + h * 0.4;
    ctx.fillStyle = dark; ctx.beginPath(); ctx.moveTo(cx, top); ctx.lineTo(cx + s / 2, base); ctx.lineTo(cx - s / 2, base); ctx.closePath(); ctx.fill();
    ctx.fillStyle = light; ctx.beginPath(); ctx.moveTo(cx, top); ctx.lineTo(cx + s * 0.06, base); ctx.lineTo(cx - s / 2, base); ctx.closePath(); ctx.fill();
  }
}

export default function Balance() {
  const { view, submit, busy, result, error } = useGame<number, BalanceView>();
  const canvas = useRef<HTMLCanvasElement>(null);
  const st = useRef({ pivot: null as number | null, ghost: null as number | null, angle: 0, raf: 0 });
  const [animating, setAnimating] = useState(false);
  const [hint, setHint] = useState("Tap (or drag, then let go) below the sculpture to place the stand.");
  const seenTries = useRef(-1);
  const canPlay = !result && view.tries.length < view.maxTries && !busy && !animating;

  const draw = useCallback(() => {
    const cv = canvas.current;
    if (!cv) return;
    const ctx = cv.getContext("2d")!;
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    if (cv.width !== W * dpr) { cv.width = W * dpr; cv.height = H * dpr; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const c = palette(document.documentElement.classList.contains("dark"));
    const { sculpture: sc } = view;
    const { pivot, ghost, angle } = st.current;
    ctx.clearRect(0, 0, W, H);

    const wall = ctx.createLinearGradient(0, 0, 0, PLINTH);
    wall.addColorStop(0, c.wallA); wall.addColorStop(1, c.wallB);
    ctx.fillStyle = wall; ctx.fillRect(0, 0, W, PLINTH);
    const spot = ctx.createRadialGradient(W / 2, 40, 10, W / 2, 120, 260);
    spot.addColorStop(0, "rgba(255,255,255,0.35)"); spot.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = spot; ctx.fillRect(0, 0, W, PLINTH);
    const pl = ctx.createLinearGradient(0, PLINTH, 0, H);
    pl.addColorStop(0, c.plA); pl.addColorStop(1, c.plB);
    ctx.fillStyle = pl; ctx.fillRect(0, PLINTH, W, H - PLINTH);
    ctx.fillStyle = "rgba(0,0,0,0.06)"; ctx.fillRect(0, PLINTH, W, 2);

    const mid = (sc.left + sc.right) / 2 + angle * 120, wid = sc.right - sc.left;
    const sh = ctx.createRadialGradient(mid, PLINTH + 4, 4, mid, PLINTH + 4, wid * 0.6);
    sh.addColorStop(0, "rgba(0,0,0,0.16)"); sh.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = sh; ctx.beginPath(); ctx.ellipse(mid, PLINTH + 4, wid * 0.6, 10, 0, 0, Math.PI * 2); ctx.fill();

    view.tries.forEach((t) => { ctx.fillStyle = c[t.tone]; ctx.beginPath(); ctx.roundRect(t.x - 2, PLINTH + 10, 4, 12, 2); ctx.fill(); });

    const px = pivot ?? ghost;
    if (px !== null) {
      ctx.globalAlpha = pivot === null ? 0.35 : 1;
      if (pivot === null) { ctx.strokeStyle = c.stand; ctx.setLineDash([3, 5]); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(px, 20); ctx.lineTo(px, TIP); ctx.stroke(); ctx.setLineDash([]); }
      const g = ctx.createLinearGradient(px - 22, 0, px + 22, 0);
      g.addColorStop(0, c.stand); g.addColorStop(0.45, c.standHi); g.addColorStop(1, c.stand);
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(px - 3, TIP); ctx.quadraticCurveTo(px, TIP - 4, px + 3, TIP); ctx.lineTo(px + 7, PLINTH - 16); ctx.lineTo(px + 26, PLINTH); ctx.lineTo(px - 26, PLINTH); ctx.lineTo(px - 7, PLINTH - 16); ctx.closePath(); ctx.fill();
      ctx.globalAlpha = 1;
    }

    const onBeam = (x: number, dy: number): [number, number] => {
      if (pivot === null) return [x, BEAM_Y + dy];
      const dx = x - pivot, ddy = BEAM_Y + dy - TIP;
      return [pivot + dx * Math.cos(angle) - ddy * Math.sin(angle), TIP + dx * Math.sin(angle) + ddy * Math.cos(angle)];
    };
    for (const p of sc.parts.filter((q) => q.hang)) {
      const [ax, ay] = onBeam(p.x, sc.beam.h / 2);
      const cy = ay + p.drop + halfH(p);
      ctx.strokeStyle = c.string; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax, cy - halfH(p)); ctx.stroke();
      drawWeight(ctx, p, ax, cy);
    }

    ctx.save();
    if (pivot !== null) { ctx.translate(pivot, TIP); ctx.rotate(angle); ctx.translate(-pivot, -TIP); }
    for (const p of sc.parts.filter((q) => !q.hang)) drawWeight(ctx, p, p.x, BEAM_Y - sc.beam.h / 2 - bottomH(p));
    const b = sc.beam;
    const bg = ctx.createLinearGradient(0, BEAM_Y - b.h / 2, 0, BEAM_Y + b.h / 2);
    bg.addColorStop(0, c.brassA); bg.addColorStop(1, c.brassB);
    ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(b.x0, BEAM_Y - b.h / 2, b.x1 - b.x0, b.h, b.h / 2); ctx.fill();
    for (const p of sc.parts.filter((q) => q.hang)) { ctx.fillStyle = c.brassB; ctx.beginPath(); ctx.arc(p.x, BEAM_Y + b.h / 2, 2.5, 0, Math.PI * 2); ctx.fill(); }
    if (view.answer !== null) {
      const a = view.answer;
      ctx.strokeStyle = c.good; ctx.lineWidth = 2; ctx.setLineDash([5, 4]);
      ctx.beginPath(); ctx.moveTo(a, BEAM_Y - 70); ctx.lineTo(a, BEAM_Y + 12); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = c.good; ctx.beginPath(); ctx.roundRect(a - 44, BEAM_Y - 92, 88, 20, 10); ctx.fill();
      ctx.fillStyle = "#0d0f14"; ctx.font = "600 11px Inter, sans-serif"; ctx.textAlign = "center"; ctx.fillText("balance point", a, BEAM_Y - 78);
    }
    ctx.restore();
  }, [view]);

  // React to a new try: wobble into the rest angle, then reset for the next try.
  useEffect(() => {
    const n = view.tries.length;
    const last = view.tries[n - 1];
    if (seenTries.current === -1) {
      // First render (or reload): show the final state without animating.
      seenTries.current = n;
      if (last && (result || n >= view.maxTries)) {
        st.current.pivot = last.x;
        st.current.angle = restAngle(last.side, last.pct, last.tone === "good");
      }
      draw();
      return;
    }
    if (n <= seenTries.current || !last) { draw(); return; }
    seenTries.current = n;
    const target = restAngle(last.side, last.pct, last.tone === "good");
    const s = st.current;
    s.pivot = last.x; s.ghost = null; s.angle = 0;
    const done = () => {
      setAnimating(false);
      if (result || n >= view.maxTries) {
        setHint(result && last.tone === "good" ? "Perfectly balanced." : "The green line shows the true balance point.");
        return;
      }
      setHint(`It tips ${last.side}. Move the stand ${last.side}. Try ${n + 1} of ${view.maxTries}.`);
      window.setTimeout(() => { s.pivot = null; s.angle = 0; draw(); }, 1100);
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { s.angle = target; draw(); done(); return; }
    setAnimating(true);
    let vel = (target >= 0 ? 1 : -1) * 0.006;
    const step = () => {
      vel += (target - s.angle) * 0.05; vel *= 0.9; s.angle += vel; draw();
      if (Math.abs(vel) > 0.0003 || Math.abs(target - s.angle) > 0.002) s.raf = requestAnimationFrame(step);
      else { s.angle = target; draw(); done(); }
    };
    s.raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(s.raf);
  }, [view, result, draw]);

  useEffect(() => {
    const obs = new MutationObserver(draw);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => obs.disconnect();
  }, [draw]);

  const toX = (e: React.PointerEvent) => {
    const r = canvas.current!.getBoundingClientRect();
    return (e.clientX - r.left) * (W / r.width);
  };
  const clamp = (x: number) => Math.max(view.sculpture.left + 2, Math.min(view.sculpture.right - 2, x));

  return (
    <div className="space-y-4">
      <div className="chunky overflow-hidden" style={{ touchAction: "none" }}>
        <canvas
          ref={canvas}
          className={`block h-auto w-full ${canPlay ? "cursor-crosshair" : ""}`}
          aria-label="A hanging sculpture. Tap below it to place the stand where you think it balances."
          onPointerMove={(e) => { if (canPlay && st.current.pivot === null) { st.current.ghost = clamp(toX(e)); draw(); } }}
          onPointerLeave={() => { if (st.current.pivot === null) { st.current.ghost = null; draw(); } }}
          onPointerDown={(e) => { if (canPlay && st.current.pivot === null) { e.currentTarget.setPointerCapture(e.pointerId); st.current.ghost = clamp(toX(e)); draw(); } }}
          onPointerUp={(e) => { if (canPlay && st.current.pivot === null) submit(clamp(toX(e))); }}
        />
      </div>
      <p className="text-center text-sm text-muted">{hint}</p>

      <ol className="space-y-2">
        {Array.from({ length: view.maxTries }).map((_, i) => {
          const t = view.tries[i];
          if (!t || (animating && i === view.tries.length - 1)) return <li key={i} className="h-12 rounded-xl border border-dashed border-line" />;
          return (
            <li key={i} className={`chunky-sm flex h-12 items-center justify-between px-4 font-semibold animate-pop ${toneCls[t.tone]}`}>
              <span className="font-display text-lg tabular-nums">{t.pct.toFixed(1)}% off</span>
              <span className="text-sm">{t.tone === "good" ? "⚖️ Balanced" : t.side === "right" ? "Tipped right →" : "← Tipped left"}</span>
            </li>
          );
        })}
      </ol>
      {error && <p className="text-center text-sm font-semibold text-bad">{error}</p>}
    </div>
  );
}

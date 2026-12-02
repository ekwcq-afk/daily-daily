import "server-only";
import type { GameServer } from "../types";
import type { DcGuess, DcShape, DeadCenterView } from "./types";
import { seeded } from "@/lib/seeded";
import seed from "@data/dead-center.json";

const ROUNDS = 3;
const S = 360;
const COLORS = ["#ef476f", "#3a86ff", "#2a9d8f", "#f4a261", "#8338ec", "#e76f51"];
const CUTS = [2, 4, 6, 10, Infinity];
const BUCKETS = ["≤2%", "≤4%", "≤6%", "≤10%", "10%+"];
const toneOf = (p: number) => (p <= 2 ? "good" : p <= 6 ? "close" : "bad") as "good" | "close" | "bad";
type Pt = [number, number];

/** Shape outlines centred on the canvas (simple polygons, no holes). */
function outline(kind: string, rnd: () => number): Pt[] {
  const cx = S / 2, cy = S / 2;
  if (kind === "L") {
    const w = 170 + rnd() * 50, h = 190 + rnd() * 40, t = 50 + rnd() * 25, x = cx - w / 2, y = cy - h / 2;
    return [[x, y], [x + t, y], [x + t, y + h - t], [x + w, y + h - t], [x + w, y + h], [x, y + h]];
  }
  if (kind === "T") {
    const w = 210 + rnd() * 40, t = 50 + rnd() * 20, h = 200 + rnd() * 30, x = cx - w / 2, y = cy - h / 2, sx = cx - t / 2 + (rnd() - 0.5) * 70;
    return [[x, y], [x + w, y], [x + w, y + t], [sx + t, y + t], [sx + t, y + h], [sx, y + h], [sx, y + t], [x, y + t]];
  }
  if (kind === "U") {
    const w = 210 + rnd() * 30, h = 170 + rnd() * 40, tl = 40 + rnd() * 30, tr = 40 + rnd() * 30, tb = 40 + rnd() * 25, x = cx - w / 2, y = cy - h / 2;
    return [[x, y], [x + tl, y], [x + tl, y + h - tb], [x + w - tr, y + h - tb], [x + w - tr, y], [x + w, y], [x + w, y + h], [x, y + h]];
  }
  if (kind === "arc") {
    // A thick arc (crescent-like band).
    const R = 125 + rnd() * 20, th = 45 + rnd() * 25, a0 = rnd() * Math.PI * 2, span = Math.PI * (0.8 + rnd() * 0.5), n = 28;
    const ox = cx, oy = cy;
    const outer: Pt[] = [], inner: Pt[] = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (span * i) / n;
      outer.push([ox + Math.cos(a) * R, oy + Math.sin(a) * R]);
      inner.push([ox + Math.cos(a) * (R - th), oy + Math.sin(a) * (R - th)]);
    }
    return [...outer, ...inner.reverse()];
  }
  // blob: smooth star-ish outline sampled into a polygon
  const k = 7 + Math.floor(rnd() * 3), radii = Array.from({ length: k }, () => 75 + rnd() * 75), pts: Pt[] = [];
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2, f = (a / (Math.PI * 2)) * k, j = Math.floor(f), u = f - j;
    const r0 = radii[j % k], r1 = radii[(j + 1) % k], e = (1 - Math.cos(u * Math.PI)) / 2;
    const rr = r0 + (r1 - r0) * e;
    pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
  }
  return pts;
}

/** Area-weighted centroid of a simple polygon (shoelace formula). */
function centroid(p: Pt[]): DcGuess {
  let a = 0, x = 0, y = 0;
  for (let i = 0; i < p.length; i++) {
    const [x0, y0] = p[i], [x1, y1] = p[(i + 1) % p.length], c = x0 * y1 - x1 * y0;
    a += c; x += (x0 + x1) * c; y += (y0 + y1) * c;
  }
  return { x: x / (3 * a), y: y / (3 * a) };
}

/** Today's three shapes with their true centers, the same for everyone. */
export function shapesFor(date: string) {
  const rnd = seeded(`dead-center:${date}`);
  const kinds = ["L", "T", "U", "arc", "blob"].sort(() => rnd() - 0.5).slice(0, ROUNDS);
  return kinds.map((kind) => {
    let pts = outline(kind, rnd);
    // Rotate, then move so the true center isn't simply the middle of the canvas.
    const rot = rnd() * Math.PI * 2, c = Math.cos(rot), s = Math.sin(rot);
    pts = pts.map(([x, y]) => [S / 2 + (x - S / 2) * c - (y - S / 2) * s, S / 2 + (x - S / 2) * s + (y - S / 2) * c]);
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    const dx = S / 2 - (Math.min(...xs) + Math.max(...xs)) / 2, dy = S / 2 - (Math.min(...ys) + Math.max(...ys)) / 2;
    pts = pts.map(([x, y]) => [Math.round((x + dx) * 10) / 10, Math.round((y + dy) * 10) / 10]);
    const xs2 = pts.map((p) => p[0]), ys2 = pts.map((p) => p[1]);
    const size = Math.hypot(Math.max(...xs2) - Math.min(...xs2), Math.max(...ys2) - Math.min(...ys2));
    const shape: DcShape = { points: pts, color: COLORS[Math.floor(rnd() * COLORS.length)] };
    return { shape, center: centroid(pts), size };
  });
}

export const deadCenterServer: GameServer<DcGuess, DeadCenterView, { id: string }> = {
  slug: "dead-center",
  itemsPerDay: 1,
  seed: seed as { id: string }[],
  titleOf: () => "Daily shapes (generated from the date)",
  fields: [],

  parseGuesses(raw) {
    if (!Array.isArray(raw) || raw.length > ROUNDS) return null;
    const ok = (v: unknown) => typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= S;
    if (!raw.every((g) => g && typeof g === "object" && ok((g as DcGuess).x) && ok((g as DcGuess).y))) return null;
    return (raw as DcGuess[]).map((g) => ({ x: Math.round(g.x * 10) / 10, y: Math.round(g.y * 10) / 10 }));
  },

  evaluate(_items, guesses, _pool, date) {
    const all = shapesFor(date);
    const results = guesses.map((tap, i) => {
      const { center, size } = all[i];
      const pct = Math.round((Math.hypot(tap.x - center.x, tap.y - center.y) / size) * 1000) / 10;
      return { tap, center: { x: Math.round(center.x * 10) / 10, y: Math.round(center.y * 10) / 10 }, pct, tone: toneOf(pct) };
    });
    const finished = results.length >= ROUNDS;
    const average = finished ? Math.round((results.reduce((s, r) => s + r.pct, 0) / ROUNDS) * 10) / 10 : null;
    const view: DeadCenterView = { rounds: ROUNDS, shapes: all.slice(0, Math.min(ROUNDS, results.length + 1)).map((a) => a.shape), results, average };
    if (average === null) return { view, result: null };
    const b = CUTS.findIndex((c) => average <= c);
    const sq = { good: "🟩", close: "🟨", bad: "🟥" };
    return { view, result: { won: average <= 5, bucket: BUCKETS[b], score: [5, 4, 3, 1, 0][b], summary: `${average}% off ${results.map((r) => sq[r.tone]).join("")}` } };
  },
};

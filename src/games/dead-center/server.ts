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
    const w = 170 + rnd() * 50, h = 190 + rnd() * 40, t = 75 + rnd() * 25, x = cx - w / 2, y = cy - h / 2;
    return [[x, y], [x + t, y], [x + t, y + h - t], [x + w, y + h - t], [x + w, y + h], [x, y + h]];
  }
  if (kind === "T") {
    const w = 210 + rnd() * 40, t = 60 + rnd() * 20, h = 200 + rnd() * 30, x = cx - w / 2, y = cy - h / 2, sx = cx - t / 2 + (rnd() - 0.5) * 70;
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
  if (kind === "tri") {
    // Lopsided triangle
    return [[cx - 120 + rnd() * 40, cy + 90 + rnd() * 30], [cx + 110 + rnd() * 40, cy + 70 + rnd() * 50], [cx - 60 + rnd() * 160, cy - 140 + rnd() * 30]];
  }
  if (kind === "pent") {
    // Irregular convex pentagon
    return Array.from({ length: 5 }, (_, i) => {
      const a = -Math.PI / 2 + (i * Math.PI * 2) / 5 + (rnd() - 0.5) * 0.5, r = 90 + rnd() * 70;
      return [cx + Math.cos(a) * r, cy + Math.sin(a) * r] as Pt;
    });
  }
  if (kind === "drop") {
    // Teardrop: a round body with a long point
    const R = 80 + rnd() * 25, tip = 120 + rnd() * 50, pts: Pt[] = [];
    for (let i = 0; i <= 40; i++) {
      const a = Math.PI * 0.25 + (i / 40) * Math.PI * 1.5;
      pts.push([cx + Math.cos(a) * R, cy + Math.sin(a) * R]);
    }
    pts.push([cx + R + tip, cy]);
    return pts;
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

/** Ray-casting point-in-polygon test. */
function inside([x, y]: Pt, p: Pt[]) {
  let hit = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [xi, yi] = p[i], [xj, yj] = p[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}
/** Shortest distance from a point to the polygon's outline. */
function edgeDistance([x, y]: Pt, p: Pt[]) {
  let best = Infinity;
  for (let i = 0; i < p.length; i++) {
    const [ax, ay] = p[i], [bx, by] = p[(i + 1) % p.length];
    const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
    best = Math.min(best, Math.hypot(x - (ax + t * dx), y - (ay + t * dy)));
  }
  return best;
}

/**
 * Today's three shapes with their true centers, the same for everyone.
 * The center always lies on the shape itself, at least 14 px from its edge,
 * so there's never a "center in thin air" (shapes failing that are regenerated).
 */
export function shapesFor(date: string) {
  const rnd = seeded(`dead-center:${date}`);
  const kinds = ["L", "T", "tri", "pent", "drop", "blob"].sort(() => rnd() - 0.5).slice(0, ROUNDS);
  return kinds.map((kind) => {
    let pts = outline(kind, rnd);
    const ok = (q: Pt[]) => { const c = centroid(q); return inside([c.x, c.y], q) && edgeDistance([c.x, c.y], q) >= 14; };
    for (let tries = 0; tries < 12 && !ok(pts); tries++) pts = outline(kind, rnd);
    // Still no good? Fall back to a lopsided pentagon, whose center is always inside.
    while (!ok(pts)) pts = outline("pent", rnd);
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

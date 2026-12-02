import "server-only";

/**
 * Draws a "how many?" scene as SVG. The server places every object itself,
 * so the count is exact by construction. Same id → same picture every time.
 */
export type SceneKind = "jar" | "gumballs" | "balloons" | "coins" | "stars";

export const PROMPTS: Record<SceneKind, string> = {
  jar: "How many candies are in the jar?",
  gumballs: "How many gumballs are in the machine?",
  balloons: "How many balloons are in the sky?",
  coins: "How many coins are on the table?",
  stars: "How many stars are in the sky?",
};

function rng(seedText: string) {
  let h = 2166136261;
  for (const ch of seedText) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const CANDY = ["#e63946", "#f4a261", "#f9c74f", "#43aa8b", "#277da1", "#7b4b2a", "#ef476f", "#118ab2"];
const BALLOON = ["#ef476f", "#ffd166", "#06d6a0", "#118ab2", "#9b5de5", "#f15bb5", "#fb8500", "#e63946"];
const f = (n: number) => n.toFixed(1);

/** Scatter n points inside `inside()`, trying to keep them `minDist` apart (overlap allowed when crowded). */
function scatter(n: number, rand: () => number, box: [number, number, number, number], inside: (x: number, y: number) => boolean, minDist: number) {
  const [x0, y0, x1, y1] = box;
  const pts: [number, number][] = [];
  const cell = Math.max(minDist, 1);
  const grid = new Map<string, [number, number][]>();
  const key = (x: number, y: number) => `${Math.floor(x / cell)},${Math.floor(y / cell)}`;
  const near = (x: number, y: number, d: number) => {
    const cx = Math.floor(x / cell), cy = Math.floor(y / cell);
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const [px, py] of grid.get(`${cx + i},${cy + j}`) ?? []) if ((px - x) ** 2 + (py - y) ** 2 < d * d) return true;
    return false;
  };
  for (let k = 0; k < n; k++) {
    let x = 0, y = 0;
    for (let tries = 0; tries < 400; tries++) {
      x = x0 + rand() * (x1 - x0);
      y = y0 + rand() * (y1 - y0);
      if (!inside(x, y)) continue;
      // Relax the spacing as attempts run out, so dense scenes still fit.
      if (!near(x, y, minDist * (1 - tries / 500))) break;
    }
    pts.push([x, y]);
    const kk = key(x, y);
    if (!grid.has(kk)) grid.set(kk, []);
    grid.get(kk)!.push([x, y]);
  }
  return pts;
}

function gradients(id: string, colors: string[]) {
  return colors
    .map((c, i) => `<radialGradient id="${id}${i}" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset=".35" stop-color="${c}"/><stop offset="1" stop-color="${c}"/></radialGradient>`)
    .join("");
}

export function renderScene(kind: SceneKind, count: number, seed: string): string {
  const rand = rng(`${seed}:${kind}:${count}`);
  const W = 400, H = 400;
  let body = "";
  let defs = "";

  if (kind === "jar" || kind === "gumballs") {
    const gum = kind === "gumballs";
    defs += gradients("c", CANDY);
    // Container shape
    const inside = gum
      ? (x: number, y: number) => (x - 200) ** 2 + (y - 165) ** 2 < 128 ** 2 && y > 60
      : (x: number, y: number) => x > 82 && x < 318 && y > 112 && y < 372 && !((x < 100 || x > 300) && y > 355);
    const area = gum ? Math.PI * 128 ** 2 * 0.93 : 236 * 260;
    const r = Math.max(4, Math.sqrt((area * (gum ? 0.82 : 0.78)) / (count * Math.PI)));
    // Keep every candy fully inside the glass: test the point and its edge (r * 0.85 out) in four directions.
    const m = r * 0.85;
    const fits = (x: number, y: number) => inside(x - m, y) && inside(x + m, y) && inside(x, y - m) && inside(x, y + m);
    const pts = scatter(count, rand, gum ? [72, 37, 328, 293] : [82, 112, 318, 372], fits, r * 1.55);
    // Fill from the bottom: sort by y so lower candies are drawn first.
    pts.sort((a, b) => a[1] - b[1]);
    const items = pts.map(([x, y]) => {
      const c = Math.floor(rand() * CANDY.length);
      return gum
        ? `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="url(#c${c})" stroke="rgba(0,0,0,.25)" stroke-width=".6"/>`
        : `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(r)}" ry="${f(r * 0.78)}" transform="rotate(${Math.round(rand() * 180)} ${f(x)} ${f(y)})" fill="url(#c${c})" stroke="rgba(0,0,0,.25)" stroke-width=".6"/>`;
    });
    if (gum) {
      body += `<rect width="${W}" height="${H}" fill="#f3efe8"/>`;
      body += `<rect x="150" y="285" width="100" height="22" rx="6" fill="#c1121f"/><path d="M120 300 h160 l18 85 h-196z" fill="#d62828"/><rect x="182" y="328" width="36" height="30" rx="6" fill="#adb5bd"/><circle cx="200" cy="343" r="9" fill="#6c757d"/>`;
      body += items.join("");
      body += `<circle cx="200" cy="165" r="132" fill="rgba(255,255,255,.12)" stroke="rgba(0,0,0,.35)" stroke-width="3"/><path d="M120 110 a110 110 0 0 1 60 -60" stroke="rgba(255,255,255,.75)" stroke-width="10" fill="none" stroke-linecap="round"/><rect x="170" y="24" width="60" height="16" rx="6" fill="#c1121f"/>`;
    } else {
      body += `<rect width="${W}" height="${H}" fill="#eef2f3"/><ellipse cx="200" cy="384" rx="150" ry="10" fill="rgba(0,0,0,.12)"/>`;
      body += items.join("");
      body += `<path d="M110 96 h180 v12 q30 6 30 40 v214 q0 20 -20 20 h-200 q-20 0 -20 -20 v-214 q0 -34 30 -40z" fill="rgba(255,255,255,.18)" stroke="rgba(40,60,70,.45)" stroke-width="3"/>`;
      body += `<rect x="104" y="74" width="192" height="26" rx="8" fill="#5b6770"/><path d="M104 140 q0 -20 10 -28" stroke="rgba(255,255,255,.8)" stroke-width="8" fill="none" stroke-linecap="round"/><rect x="98" y="150" width="10" height="190" rx="5" fill="rgba(255,255,255,.5)"/>`;
    }
  } else if (kind === "balloons") {
    defs += gradients("b", BALLOON) + `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8ecae6"/><stop offset="1" stop-color="#e0f4ff"/></linearGradient>`;
    const r = Math.max(5, Math.sqrt((W * H * 0.42) / (count * Math.PI * 1.25)));
    const pts = scatter(count, rand, [r, r, W - r, H - r * 2.6], () => true, r * 1.4).sort((a, b) => a[1] - b[1]);
    body += `<rect width="${W}" height="${H}" fill="url(#sky)"/>`;
    body += pts
      .map(([x, y]) => {
        const c = Math.floor(rand() * BALLOON.length);
        const sway = (rand() - 0.5) * r;
        return `<path d="M${f(x)} ${f(y + r * 1.2)} q${f(sway)} ${f(r)} 0 ${f(r * 2)}" stroke="rgba(60,60,60,.45)" stroke-width=".8" fill="none"/><ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(r)}" ry="${f(r * 1.2)}" fill="url(#b${c})"/>`;
      })
      .join("");
  } else if (kind === "coins") {
    defs += `<radialGradient id="g" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#fff3b0"/><stop offset=".5" stop-color="#e9c46a"/><stop offset="1" stop-color="#b8860b"/></radialGradient><radialGradient id="s" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#ced4da"/><stop offset="1" stop-color="#868e96"/></radialGradient>`;
    const r = Math.max(6, Math.sqrt((W * H * 0.55) / (count * Math.PI)));
    const pts = scatter(count, rand, [r, r, W - r, H - r], () => true, r * 1.35);
    body += `<rect width="${W}" height="${H}" fill="#6b4226"/>`;
    for (let i = 0; i < 14; i++) body += `<rect x="0" y="${i * 30}" width="${W}" height="1.2" fill="rgba(0,0,0,.18)"/>`;
    body += pts
      .map(([x, y]) => {
        const fill = rand() < 0.7 ? "url(#g)" : "url(#s)";
        return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${fill}" stroke="rgba(0,0,0,.35)" stroke-width=".8"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 0.72)}" fill="none" stroke="rgba(0,0,0,.18)" stroke-width=".8"/>`;
      })
      .join("");
  } else {
    // stars
    const pts = scatter(count, rand, [6, 6, W - 6, H * 0.8], () => true, Math.max(4, Math.sqrt((W * H * 0.8) / count) * 0.55));
    body += `<defs><linearGradient id="night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1026"/><stop offset="1" stop-color="#2b2d5c"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#night)"/>`;
    body += pts
      .map(([x, y]) => {
        const s = 1.6 + rand() * 3.4;
        return `<path d="M${f(x)} ${f(y - s * 1.6)} L${f(x + s * 0.35)} ${f(y - s * 0.35)} L${f(x + s * 1.6)} ${f(y)} L${f(x + s * 0.35)} ${f(y + s * 0.35)} L${f(x)} ${f(y + s * 1.6)} L${f(x - s * 0.35)} ${f(y + s * 0.35)} L${f(x - s * 1.6)} ${f(y)} L${f(x - s * 0.35)} ${f(y - s * 0.35)}Z" fill="#fff8e1"/>`;
      })
      .join("");
    body += `<path d="M0 ${H * 0.82} q100 -30 200 -8 t200 -12 V${H} H0Z" fill="#11131f"/>`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Scene to count"><defs>${defs}</defs>${body}</svg>`;
}

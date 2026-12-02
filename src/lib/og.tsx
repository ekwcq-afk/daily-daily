import { ImageResponse } from "next/og";
import { readFileSync } from "node:fs";
import path from "node:path";
import { siteConfig } from "@config";

// The logo, inlined so share cards render without a network request.
const LOGO = `data:image/png;base64,${readFileSync(path.join(process.cwd(), "public/brand/logo-192.png")).toString("base64")}`;

export const ogSize = { width: 1200, height: 630 };

/** Brand colors per game for share cards (Tailwind classes can't be used in OG images). */
const COLORS: Record<string, [string, string]> = {
  "who-said-it": ["#d946ef", "#fb923c"],
  ranked: ["#34d399", "#3b82f6"],
  ten: ["#fbbf24", "#f43f5e"],
  shade: ["#8b5cf6", "#22d3ee"],
  unicorn: ["#8b5cf6", "#22d3ee"],
  balance: ["#fcd34d", "#fb7185"],
  "blind-catch": ["#f87171", "#ec4899"],
  "dead-center": ["#e879f9", "#6366f1"],
  "sweet-spot": ["#bef264", "#14b8a6"],
  "how-old": ["#fb7185", "#d946ef"],
  "size-up": ["#38bdf8", "#6366f1"],
};

/** A clean share card: game name, one line, and the site name. */
export function ogCard({ title, line, slug }: { title: string; line: string; slug?: string }) {
  const [a, b] = (slug && COLORS[slug]) || ["#111318", "#3b3f4a"];
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "#f6f6f3", color: "#111318", fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <img src={LOGO} width={64} height={64} style={{ borderRadius: 16 }} alt="" />
          <div style={{ fontSize: 34, fontWeight: 600, color: "#6b6f7a" }}>{siteConfig.name}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 112, fontWeight: 700, letterSpacing: -4, lineHeight: 1 }}>{title}</div>
          <div style={{ fontSize: 40, color: "#4b4f5a", maxWidth: 950 }}>{line}</div>
        </div>
        <div style={{ display: "flex", height: 14, borderRadius: 7, background: `linear-gradient(90deg, ${a}, ${b})` }} />
      </div>
    ),
    ogSize,
  );
}

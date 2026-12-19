import { ImageResponse } from "next/og";
import { siteConfig } from "@config";
import { OG_LOGO } from "./og-logo";

export const ogSize = { width: 1200, height: 630 };

/** A warm share card: game name, one line, and the site name. */
export function ogCard({ title, line }: { title: string; line: string; slug?: string }) {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "#f6efe0", color: "#2c1a12", fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <img src={OG_LOGO} width={72} height={72} alt="" />
          <div style={{ fontSize: 36, fontWeight: 700, color: "#7a5644" }}>{siteConfig.name}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 96, fontWeight: 700, letterSpacing: -2, lineHeight: 1 }}>{title}</div>
          <div style={{ fontSize: 36, color: "#7a5644", maxWidth: 950 }}>{line}</div>
        </div>
        <div style={{ display: "flex", height: 16, background: "#e86a1a", border: "4px solid #2c1a12" }} />
      </div>
    ),
    ogSize,
  );
}

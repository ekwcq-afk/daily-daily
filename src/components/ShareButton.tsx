"use client";
import { useState } from "react";
import { shareText } from "@/lib/share";

export function ShareButton({ text, className = "" }: { text: string; className?: string }) {
  const [label, setLabel] = useState<string | null>(null);
  async function go() {
    const r = await shareText(text);
    setLabel(r === "copied" ? "Copied! ✓" : r === "failed" ? "Couldn't copy" : null);
    if (r !== "shared") setTimeout(() => setLabel(null), 2000);
  }
  return (
    <button onClick={go} className={`chunky press bg-good px-6 py-3 font-display text-lg font-extrabold text-onbright ${className}`}>
      {label ?? "Share 📤"}
    </button>
  );
}

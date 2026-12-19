"use client";
import { useState } from "react";
import { shareText } from "@/lib/share";

const ShareIcon = () => (
  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M12 3v12M7 8l5-5 5 5M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5" />
  </svg>
);

export function ShareButton({ text, linkOnly = false, label = "Share result", className = "" }: { text: string; linkOnly?: boolean; label?: string; className?: string }) {
  const [note, setNote] = useState<string | null>(null);
  async function go() {
    const r = await shareText(text, linkOnly);
    setNote(r === "copied" ? "Copied" : r === "failed" ? "Couldn't copy" : null);
    if (r !== "shared") setTimeout(() => setNote(null), 2000);
  }
  return (
    <button onClick={go} className={`press inline-flex items-center gap-2 rounded-2xl bg-ink px-6 py-3 font-display text-base font-semibold text-paper ${className}`}>
      {note ?? (<><ShareIcon /> {label}</>)}
    </button>
  );
}

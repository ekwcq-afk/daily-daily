"use client";
import { useEffect, useState } from "react";
import { formatCountdown, msUntilNextPuzzle } from "@/lib/date";

export function Countdown({ className = "" }: { className?: string }) {
  const [ms, setMs] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setMs(msUntilNextPuzzle());
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <div className={className.includes("text-left") ? className : `text-center ${className}`}>
      <div className="text-xs font-medium text-muted">Next puzzles in</div>
      <div className="font-display text-2xl font-semibold tabular-nums">{ms === null ? "--:--:--" : formatCountdown(ms)}</div>
    </div>
  );
}

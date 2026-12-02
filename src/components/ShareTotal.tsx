"use client";
import { useEffect, useState } from "react";
import { todayShareText } from "@/lib/stats";
import { useDayIndex, useStorageVersion } from "@/lib/hooks";
import { ShareButton } from "./ShareButton";

/** Shares this browser's combined results for today's games. Hidden until one is finished. */
export function ShareTotal({ className = "" }: { className?: string }) {
  const day = useDayIndex();
  const version = useStorageVersion();
  const [text, setText] = useState<string | null>(null);
  useEffect(() => {
    if (day === null) return;
    setText(todayShareText(day + 1));
  }, [day, version]);
  if (!text) return null;
  return (
    <div className={`flex justify-center ${className}`}>
      <ShareButton text={text} label="Share total results" />
    </div>
  );
}

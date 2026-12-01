"use client";
import { useEffect, useState } from "react";
import { dayIndexFor, msUntilNextPuzzle } from "./date";

export function useMounted() {
  const [m, setM] = useState(false);
  useEffect(() => setM(true), []);
  return m;
}

/** Today's day index; updates automatically when the clock passes midnight PT. */
export function useDayIndex(): number | null {
  const [day, setDay] = useState<number | null>(null);
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    const tick = () => {
      setDay(dayIndexFor());
      t = setTimeout(tick, Math.min(msUntilNextPuzzle() + 500, 60_000));
    };
    tick();
    const onVis = () => document.visibilityState === "visible" && setDay(dayIndexFor());
    document.addEventListener("visibilitychange", onVis);
    return () => {
      clearTimeout(t);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);
  return day;
}

/** Re-render when our localStorage keys change (same tab or other tabs). */
export function useStorageVersion() {
  const [v, setV] = useState(0);
  useEffect(() => {
    const bump = () => setV((x) => x + 1);
    window.addEventListener("dd-storage", bump);
    window.addEventListener("storage", bump);
    return () => {
      window.removeEventListener("dd-storage", bump);
      window.removeEventListener("storage", bump);
    };
  }, []);
  return v;
}

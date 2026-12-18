import { siteConfig } from "@config";

const DAY_MS = 86_400_000;

/** Today's calendar date ("YYYY-MM-DD") in the site's time zone. */
export function todayKey(now: Date = new Date(), timeZone = siteConfig.timeZone): string {
  // en-CA formats as YYYY-MM-DD
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

function keyToUtcMs(key: string): number {
  const [y, m, d] = key.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
}

/** 0-based number of days since launch (puzzle #1 = dayIndex 0). Never negative. */
export function dayIndexFor(now: Date = new Date()): number {
  const diff = Math.round((keyToUtcMs(todayKey(now)) - keyToUtcMs(siteConfig.launchDate)) / DAY_MS);
  return Math.max(0, diff);
}

export function puzzleNumberFor(now: Date = new Date()): number {
  return dayIndexFor(now) + 1;
}

/** Offset (ms) of `timeZone` from UTC at a given instant. */
function tzOffsetMs(at: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(at);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  const wall = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second"));
  return wall - Math.floor(at.getTime() / 1000) * 1000;
}

/** Milliseconds until the next midnight in the site's time zone (DST-safe). */
export function msUntilNextPuzzle(now: Date = new Date(), timeZone = siteConfig.timeZone): number {
  const offsetNow = tzOffsetMs(now, timeZone);
  const tomorrowMidnightWall = keyToUtcMs(todayKey(now, timeZone)) + DAY_MS; // as if UTC
  let target = tomorrowMidnightWall - offsetNow;
  // If a DST change happens before midnight, the offset at the target differs.
  const offsetAtTarget = tzOffsetMs(new Date(target), timeZone);
  target = tomorrowMidnightWall - offsetAtTarget;
  return Math.max(0, target - now.getTime());
}

export function formatCountdown(ms: number): string {
  const s = Math.floor(ms / 1000);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return [h, m, sec].map((n) => String(n).padStart(2, "0")).join(":");
}

/** Pick today's item(s) from a list, in file order, wrapping around when exhausted. */
export function pickDaily<T>(items: readonly T[], dayIndex: number, count = 1): T[] {
  if (items.length === 0) return [];
  const out: T[] = [];
  for (let i = 0; i < count; i++) out.push(items[(dayIndex * count + i) % items.length]);
  return out;
}

/** Puzzle number for a "YYYY-MM-DD" date (#1 = launch date). */
export function puzzleNumberForDate(date: string): number {
  return Math.round((keyToUtcMs(date) - keyToUtcMs(siteConfig.launchDate)) / DAY_MS) + 1;
}

/** Shift a "YYYY-MM-DD" date by n days. */
export function addDays(date: string, n: number): string {
  return new Date(keyToUtcMs(date) + n * DAY_MS).toISOString().slice(0, 10);
}

export const isDateKey = (s: unknown): s is string => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s);

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** "2026-12-05" → "Dec 5, 2026" */
export function shortDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return `${MONTHS[m - 1]} ${d}, ${y}`;
}

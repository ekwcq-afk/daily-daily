import "server-only";
import type { GameServer } from "../types";
import type { TenItem, TenView } from "./types";
import { signedOff } from "./format";
import { TEN_BANDS, formatSummary, gradeOf, toneOf } from "@/lib/scoring";
import seed from "@data/ten.json";

const TRIES = 3;
const MIN_S = 4;
const MAX_S = 10;

/** Today's target, 4–10 whole seconds, the same for everyone on a given date. */
function targetFor(date: string) {
  let h = 2166136261;
  for (const ch of `ten:${date}`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return (MIN_S + ((h >>> 0) % (MAX_S - MIN_S + 1))) * 1000;
}
// "0.00" = rounds to the target. Bounds are exclusive (under 5 ms, under 50 ms, …).

/**
 * Timing happens in the player's browser, so a determined cheater could fake it
 * (true of every reaction/timing game). The server still validates and scores.
 */
export const tenServer: GameServer<number, TenView, TenItem> = {
  slug: "ten",
  itemsPerDay: 1,
  seed: seed as TenItem[],
  titleOf: () => "Daily target (picked automatically from the date, 4–10 s)",
  fields: [{ name: "targetMs", label: "Unused", type: "number", help: "The target is picked from the date (4–10 seconds); this value is ignored." }],

  parseGuesses(raw) {
    if (!Array.isArray(raw) || raw.length > TRIES) return null;
    if (!raw.every((g) => typeof g === "number" && Number.isFinite(g) && g >= 100 && g <= 120_000)) return null;
    return raw.map((g) => Math.round(g as number));
  },

  evaluate(_items, guesses, _pool, date) {
    const target = targetFor(date);
    // The timer shows for 40% of the target (max 3 s), then hides.
    const visibleFor = Math.min(3, Math.round(target * 0.4) / 1000);
    const tries: TenView["tries"] = [];
    for (const ms of guesses) {
      tries.push({ ms, offMs: ms - target });
      if (Math.abs(ms - target) < 5) break; // a perfect 10.00 ends the day
    }
    const best = tries.length ? tries.reduce((a, b) => (Math.abs(b.offMs) < Math.abs(a.offMs) ? b : a)) : null;
    const view: TenView = { targetMs: target, maxTries: TRIES, visibleFor, tries, bestOffMs: best?.offMs ?? null };
    const finished = tries.length >= TRIES || (best !== null && Math.abs(best.offMs) < 5);
    if (!finished || !best) return { view, result: null };
    const off = Math.abs(best.offMs);
    const grade = gradeOf(off, TEN_BANDS, { exclusive: true, exact: off < 5 });
    return {
      view,
      result: {
        won: grade.won,
        bucket: grade.bucket,
        score: grade.score,
        label: grade.label,
        summary: formatSummary(signedOff(best.offMs), tries.map((t) => toneOf(Math.abs(t.offMs), TEN_BANDS, false, true))),
      },
    };
  },
};

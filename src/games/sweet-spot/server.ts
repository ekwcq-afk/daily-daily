import "server-only";
import type { GameServer } from "../types";
import type { SweetSpotGuess, SweetSpotView } from "./types";
import { RUNS, replay, zonesFor } from "./sim";
import seed from "@data/sweet-spot.json";

const CUTS = [20, 15, 10, 5, 0];
const BUCKETS = ["20+", "15+", "10+", "5+", "0–4"];

export const sweetSpotServer: GameServer<SweetSpotGuess, SweetSpotView, { id: string }> = {
  slug: "sweet-spot",
  itemsPerDay: 1,
  seed: seed as { id: string }[],
  titleOf: () => "Daily zones (generated from the date)",
  fields: [],

  parseGuesses(raw) {
    if (!Array.isArray(raw) || raw.length > RUNS) return null;
    for (const run of raw) {
      if (!Array.isArray(run) || run.length < 1 || run.length > 81) return null;
      let prev = 0;
      for (const t of run) {
        // Increasing tap times, under 10 minutes; a human can't tap faster than ~60 ms apart.
        if (typeof t !== "number" || !Number.isFinite(t) || t < prev + 60 || t > 600_000) return null;
        prev = t;
      }
    }
    return (raw as number[][]).map((run) => run.map((t) => Math.round(t)));
  },

  evaluate(_items, guesses, _pool, date) {
    const zones = zonesFor(date);
    const results = guesses.map((taps) => ({ hits: replay(zones, taps).hits }));
    const finished = results.length >= RUNS;
    const best = finished ? Math.max(...results.map((r) => r.hits)) : null;
    const view: SweetSpotView = { runs: RUNS, zones, results, best };
    if (best === null) return { view, result: null };
    const b = CUTS.findIndex((c) => best >= c);
    return {
      view,
      result: { won: best >= 10, bucket: BUCKETS[b], score: [5, 4, 3, 1, 0][b], summary: `${best} in a row · runs ${results.map((r) => r.hits).join(", ")}` },
    };
  },
};

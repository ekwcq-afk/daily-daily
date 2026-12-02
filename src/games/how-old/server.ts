import "server-only";
import type { GameServer } from "../types";
import type { HowOldItem, HowOldView } from "./types";
import { formatSummary, solveGrade } from "@/lib/scoring";
import seed from "@data/howold.json";

const TRIES = 3;

/** Age in whole years on `date` (YYYY-MM-DD). */
export function ageOn(born: string, date: string) {
  const [by, bm, bd] = born.split("-").map(Number);
  const [y, m, d] = date.split("-").map(Number);
  return y - by - (m < bm || (m === bm && d < bd) ? 1 : 0);
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const monthYear = (iso: string) => {
  const [y, m] = iso.split("-").map(Number);
  return `${MONTHS[m - 1]} ${y}`;
};
const longDate = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return `${MONTHS[m - 1]} ${d}, ${y}`;
};

const seedById = new Map((seed as HowOldItem[]).map((s) => [s.id, s]));

/**
 * Rows imported before photo dates were added still have the same photo URL
 * but no photoDate. Without that date the game scores their age today, not
 * their age in the picture. Fill the missing facts from the bundled seed when
 * the photo is still the seed photo.
 *
 * The picture itself is served from /how-old/{id}.webp (about 720px wide).
 * iPhone Safari fails the cross-origin Wikimedia request (the onError
 * fallback shows initials) even when a desktop browser can load it.
 */
function withPhotoFacts(p: HowOldItem): HowOldItem {
  const s = seedById.get(p.id);
  if (!s) return p;
  const samePhoto = !p.photo || p.photo === s.photo;
  return {
    ...p,
    photo: samePhoto ? `/how-old/${s.id}.webp` : p.photo,
    photoDate: p.photoDate || (samePhoto ? s.photoDate : p.photoDate),
    photoCredit: p.photoCredit || (samePhoto ? s.photoCredit : p.photoCredit),
    photoPage: p.photoPage || (samePhoto ? s.photoPage : p.photoPage),
  };
}

export const howOldServer: GameServer<number, HowOldView, HowOldItem> = {
  slug: "how-old",
  itemsPerDay: 1,
  seed: seed as HowOldItem[],
  titleOf: (p) => `${p.name} (born ${p.born})${p.photo ? "" : " · ⚠️ no photo"}`,
  fields: [
    { name: "name", label: "Name", type: "text", required: true },
    { name: "known", label: "Known for", type: "text", help: 'Short, e.g. "Singer" or "Tennis player"' },
    { name: "born", label: "Birth date (YYYY-MM-DD)", type: "text", required: true },
    { name: "photo", label: "Photo URL", type: "url", required: true, help: "Openly licensed (e.g. Wikimedia Commons), as recent as possible." },
    { name: "photoDate", label: "Date the photo was taken (YYYY-MM-DD)", type: "text", required: true, help: "The answer is their age on this day. Use the date from the photo's page." },
    { name: "photoCredit", label: "Photo credit", type: "text", help: 'e.g. "Photo: Jane Doe, CC BY-SA 4.0, via Wikimedia Commons"' },
    { name: "photoPage", label: "Photo page URL", type: "url" },
    { name: "source", label: "Birth date source URL", type: "url" },
  ],

  parseGuesses(raw) {
    if (!Array.isArray(raw) || raw.length > TRIES) return null;
    if (!raw.every((g) => typeof g === "number" && Number.isInteger(g) && g >= 1 && g <= 130)) return null;
    return raw as number[];
  },

  evaluate([raw], guesses, _pool, date) {
    const p = withPhotoFacts(raw);
    // Their age on the day the photo was taken (or today, for an entry without a photo date).
    const when = p.photoDate && /^\d{4}-\d{2}-\d{2}$/.test(p.photoDate) ? p.photoDate : date;
    const age = ageOn(p.born, when);
    const rows: HowOldView["rows"] = [];
    for (const g of guesses) {
      const off = Math.abs(g - age);
      rows.push({ guess: g, off, tone: off === 0 ? "good" : off <= 2 ? "close" : "bad", direction: off === 0 ? "exact" : g < age ? "older" : "younger" });
      if (off === 0) break;
    }
    const won = rows.at(-1)?.off === 0;
    const finished = won || rows.length >= TRIES;
    const view: HowOldView = {
      name: p.name,
      known: p.known ?? null,
      photo: p.photo,
      photoTaken: p.photoDate ? monthYear(p.photoDate) : null,
      photoCredit: p.photoCredit ?? null,
      photoPage: p.photoPage ?? null,
      maxTries: TRIES,
      rows,
      answer: finished ? { age, born: longDate(p.born), taken: longDate(when), source: p.source ?? null } : null,
    };
    if (!finished) return { view, result: null };
    const best = Math.min(...rows.map((r) => r.off));
    const grade = solveGrade({ won, tries: rows.length, winScores: [5, 4, 3], close: best <= 2, exact: won });
    return {
      view,
      result: {
        won: grade.won,
        bucket: grade.bucket,
        score: grade.score,
        label: grade.label,
        summary: formatSummary(`${won ? rows.length : "X"}/${TRIES}`, rows.map((r) => r.tone)),
      },
    };
  },
};

// Find extra How Old? photos of the same people from DIFFERENT years.
//
//   NODE_USE_ENV_PROXY=1 node scripts/harvest-how-old-eras.mjs --out eras.json [--per 3] [--gap 4]
//
// For each person in data/howold.json it asks the Commons API for their
// "<Name> in <year>" categories, and picks up to --per years that are at least --gap
// years from each other and from the photo we already use. In each year it takes the
// photos most likely to be portraits (named after them, "cropped"/"portrait" preferred)
// that have a free licence and an exact date taken in that year.
// Every candidate must still be checked by eye against the photo standard in
// harvest-how-old.mjs before it goes into data/howold.json.
import fs from "node:fs";
import { args } from "./lib/listings.mjs";

const opt = args({ out: "eras.json", per: "3", gap: "4", delay: "800", tries: "4" });
const UA = { "User-Agent": "DailyGamesContentCurator/1.0 (occasional, low-rate)" };
const API = "https://commons.wikimedia.org/w/api.php?format=json&formatversion=2&action=query&";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function api(q) {
  for (let i = 0; i < 4; i++) {
    const res = await fetch(API + q, { headers: UA }).catch(() => null);
    if (res && (res.status === 429 || res.status === 503)) { await sleep(15000 * (i + 1)); continue; }
    await sleep(Number(opt.delay));
    return res && res.ok ? res.json() : null;
  }
  return null;
}
const members = async (cat, type) =>
  ((await api(`list=categorymembers&cmtype=${type}&cmlimit=200&cmtitle=${encodeURIComponent(`Category:${cat}`)}`))?.query?.categorymembers ?? []).map((m) => m.title);
const strip = (s = "") => s.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim().slice(0, 80);
const FREE = /^(CC BY(-SA)? [0-9.]+|CC0|Public domain)/i;

const people = JSON.parse(fs.readFileSync(new URL("../data/howold.json", import.meta.url), "utf8"));
const out = [];
for (const p of people) {
  const surname = p.name.split(" ").filter((w) => w.length > 2).pop().toLowerCase();
  const have = [Number(p.photoDate.slice(0, 4))];
  let cats = await members(`${p.name} by year`, "subcat");
  if (!cats.length) cats = await members(p.name, "subcat");
  const years = [...new Set(cats.map((c) => Number((c.match(/ in (\d{4})$/) ?? [])[1])).filter(Boolean))].sort((a, b) => a - b);
  const picks = [];
  for (const y of [...years.filter((_, i) => i % 2 === 0), ...years.filter((_, i) => i % 2 === 1)]) {
    if (picks.length >= Number(opt.per)) break;
    if ([...have, ...picks].every((h) => Math.abs(h - y) >= Number(opt.gap))) picks.push(y);
  }
  let found = 0;
  for (const y of picks) {
    const files = (await members(`${p.name} in ${y}`, "file"))
      .filter((f) => /\.(jpe?g|png|webp)$/i.test(f) && f.toLowerCase().includes(surname))
      .sort((a, b) => (/crop|portrait|headshot/i.test(b) ? 1 : 0) - (/crop|portrait|headshot/i.test(a) ? 1 : 0))
      .slice(0, Number(opt.tries));
    if (!files.length) continue;
    const info = await api(`prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=960&titles=${encodeURIComponent(files.join("|"))}`);
    const pages = new Map((info?.query?.pages ?? []).map((pg) => [pg.title, pg]));
    for (const f of files) {
      const ii = pages.get(f)?.imageinfo?.[0];
      const m = ii?.extmetadata ?? {};
      const lic = strip(m.LicenseShortName?.value);
      const date = (strip(m.DateTimeOriginal?.value).match(/\d{4}-\d{2}-\d{2}/) ?? [])[0];
      if (!ii || !FREE.test(lic) || !date || Number(date.slice(0, 4)) !== y || date <= p.born) continue;
      out.push({
        name: p.name, known: p.known, born: p.born, source: p.source, photoDate: date, photoYear: y,
        photoCredit: `Photo: ${strip(m.Artist?.value) || "Unknown"}, ${lic}, via Wikimedia Commons`,
        file: f.replace(/^File:/, ""), photo: ii.thumburl, photoPage: ii.descriptionurl,
      });
      found++;
      break;
    }
  }
  console.log(`✓ ${p.name}: ${found} (years ${picks.join(", ") || "none"})`);
}
fs.writeFileSync(opt.out, JSON.stringify(out, null, 1) + "\n");
console.log(`\n${out.length} candidates → ${opt.out}`);

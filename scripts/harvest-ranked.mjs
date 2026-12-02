// Build Ranked puzzles from Wikidata (CC0): pools of well-known items with a number to sort by.
//
//   NODE_USE_ENV_PROXY=1 node scripts/harvest-ranked.mjs --out data/ranked.json --count 240
//
// Each pool query returns famous items (many Wikipedia language editions = well known) with a
// value. Puzzles pick 5 items from one pool whose values are clearly apart (no near-ties), and
// every item keeps a link to its Wikidata page so the answer can be checked.
// Sets stay in one ballpark (sizes within 25x, years within 120 years) so they need thought.
// --cache pools.json saves the downloaded pools so re-runs only re-pick puzzles.
import fs from "node:fs";
import { args, shuffle } from "./lib/listings.mjs";

const opt = args({ out: "data/ranked.json", count: "240", cache: "" });
const UA = { "User-Agent": "DailyGamesContentCurator/1.0 (occasional, low-rate)", Accept: "application/sparql-results+json" };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// prompt: what players sort by. unit formats the reveal. minLinks: fame threshold.
const POOLS = [
  { id: "country-pop", prompt: "Sort these countries by population, biggest first", unit: "people", where: "?x wdt:P31 wd:Q6256; wdt:P1082 ?v.", minLinks: 150 },
  { id: "country-area", prompt: "Sort these countries by area, biggest first", unit: "km²", where: "?x wdt:P31 wd:Q6256. ?x p:P2046 ?st. ?st psn:P2046/wikibase:quantityAmount ?v.", scale: 1e-6, minLinks: 150 },
  { id: "city-pop", prompt: "Sort these cities by population (within city limits), biggest first", unit: "people", where: "?x wdt:P31/wdt:P279* wd:Q1637706; wdt:P1082 ?v.", minLinks: 140 },
  { id: "mountain", prompt: "Sort these mountains by height, tallest first", unit: "m", where: "?x wdt:P31 wd:Q8502. ?x p:P2044 ?st. ?st psn:P2044/wikibase:quantityAmount ?v.", minLinks: 50 },
  { id: "building", prompt: "Sort these buildings by height, tallest first", unit: "m", where: "?x wdt:P31/wdt:P279* wd:Q11303. ?x p:P2048 ?st. ?st psn:P2048/wikibase:quantityAmount ?v.", minLinks: 30 },
  { id: "river", prompt: "Sort these rivers by length, longest first", unit: "km", where: "?x wdt:P31 wd:Q4022. ?x p:P2043 ?st. ?st psn:P2043/wikibase:quantityAmount ?v.", scale: 1e-3, minLinks: 60 },
  { id: "lake", prompt: "Sort these lakes by area, biggest first", unit: "km²", where: "?x wdt:P31 wd:Q23397. ?x p:P2046 ?st. ?st psn:P2046/wikibase:quantityAmount ?v.", scale: 1e-6, minLinks: 50 },
  { id: "film-year", prompt: "Sort these films by release year, oldest first", unit: "year", asc: true, where: "?x wdt:P31 wd:Q11424; wdt:P577 ?d. BIND(YEAR(?d) AS ?v)", minLinks: 90 },
  { id: "company-year", prompt: "Sort these companies by year founded, oldest first", unit: "year", asc: true, where: "?x wdt:P31/wdt:P279* wd:Q4830453; wdt:P571 ?d. BIND(YEAR(?d) AS ?v)", minLinks: 70 },
  { id: "person-born", prompt: "Sort these famous people by age, oldest first", unit: "year", asc: true, where: "?x wdt:P31 wd:Q5; wdt:P106 wd:Q33999; wdt:P569 ?d. BIND(YEAR(?d) AS ?v) FILTER(?v >= 1920)", minLinks: 110 },
  { id: "musician-born", prompt: "Sort these musicians by age, oldest first", unit: "year", asc: true, where: "?x wdt:P31 wd:Q5; wdt:P106 wd:Q177220; wdt:P569 ?d. BIND(YEAR(?d) AS ?v) FILTER(?v >= 1920)", minLinks: 110 },
  { id: "island", prompt: "Sort these islands by area, biggest first", unit: "km²", where: "?x wdt:P31 wd:Q23442. ?x p:P2046 ?st. ?st psn:P2046/wikibase:quantityAmount ?v.", scale: 1e-6, minLinks: 70 },
  { id: "us-state-pop", prompt: "Sort these US states by population, biggest first", unit: "people", where: "?x wdt:P31 wd:Q35657; wdt:P1082 ?v.", minLinks: 0 },
];

async function pool(p) {
  const q = `SELECT ?x ?xLabel (MAX(?v) AS ?val) (MAX(?links) AS ?l) WHERE {
    ${p.where}
    ?x wikibase:sitelinks ?links. FILTER(?links >= ${p.minLinks})
    SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
  } GROUP BY ?x ?xLabel ORDER BY DESC(?l) LIMIT 120`;
  for (let i = 0; i < 3; i++) {
    const res = await fetch(`https://query.wikidata.org/sparql?query=${encodeURIComponent(q)}`, { headers: UA, signal: AbortSignal.timeout(65000) }).catch((e) => ({ ok: false, status: e.name }));
    if (res.ok) {
      const rows = (await res.json()).results.bindings;
      return rows
        .map((b) => ({ name: b.xLabel.value, value: Math.round(Number(b.val.value) * (p.scale ?? 1) * 10) / 10, links: Number(b.l.value), qid: b.x.value.split("/").pop() }))
        .filter((r) => Number.isFinite(r.value) && r.value > 0 && !/^Q\d+$/.test(r.name));
    }
    console.error(`  ${p.id}: HTTP ${res.status}, retrying`);
    await sleep(10000);
  }
  return [];
}

/** Values must be clearly apart: 12% for sizes, 3 years for dates. */
const apart = (p, a, b) => (p.unit === "year" ? Math.abs(a - b) >= 3 : Math.abs(a - b) / Math.max(a, b) >= 0.12);

const cacheFile = opt.cache || "";
const pools = cacheFile && fs.existsSync(cacheFile) ? JSON.parse(fs.readFileSync(cacheFile, "utf8")) : {};
for (const p of POOLS) {
  if (pools[p.id]?.length) continue;
  pools[p.id] = await pool(p);
  console.log(`${p.id}: ${pools[p.id].length} items`);
  await sleep(2500);
}
if (cacheFile) fs.writeFileSync(cacheFile, JSON.stringify(pools));

const puzzles = [];
const usable = POOLS.filter((p) => pools[p.id].length >= 15);
let round = 0;
while (puzzles.length < Number(opt.count) && round < 400) {
  for (const p of usable) {
    if (puzzles.length >= Number(opt.count)) break;
    // Prefer the most famous items, but vary which ones by round.
    const items = shuffle(pools[p.id].slice(0, 80), 1000 + round * 31 + p.id.length);
    const pick = [];
    for (const it of items) {
      if (pick.length === 5) break;
      const vals = [...pick.map((q) => q.value), it.value];
      const close = p.unit === "year" ? Math.max(...vals) - Math.min(...vals) <= 120 : Math.max(...vals) / Math.min(...vals) <= 25;
      if (close && pick.every((q) => apart(p, q.value, it.value) && q.name !== it.name)) pick.push(it);
    }
    if (pick.length < 5) continue;
    const key = pick.map((x) => x.qid).sort().join();
    if (puzzles.some((z) => z.key === key)) continue;
    puzzles.push({
      key,
      id: `r${String(puzzles.length + 1).padStart(3, "0")}`,
      prompt: p.prompt,
      unit: p.unit,
      asc: Boolean(p.asc),
      items: pick.map((x) => ({ name: x.name, value: x.value, source: `https://www.wikidata.org/wiki/${x.qid}` })),
    });
  }
  round++;
}
fs.writeFileSync(opt.out, JSON.stringify(puzzles.map(({ key, ...z }) => z), null, 1) + "\n");
console.log(`\n${puzzles.length} puzzles → ${opt.out}`);

// Checks /data/*.json for missing fields and common mistakes. Run: npm run validate-data
import fs from "node:fs";

const load = (f) => JSON.parse(fs.readFileSync(new URL(`../data/${f}`, import.meta.url), "utf8"));
let problems = 0;
let noPhoto = 0;
const fail = (file, item, msg) => (problems++, console.error(`✗ ${file} ${item?.id ?? "?"}: ${msg}`));

function check(file, schema, extra = () => {}) {
  const items = load(file);
  const ids = new Set();
  for (const it of items) {
    if (ids.has(it.id)) fail(file, it, "duplicate id");
    ids.add(it.id);
    for (const [k, t] of Object.entries(schema)) {
      const v = it[k];
      const ok = t === "array" ? Array.isArray(v) : typeof v === t;
      if (!ok) fail(file, it, `${k} should be ${t}`);
    }
    extra(it, file);
  }
  console.log(`✓ ${file}: ${items.length} items`);
  return items;
}

check("listings.json", { id: "string", price: "number", photos: "array" }, (l, f) => {
  if (!l.location && !l.city) fail(f, l, "needs a location");
  if (l.currency !== undefined && !/^[A-Z]{3}$/.test(l.currency)) fail(f, l, "currency should be a 3-letter code like GBP");
  if (l.details !== undefined && !(Array.isArray(l.details) && l.details.every((d) => typeof d === "string" && d.includes(":")))) fail(f, l, 'details should be "Label: value" lines');
  if (!l.details && l.beds === undefined) fail(f, l, "needs details (clues)");
  if (l.price < 1000) fail(f, l, "price looks wrong");
  if (!l.photos.length) noPhoto++;
  if (l.photos.length && /wikimedia|geograph/.test(l.photos.join(" ")) && !l.photoCredit) fail(f, l, "Creative Commons photos need a photoCredit");
});
if (noPhoto) console.log(`  ${noPhoto} listing(s) have no photo yet (they show a country card instead)`);
const quotes = check("quotes.json", { id: "string", text: "string", isReal: "boolean", attribution: "string", sourceUrl: "string" }, (q, f) => {
  if (q.isReal && !q.sourceUrl) fail(f, q, "real quotes need a sourceUrl");
});
const real = quotes.filter((q) => q.isReal).length;
console.log(`  ${real} real / ${quotes.length - real} AI`);
check("startups.json", { id: "string", name: "string", aliases: "array", hq: "string", foundedYear: "number", sector: "string", lastRound: "string", lastRoundYear: "number", leadInvestor: "string", oneLiner: "string", logoUrl: "string" }, (s, f) => {
  if (s.oneLiner.toLowerCase().includes(s.name.toLowerCase())) fail(f, s, "oneLiner gives away the name");
});

check("ten.json", { id: "string", targetMs: "number" });
check("shades.json", { id: "string", h: "number", s: "number", b: "number" }, (c, f) => {
  if (c.h < 0 || c.h > 360 || c.s < 0 || c.s > 100 || c.b < 0 || c.b > 100) fail(f, c, "h 0–360, s/b 0–100");
});

check("howmany.json", { id: "string", kind: "string", count: "number" }, (h, f) => {
  if (!["jar", "gumballs", "balloons", "coins", "stars"].includes(h.kind)) fail(f, h, "kind must be jar, gumballs, balloons, coins or stars");
  if (h.count < 1 || h.count > 2000) fail(f, h, "count 1–2000");
});

check("ranked.json", { id: "string", prompt: "string", unit: "string", items: "array" }, (r, f) => {
  if (r.items.length !== 5) fail(f, r, "needs exactly 5 items");
  const vals = r.items.map((i) => i.value);
  if (new Set(vals).size !== 5) fail(f, r, "values must all differ");
});

check("howold.json", { id: "string", name: "string", born: "string", photo: "string" }, (h, f) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(h.born)) fail(f, h, "born must be YYYY-MM-DD");
  if (!/^https:\/\//.test(h.photo)) fail(f, h, "photo must be an https URL");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(h.photoDate ?? "") || h.photoDate <= h.born) fail(f, h, "photoDate must be YYYY-MM-DD, after the birth date");
});

check("crowdguess.json", { id: "string", question: "string", answer: "number", source: "string" }, (q, f) => {
  if (q.answer < 0 || q.answer > 100) fail(f, q, "answer must be 0–100");
});

check("halfway.json", { id: "string", a: "object", b: "object" }, (p, f) => {
  if (Math.abs(p.a.year - p.b.year) < 20) fail(f, p, "events should be at least 20 years apart");
});

if (problems) {
  console.error(`\n${problems} problem(s)`);
  process.exit(1);
}

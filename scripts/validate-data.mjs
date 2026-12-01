// Checks /data/*.json for missing fields and common mistakes. Run: npm run validate-data
import fs from "node:fs";

const load = (f) => JSON.parse(fs.readFileSync(new URL(`../data/${f}`, import.meta.url), "utf8"));
let problems = 0;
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

check("listings.json", { id: "string", city: "string", state: "string", beds: "number", baths: "number", sqft: "number", yearBuilt: "number", price: "number", photos: "array" }, (l, f) => {
  if (!l.photos.length) fail(f, l, "needs at least one photo");
  if (l.price < 1000) fail(f, l, "price looks wrong");
});
const quotes = check("quotes.json", { id: "string", text: "string", isReal: "boolean", attribution: "string", sourceUrl: "string" }, (q, f) => {
  if (q.isReal && !q.sourceUrl) fail(f, q, "real quotes need a sourceUrl");
});
const real = quotes.filter((q) => q.isReal).length;
console.log(`  ${real} real / ${quotes.length - real} AI`);
check("startups.json", { id: "string", name: "string", aliases: "array", hq: "string", foundedYear: "number", sector: "string", lastRound: "string", lastRoundYear: "number", leadInvestor: "string", oneLiner: "string", logoUrl: "string" }, (s, f) => {
  if (s.oneLiner.toLowerCase().includes(s.name.toLowerCase())) fail(f, s, "oneLiner gives away the name");
});

if (problems) {
  console.error(`\n${problems} problem(s)`);
  process.exit(1);
}

// Import real Singapore HDB resale prices into data/listings.json.
//
// 1. Download "Resale flat prices based on registration date from Jan-2017 onwards"
//    as CSV from https://data.gov.sg (search "HDB resale flat prices").
// 2. node scripts/import-sg-hdb.mjs path/to/ResaleflatpricesbasedonregistrationdatefromJan2017onwards.csv --count 60
//    Options: --months 6 (only sales from the last N months in the file), --dry-run
// 3. npm run validate-data, deploy, then /admin → Import. New listings arrive switched
//    off until you add a photo (use the search links in "Building (admin only)").
//
// Privacy: players see the town, flat type, floor area, storey RANGE and lease year,
// never the unit or the exact price. Block + street stay admin-only, for finding a photo.
import { readCsv } from "./lib/csv.mjs";
import { args, mergeIntoSeed, monthLabel, pickSpread, titleCase } from "./lib/listings.mjs";
import { createHash } from "node:crypto";
import fs from "node:fs";

const opt = args({ count: "60", months: "6" });
const file = opt._[0];
if (!file) {
  console.error("Usage: node scripts/import-sg-hdb.mjs <resale-prices.csv> [--count 60] [--months 6] [--dry-run]");
  process.exit(1);
}

const TIER = 100_000;
const CREDIT = "Contains information from the Resale Flat Prices dataset accessed from data.gov.sg, made available under the Singapore Open Data Licence v1.0.";

let header = null;
const rows = [];
// Also accepts the JSON from data.gov.sg's API:
//   curl "https://data.gov.sg/api/action/datastore_search?resource_id=d_8b84c4ee58e3cfc0ece0d773c8ca6abc&limit=6000&sort=month%20desc" -o resale.json
async function* source() {
  if (file.endsWith(".json")) {
    const recs = JSON.parse(fs.readFileSync(file, "utf8")).result?.records ?? [];
    const cols = ["month", "town", "flat_type", "block", "street_name", "storey_range", "floor_area_sqm", "lease_commence_date", "resale_price"];
    yield cols;
    for (const rec of recs) yield cols.map((c) => String(rec[c] ?? ""));
  } else yield* readCsv(file);
}
for await (const r of source()) {
  if (!header) {
    header = r.map((h) => h.trim().toLowerCase());
    for (const need of ["month", "town", "flat_type", "block", "street_name", "storey_range", "floor_area_sqm", "lease_commence_date", "resale_price"]) {
      if (!header.includes(need)) throw new Error(`Column "${need}" not found. Is this the HDB resale prices CSV?`);
    }
    continue;
  }
  const o = Object.fromEntries(header.map((h, i) => [h, (r[i] ?? "").trim()]));
  const price = Number(o.resale_price);
  if (!price || !/^\d{4}-\d{2}$/.test(o.month)) continue;
  rows.push({ ...o, price });
}
if (!rows.length) throw new Error("No rows read.");

// Most recent N months present in the file.
const months = [...new Set(rows.map((r) => r.month))].sort().slice(-Number(opt.months));
const recent = rows.filter((r) => months.includes(r.month));

const picked = pickSpread(recent, Number(opt.count), { tierOf: (r) => Math.floor(r.price / TIER), areaOf: (r) => r.town });

const listings = picked.map((r) => {
  const sqm = Number(r.floor_area_sqm);
  const building = `Blk ${r.block} ${titleCase(r.street_name)}`;
  const q = encodeURIComponent(`HDB ${building} Singapore`);
  return {
    id: "sg-" + createHash("sha1").update([r.month, r.block, r.street_name, r.storey_range, r.floor_area_sqm, r.price].join("|")).digest("hex").slice(0, 10),
    location: `${titleCase(r.town)}, Singapore`,
    country: "SG",
    currency: "SGD",
    price: r.price,
    details: [
      `Home: HDB ${r.flat_type.toLowerCase().replace(/^(\d) room$/, "$1-room")} flat`,
      `Floor area: ${sqm} m² (${Math.round(sqm * 10.7639).toLocaleString("en-US")} sq ft)`,
      `Storey: ${r.storey_range.toLowerCase()}`,
      `Lease began: ${r.lease_commence_date}`,
      `Sold: ${monthLabel(r.month)}`,
    ],
    photos: [],
    photoCredit: "",
    dataCredit: CREDIT,
    internalRef: `${building} · photo search: https://commons.wikimedia.org/w/index.php?search=${q}&title=Special:MediaSearch&type=image`,
  };
});

const res = mergeIntoSeed(listings, { dryRun: Boolean(opt["dry-run"]) });
console.log(`Singapore: read ${rows.length} sales, ${recent.length} in ${months[0]}…${months.at(-1)}; picked ${listings.length}.`);
console.log(`${opt["dry-run"] ? "[dry run] would add" : "Added"} ${res.added} (skipped ${res.skipped} already present). data/listings.json now has ${res.total}.`);

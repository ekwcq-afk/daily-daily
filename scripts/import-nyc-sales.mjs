// Import real New York City sale prices (NYC Department of Finance Rolling Sales) into data/listings.json.
//
// 1. Download recent residential sales as JSON from NYC Open Data:
//      curl -G 'https://data.cityofnewyork.us/resource/usep-8jbt.json' \
//        --data-urlencode '$limit=20000' \
//        --data-urlencode "\$where=sale_price > 150000 AND sale_date >= '2026-01-01'" -o nyc-sales.json
// 2. node scripts/import-nyc-sales.mjs nyc-sales.json --count 40   (--dry-run to preview)
// 3. npm run validate-data, deploy, then /admin → Import.
//
// Players see the borough + neighborhood, building type, size, year built and month sold.
// The street address (never the apartment number) stays admin-only for finding a photo.
import fs from "node:fs";
import { args, mergeIntoSeed, monthLabel, pickSpread, titleCase } from "./lib/listings.mjs";

const opt = args({ count: "40", min: "150000", max: "15000000" });
const file = opt._[0];
if (!file) {
  console.error("Usage: node scripts/import-nyc-sales.mjs <nyc-sales.json> [--count 40] [--dry-run]");
  process.exit(1);
}

const CREDIT = "Source: NYC Department of Finance, Rolling Sales, via NYC Open Data.";
const BOROUGH = { 1: "Manhattan", 2: "Bronx", 3: "Brooklyn", 4: "Queens", 5: "Staten Island" };
const TYPE = {
  "01": "One-family house",
  "02": "Two-family house",
  "03": "Three-family house",
  "09": "Co-op apartment (walk-up)",
  "10": "Co-op apartment (elevator building)",
  "12": "Condo (walk-up)",
  "13": "Condo (elevator building)",
};
const num = (v) => Number(String(v ?? "").replace(/,/g, "")) || 0;

const raw = JSON.parse(fs.readFileSync(file, "utf8"));
const rows = raw
  .map((r) => ({ ...r, price: num(r.sale_price), cat: String(r.building_class_category ?? "").slice(0, 2), sqft: num(r.gross_square_feet), year: num(r.year_built) }))
  .filter((r) => TYPE[r.cat] && BOROUGH[r.borough] && r.price >= Number(opt.min) && r.price <= Number(opt.max) && r.neighborhood && r.sale_date)
  // Houses need a size to be guessable; apartments are fine without (NYC doesn't record unit size).
  .filter((r) => (["01", "02", "03"].includes(r.cat) ? r.sqft > 300 : true));
if (!rows.length) throw new Error("No matching residential sales in the file.");

const picked = pickSpread(rows, Number(opt.count), { tierOf: (r) => Math.floor(r.price / 100_000), areaOf: (r) => r.neighborhood });

const listings = picked.map((r) => {
  const details = [`Home: ${TYPE[r.cat]}`];
  if (r.sqft > 0) details.push(`Size: ${r.sqft.toLocaleString("en-US")} sq ft (${Math.round(r.sqft / 10.7639)} m²)`);
  if (r.year > 1700) details.push(`Built: ${r.year}`);
  if (num(r.residential_units) > 1) details.push(`Units in building: ${num(r.residential_units)}`);
  details.push(`Sold: ${monthLabel(String(r.sale_date).slice(0, 7))}`);
  const street = String(r.address ?? "").split(",")[0]; // drop ", APT 4B"
  return {
    id: "ny-" + [r.borough, r.block, r.lot, String(r.sale_date).slice(0, 10).replace(/-/g, ""), r.price].join("-"),
    location: `${titleCase(r.neighborhood)}, ${BOROUGH[r.borough]}, New York`,
    country: "US",
    currency: "USD",
    price: r.price,
    details,
    photos: [],
    photoCredit: "",
    dataCredit: CREDIT,
    internalRef: `${titleCase(street)}, ${BOROUGH[r.borough]}, NY ${r.zip_code ?? ""}`.trim(),
  };
});

const res = mergeIntoSeed(listings, { dryRun: Boolean(opt["dry-run"]) });
console.log(`New York: ${raw.length} sales read, ${rows.length} usable; picked ${listings.length}.`);
console.log(`${opt["dry-run"] ? "[dry run] would add" : "Added"} ${res.added} (skipped ${res.skipped} already present). data/listings.json now has ${res.total}.`);

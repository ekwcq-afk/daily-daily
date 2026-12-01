// Import real England & Wales sale prices (HM Land Registry Price Paid Data) into data/listings.json.
//
// 1. Download a Price Paid Data CSV from
//    https://www.gov.uk/government/statistical-data-sets/price-paid-data-downloads
//    (the "current month" or a single-year file is plenty; the complete file is ~5 GB).
// 2. node scripts/import-uk-ppd.mjs path/to/pp-2026.csv --count 60
//    Options: --types D,S,T,F (Detached, Semi, Terraced, Flat; default all four)
//             --min 50000 --max 3000000 (skip odd sales), --dry-run
// 3. npm run validate-data, deploy, then /admin → Import. New listings arrive switched
//    off until you add a photo (use the search links in "Building (admin only)").
//
// Privacy: players see the town + postcode district (e.g. "Leeds (LS6)"), property type,
// tenure, new-build flag and sale month, never the street, house/flat number or exact price.
// The building's address stays admin-only, for finding a photo of its front.
import { readCsv } from "./lib/csv.mjs";
import { args, mergeIntoSeed, monthLabel, pickSpread, titleCase } from "./lib/listings.mjs";

const opt = args({ count: "60", types: "D,S,T,F", min: "50000", max: "3000000" });
const file = opt._[0];
if (!file) {
  console.error("Usage: node scripts/import-uk-ppd.mjs <pp-file.csv> [--count 60] [--types D,S,T,F] [--min 50000] [--max 3000000] [--dry-run]");
  process.exit(1);
}

const TIER = 100_000;
const year = new Date().getFullYear();
const CREDIT = `Contains HM Land Registry data © Crown copyright and database right ${year}. This data is licensed under the Open Government Licence v3.0.`;
const TYPES = { D: "Detached house", S: "Semi-detached house", T: "Terraced house", F: "Flat / maisonette" };
const TENURE = { F: "Freehold", L: "Leasehold" };
const wanted = new Set(String(opt.types).toUpperCase().split(","));

// PPD columns (no header row): id, price, date, postcode, type, new build, tenure,
// PAON (building), SAON (flat), street, locality, town, district, county, category, record status.
const rows = [];
for await (const r of readCsv(file)) {
  if (r.length < 15) continue;
  const [id, priceRaw, date, postcode, type, isNew, tenure, paon, , street, locality, town, district, county, category] = r.map((v) => v.trim());
  const price = Number(priceRaw);
  if (category !== "A") continue; // "A" = standard sale at full market value
  if (!wanted.has(type) || !TYPES[type] || !TENURE[tenure]) continue;
  if (!price || price < Number(opt.min) || price > Number(opt.max)) continue;
  if (!postcode || !town) continue;
  rows.push({ id, price, month: date.slice(0, 7), postcode, type, isNew, tenure, paon, street, locality, town, district, county });
}
if (!rows.length) throw new Error("No matching rows. Is this a Price Paid Data CSV?");

const picked = pickSpread(rows, Number(opt.count), { tierOf: (r) => Math.floor(r.price / TIER), areaOf: (r) => r.district || r.town });

const listings = picked.map((r) => {
  const outward = r.postcode.split(" ")[0];
  const country = r.district && /^(cardiff|swansea|newport|wrexham|gwynedd|conwy|powys|ceredigion|pembrokeshire|carmarthenshire|denbighshire|flintshire|monmouthshire|torfaen|blaenau gwent|caerphilly|merthyr tydfil|rhondda cynon taff|bridgend|neath port talbot|vale of glamorgan|isle of anglesey)/i.test(r.district) ? "Wales" : "England";
  // Building + street + postcode, never the flat number (SAON).
  const building = [r.paon, titleCase(r.street), r.postcode].filter(Boolean).join(", ");
  return {
    id: "gb-" + r.id.replace(/[{}-]/g, "").slice(0, 12).toLowerCase(),
    location: `${titleCase(r.town)} (${outward}), ${country}`,
    country: "GB",
    currency: "GBP",
    price: r.price,
    details: [
      `Home: ${TYPES[r.type]}`,
      `Tenure: ${TENURE[r.tenure]}`,
      `New build: ${r.isNew === "Y" ? "Yes" : "No"}`,
      `Area: ${titleCase(r.district || r.county)}`,
      `Sold: ${monthLabel(r.month)}`,
    ],
    photos: [],
    photoCredit: "",
    dataCredit: CREDIT,
    internalRef: `${building} · photo search: https://www.geograph.org.uk/search.php?q=${encodeURIComponent(r.postcode)}`,
  };
});

const res = mergeIntoSeed(listings, { dryRun: Boolean(opt["dry-run"]) });
console.log(`England & Wales: ${rows.length} matching sales; picked ${listings.length}.`);
console.log(`${opt["dry-run"] ? "[dry run] would add" : "Added"} ${res.added} (skipped ${res.skipped} already present). data/listings.json now has ${res.total}.`);

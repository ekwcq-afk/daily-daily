// Import real Irish sale prices (Residential Property Price Register) into data/listings.json.
//
// 1. Download a year from https://www.propertypriceregister.ie (Download → choose year), e.g.
//      curl -o PPR-2025.csv 'https://www.propertypriceregister.ie/website/npsra/ppr/npsra-ppr.nsf/Downloads/PPR-2025.csv/$FILE/PPR-2025.csv'
// 2. node scripts/import-ie-ppr.mjs PPR-2025.csv --count 30   (--dry-run to preview)
// 3. npm run validate-data, deploy, then /admin → Import.
//
// Skips sales flagged "Not Full Market Price" and VAT-exclusive new builds.
// Players see the town/area and county, new or second-hand, size band and month sold.
// The full address stays admin-only for finding a photo.
import fs from "node:fs";
import { createHash } from "node:crypto";
import { args, mergeIntoSeed, monthLabel, pickSpread, titleCase } from "./lib/listings.mjs";

const opt = args({ count: "30", min: "80000", max: "3000000" });
const file = opt._[0];
if (!file) {
  console.error("Usage: node scripts/import-ie-ppr.mjs <PPR-year.csv> [--count 30] [--dry-run]");
  process.exit(1);
}

const CREDIT = "Source: Residential Property Price Register, Property Services Regulatory Authority (propertypriceregister.ie).";

// The register is Windows-1252 encoded (the € sign and Irish fadas).
const text = new TextDecoder("windows-1252").decode(fs.readFileSync(file));
function parseCsv(t) {
  const rows = [];
  let row = [], f = "", q = false;
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (q) {
      if (ch === '"' && t[i + 1] === '"') (f += '"'), i++;
      else if (ch === '"') q = false;
      else f += ch;
    } else if (ch === '"') q = true;
    else if (ch === ",") row.push(f), (f = "");
    else if (ch === "\n") row.push(f.replace(/\r$/, "")), rows.push(row), (row = []), (f = "");
    else f += ch;
  }
  if (f || row.length) row.push(f), rows.push(row);
  return rows;
}
const [header, ...data] = parseCsv(text);
if (!header?.[0]?.startsWith("Date of Sale")) throw new Error("Not a Property Price Register CSV.");

const rows = data
  .filter((r) => r.length >= 8)
  .map(([date, address, county, eircode, price, notFull, vatEx, desc, size]) => {
    const [d, m, y] = date.split("/");
    return { month: `${y}-${m}`, day: `${y}${m}${d}`, address, county, eircode, price: Number(price.replace(/[^\d.]/g, "")), notFull, vatEx, desc, size };
  })
  .filter((r) => r.notFull === "No" && r.vatEx === "No" && r.price >= Number(opt.min) && r.price <= Number(opt.max));
if (!rows.length) throw new Error("No usable sales.");

/** Last part of the address is usually the town/area, e.g. "…, INCHICORE DUBLIN 8". */
const areaOf = (r) => titleCase(r.address.split(",").at(-1).trim()).replace(/^(County|Co\.?)\s+/i, "").trim();

const picked = pickSpread(rows, Number(opt.count), { tierOf: (r) => Math.floor((r.price * 1.08) / 100_000), areaOf: (r) => r.county + areaOf(r) });

const listings = picked.map((r) => {
  const area = areaOf(r);
  const county = titleCase(r.county);
  const details = [`Home: ${/^New/i.test(r.desc) ? "New-build" : "Second-hand"} house or apartment`, `County: ${county}`];
  if (r.size) details.push(`Size: ${r.size.replace("greater than or equal to", "≥").replace("less than", "<").replace("sq metres", "m²")}`);
  details.push(`Sold: ${monthLabel(r.month)}`);
  return {
    id: "ie-" + createHash("sha1").update([r.day, r.address, r.price].join("|")).digest("hex").slice(0, 10),
    location: area.toLowerCase() === county.toLowerCase() ? `County ${county}, Ireland` : `${area}, County ${county}, Ireland`,
    country: "IE",
    currency: "EUR",
    price: Math.round(r.price),
    details,
    photos: [],
    photoCredit: "",
    dataCredit: CREDIT,
    internalRef: `${titleCase(r.address)}${r.eircode ? ` ${r.eircode}` : ""}`,
  };
});

const res = mergeIntoSeed(listings, { dryRun: Boolean(opt["dry-run"]) });
console.log(`Ireland: ${data.length} sales read, ${rows.length} usable; picked ${listings.length}.`);
console.log(`${opt["dry-run"] ? "[dry run] would add" : "Added"} ${res.added} (skipped ${res.skipped} already present). data/listings.json now has ${res.total}.`);

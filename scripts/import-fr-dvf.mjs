// Import real French sale prices (DVF, "Demandes de valeurs foncières") into data/listings.json.
//
// 1. Download one or more department files (2025 = latest full year):
//      curl -L -o 75.csv.gz https://files.data.gouv.fr/geo-dvf/latest/csv/2025/departements/75.csv.gz
//    75 Paris · 69 Lyon · 13 Marseille · 06 Nice · 33 Bordeaux (any département number works)
// 2. node scripts/import-fr-dvf.mjs 75.csv.gz 69.csv.gz --count 40
//    Options: --cities Paris,Lyon,Marseille,Nice,Bordeaux (only these towns; --cities '' for all), --min, --max, --dry-run
// 3. npm run validate-data, deploy, then /admin → Import.
//
// Only simple sales are used: one apartment or house (plus optional cellars/parking),
// sold as a normal "Vente". Players see the town or Paris arrondissement, home type,
// floor area, rooms and month sold, never the street, number or exact price.
// DVF's licence forbids re-identifying people; area-level display respects that.
import fs from "node:fs";
import zlib from "node:zlib";
import { Readable } from "node:stream";
import { args, mergeIntoSeed, monthLabel, pickSpread, titleCase } from "./lib/listings.mjs";

const opt = args({ count: "40", min: "60000", max: "5000000", cities: "Paris,Lyon,Marseille,Nice,Bordeaux" });
const cityList = String(opt.cities).split(",").map((c) => c.trim().toLowerCase()).filter(Boolean);
if (!opt._.length) {
  console.error("Usage: node scripts/import-fr-dvf.mjs <dept.csv.gz> [more files…] [--count 40] [--dry-run]");
  process.exit(1);
}

const CREDIT = "Source: DVF (Demandes de valeurs foncières), DGFiP, via data.gouv.fr, Licence Ouverte / Etalab 2.0.";
const TYPES = { Appartement: "Apartment", Maison: "House" };

/** Small CSV line splitter (DVF geo files have no quoted commas in the fields we use, but handle quotes anyway). */
function split(line) {
  const out = [];
  let f = "", q = false;
  for (const ch of line) {
    if (q) ch === '"' ? (q = false) : (f += ch);
    else if (ch === '"') q = true;
    else if (ch === ",") out.push(f), (f = "");
    else f += ch;
  }
  out.push(f);
  return out;
}

async function* lines(file) {
  const input = fs.createReadStream(file);
  const stream = file.endsWith(".gz") ? input.pipe(zlib.createGunzip()) : input;
  let buf = "";
  for await (const chunk of Readable.from(stream)) {
    buf += chunk.toString("utf8");
    let i;
    while ((i = buf.indexOf("\n")) >= 0) {
      yield buf.slice(0, i).replace(/\r$/, "");
      buf = buf.slice(i + 1);
    }
  }
  if (buf) yield buf;
}

// Group rows by sale (id_mutation): a sale can span several lots/parcels.
const sales = new Map();
for (const file of opt._) {
  let header = null;
  for await (const line of lines(file)) {
    const r = split(line);
    if (!header) {
      header = Object.fromEntries(r.map((h, i) => [h, i]));
      if (!("id_mutation" in header)) throw new Error(`${file}: not a geo-dvf CSV`);
      continue;
    }
    const g = (k) => r[header[k]] ?? "";
    const id = g("id_mutation");
    let s = sales.get(id);
    if (!s) sales.set(id, (s = { id, date: g("date_mutation"), nature: g("nature_mutation"), price: Number(g("valeur_fonciere")), commune: g("nom_commune"), cp: g("code_postal"), homes: [], other: 0, street: `${g("adresse_numero")} ${g("adresse_nom_voie")}`.trim(), lat: g("latitude"), lon: g("longitude") }));
    const t = g("type_local");
    if (TYPES[t]) s.homes.push({ type: t, surface: Number(g("surface_reelle_bati")), rooms: Number(g("nombre_pieces_principales")), land: Number(g("surface_terrain")) || 0 });
    else if (t && t !== "Dépendance") s.other++;
  }
}

const rows = [...sales.values()].filter(
  (s) => s.nature === "Vente" && s.homes.length === 1 && s.other === 0 && s.price >= Number(opt.min) && s.price <= Number(opt.max) && s.homes[0].surface >= 9 && s.homes[0].rooms >= 1 &&
    (!cityList.length || cityList.some((c) => s.commune.toLowerCase() === c || s.commune.toLowerCase().startsWith(c + " "))),
);
if (!rows.length) throw new Error("No simple residential sales found.");

const picked = pickSpread(rows, Number(opt.count), { tierOf: (s) => Math.floor((s.price * 1.08) / 100_000), areaOf: (s) => s.commune });

const listings = picked.map((s) => {
  const h = s.homes[0];
  const place = titleCase(s.commune).replace(/ (\d+)E /i, " $1e ").replace(/Arrondissement/i, "arrondissement");
  const details = [
    `Home: ${TYPES[h.type]}`,
    `Floor area: ${h.surface} m² (${Math.round(h.surface * 10.7639).toLocaleString("en-US")} sq ft)`,
    `Rooms: ${h.rooms}`,
  ];
  if (h.type === "Maison" && h.land) details.push(`Plot: ${h.land.toLocaleString("en-US")} m²`);
  details.push(`Sold: ${monthLabel(s.date.slice(0, 7))}`);
  return {
    id: "fr-" + s.id.replace(/[^0-9a-z]/gi, "").toLowerCase(),
    location: `${place}, France`,
    country: "FR",
    currency: "EUR",
    price: Math.round(s.price),
    details,
    photos: [],
    photoCredit: "",
    dataCredit: CREDIT,
    internalRef: `${titleCase(s.street)}, ${s.cp} ${titleCase(s.commune)}${s.lat ? ` · ${s.lat},${s.lon}` : ""}`,
  };
});

const res = mergeIntoSeed(listings, { dryRun: Boolean(opt["dry-run"]) });
console.log(`France: ${sales.size} sales read, ${rows.length} simple home sales; picked ${listings.length}.`);
console.log(`${opt["dry-run"] ? "[dry run] would add" : "Added"} ${res.added} (skipped ${res.skipped} already present). data/listings.json now has ${res.total}.`);

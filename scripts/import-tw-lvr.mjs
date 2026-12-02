// Import real Taipei sale prices (Taiwan actual-price registration, 實價登錄) into data/listings.json.
//
// 1. Download a quarter's CSV zip (114S3 = 2025 Q3 in the ROC calendar; 2025 = year 114):
//      curl -o lvr.zip 'https://plvr.land.moi.gov.tw/DownloadSeason?season=114S3&type=zip&fileName=lvr_landcsv.zip'
//    and unzip a_lvr_land_a.csv (a = Taipei City; f = New Taipei City).
// 2. node scripts/import-tw-lvr.mjs a_lvr_land_a.csv --count 40   (--dry-run to preview)
// 3. npm run validate-data, deploy, then /admin → Import.
//
// Only plain home sales: land + building, residential use, no parking space bundled in,
// and no special-circumstance notes (sales between relatives, etc.).
// Players see the district, building type, floor area, layout, age and month sold.
// The registered address (already partly masked by the government) stays admin-only.
import { readCsv } from "./lib/csv.mjs";
import { args, mergeIntoSeed, MONTHS, pickSpread } from "./lib/listings.mjs";

const opt = args({ count: "40", min: "3000000", max: "300000000", city: "Taipei" });
const file = opt._[0];
if (!file) {
  console.error("Usage: node scripts/import-tw-lvr.mjs <x_lvr_land_x.csv> [--count 40] [--city Taipei] [--dry-run]");
  process.exit(1);
}

const CREDIT = "Source: Ministry of the Interior, Real Estate Actual Price Registration (plvr.land.moi.gov.tw), Open Government Data License v1.0.";
const DISTRICT = {
  中正區: "Zhongzheng", 大同區: "Datong", 中山區: "Zhongshan", 松山區: "Songshan", 大安區: "Da'an", 萬華區: "Wanhua",
  信義區: "Xinyi", 士林區: "Shilin", 北投區: "Beitou", 內湖區: "Neihu", 南港區: "Nangang", 文山區: "Wenshan",
  板橋區: "Banqiao", 新莊區: "Xinzhuang", 中和區: "Zhonghe", 永和區: "Yonghe", 三重區: "Sanchong", 新店區: "Xindian",
  淡水區: "Tamsui", 汐止區: "Xizhi", 土城區: "Tucheng", 蘆洲區: "Luzhou", 樹林區: "Shulin", 林口區: "Linkou",
};
const TYPE = {
  "住宅大樓(11層含以上有電梯)": "High-rise apartment (11+ floors)",
  "華廈(10層含以下有電梯)": "Mid-rise apartment with elevator",
  "公寓(5樓含以下無電梯)": "Walk-up apartment (no elevator)",
  透天厝: "Townhouse (whole building)",
  "套房(1房1廳1衛)": "Studio",
};
const BAD_NOTE = /親友|特殊關係|急買急賣|債權|瑕疵|含增建|未登記|地上權|共有/;
const rocYear = (s) => (s && s.length >= 6 ? Number(s.slice(0, s.length - 4)) + 1911 : null);

let header = null;
const rows = [];
for await (const r of readCsv(file)) {
  if (!header) {
    header = Object.fromEntries(r.map((h, i) => [h.replace(/^﻿/, "").trim(), i]));
    if (!("總價元" in header)) throw new Error("Not an actual-price registration CSV (Chinese header expected).");
    continue;
  }
  const g = (k) => (r[header[k]] ?? "").trim();
  if (!("鄉鎮市區" in header) || g("鄉鎮市區") === "The villages and towns urban district") continue; // English header row
  const type = TYPE[g("建物型態")];
  const price = Number(g("總價元"));
  const area = Number(g("建物移轉總面積平方公尺"));
  const deal = g("交易年月日");
  if (g("交易標的") !== "房地(土地+建物)" || !type || g("主要用途") !== "住家用") continue;
  if (BAD_NOTE.test(g("備註")) || !DISTRICT[g("鄉鎮市區")]) continue;
  if (!(price >= Number(opt.min) && price <= Number(opt.max)) || !(area >= 15)) continue;
  rows.push({
    id: g("編號"), district: g("鄉鎮市區"), type, price, area, deal,
    rooms: Number(g("建物現況格局-房")), halls: Number(g("建物現況格局-廳")), baths: Number(g("建物現況格局-衛")),
    built: rocYear(g("建築完成年月")), floor: g("移轉層次"), floors: g("總樓層數"), elevator: g("電梯"), address: g("土地位置建物門牌"),
  });
}
if (!rows.length) throw new Error("No plain residential sales found.");

const picked = pickSpread(rows, Number(opt.count), { tierOf: (r) => Math.floor((r.price * 0.031) / 100_000), areaOf: (r) => r.district });

const listings = picked.map((r) => {
  const y = rocYear(r.deal);
  const m = Number(r.deal.slice(-4, -2));
  const details = [
    `Home: ${r.type}`,
    `Floor area: ${Math.round(r.area)} m² (${Math.round(r.area * 0.3025)} ping, includes shared space)`,
  ];
  if (r.rooms) details.push(`Layout: ${r.rooms} bed · ${r.halls} living · ${r.baths} bath`);
  if (r.built && r.built > 1900) details.push(`Built: ${r.built}`);
  details.push(`Sold: ${MONTHS[m - 1]} ${y}`);
  return {
    id: "tw-" + r.id.toLowerCase(),
    location: `${DISTRICT[r.district]}, ${opt.city}, Taiwan`,
    country: "TW",
    currency: "TWD",
    price: r.price,
    details,
    photos: [],
    photoCredit: "",
    dataCredit: CREDIT,
    internalRef: r.address,
  };
});

const res = mergeIntoSeed(listings, { dryRun: Boolean(opt["dry-run"]) });
console.log(`Taiwan: ${rows.length} plain home sales; picked ${listings.length}.`);
console.log(`${opt["dry-run"] ? "[dry run] would add" : "Added"} ${res.added} (skipped ${res.skipped} already present). data/listings.json now has ${res.total}.`);

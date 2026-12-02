// Collect How Old? people: birth date from Wikidata + the newest openly licensed photo on Commons.
//
//   NODE_USE_ENV_PROXY=1 node scripts/harvest-how-old.mjs --out how-old-candidates.json
//
// Reads names from scripts/how-old-people.txt (English Wikipedia titles). Skips anyone who has
// died, has no birth date, or has no free photo. To find the most recent photo it opens the
// person's Commons category, prefers the newest "<Name> in <year>" sub-category, and picks the
// file with the latest date that names the person; it reads the licence and author from the
// file's own page. Review the photos by eye before using them.
//
// Photo standard (check every one by eye before adding it to data/howold.json):
// a clean, recent portrait of the actual person — face clearly visible, roughly head and
// shoulders. Reject: costumes or characters (e.g. an actor as the Joker), stage/concert shots,
// sunglasses, hats or hoods hiding the face, action or sports shots, distant or full-body shots,
// group photos, signatures, posters, statues, sketches, signs or anything that isn't them.
import fs from "node:fs";
import crypto from "node:crypto";
import { args } from "./lib/listings.mjs";

const opt = args({ out: "how-old-candidates.json", delay: "1100", limit: "0" });
const UA = { "User-Agent": "DailyGamesContentCurator/1.0 (occasional, low-rate)" };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const FREE = /\{\{\s*(?:self\s*\|\s*)?(cc-by(?:-sa)?-[0-9.]+(?:-[a-z]+)?|cc-zero|cc0|PD-[A-Za-z0-9-]+|GFDL[^|}]*|FAL)/i;

async function get(url, accept) {
  for (let i = 0; i < 3; i++) {
    const res = await fetch(url, { headers: { ...UA, ...(accept ? { Accept: accept } : {}) } });
    if (res.status === 429 || res.status === 503) {
      await sleep(15000);
      continue;
    }
    return res.ok ? res.text() : null;
  }
  return null;
}

const titles = fs.readFileSync(new URL("./how-old-people.txt", import.meta.url), "utf8").split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#"));
const uniq = [...new Set(titles)].slice(0, Number(opt.limit) || undefined);

// 1) Birth/death dates and the main Wikidata photo, in batches.
const iri = (t) => `<https://en.wikipedia.org/wiki/${encodeURIComponent(t.replace(/ /g, "_")).replace(/%2C/g, ",").replace(/%27/g, "'").replace(/%28/g, "(").replace(/%29/g, ")")}>`;
const facts = new Map();
for (let i = 0; i < uniq.length; i += 50) {
  const batch = uniq.slice(i, i + 50);
  const q = `SELECT ?article ?p ?pLabel ?born ?died ?img ?cat WHERE {
    VALUES ?article { ${batch.map(iri).join(" ")} }
    ?article schema:about ?p .
    ?p wdt:P569 ?born .
    OPTIONAL { ?p wdt:P570 ?died }
    OPTIONAL { ?p wdt:P18 ?img }
    OPTIONAL { ?p wdt:P373 ?cat }
    SERVICE wikibase:label { bd:serviceParam wikibase:language "en". } }`;
  const txt = await get(`https://query.wikidata.org/sparql?query=${encodeURIComponent(q)}`, "application/sparql-results+json");
  for (const b of JSON.parse(txt ?? '{"results":{"bindings":[]}}').results.bindings) {
    const title = decodeURIComponent(b.article.value.split("/wiki/")[1]).replace(/_/g, " ");
    if (facts.has(title)) continue;
    facts.set(title, {
      name: /^Q\d+$/.test(b.pLabel.value) ? title.replace(/ \((musician|singer)\)$/, "") : b.pLabel.value,
      born: b.born.value.slice(0, 10),
      died: b.died?.value ?? null,
      p18: b.img ? decodeURIComponent(b.img.value.split("Special:FilePath/")[1]).replace(/_/g, " ") : null,
      category: b.cat?.value ?? b.pLabel.value,
      qid: b.p.value.split("/").pop(),
    });
  }
  await sleep(1500);
}
console.log(`Wikidata: ${facts.size}/${uniq.length} found`);

function commonsUrls(file) {
  const name = file.replace(/ /g, "_");
  const h = crypto.createHash("md5").update(name).digest("hex");
  const enc = encodeURIComponent(name);
  return {
    thumb: `https://upload.wikimedia.org/wikipedia/commons/thumb/${h[0]}/${h.slice(0, 2)}/${enc}/800px-${enc}`,
    small: `https://upload.wikimedia.org/wikipedia/commons/thumb/${h[0]}/${h.slice(0, 2)}/${enc}/240px-${enc}`,
    page: `https://commons.wikimedia.org/wiki/File:${enc}`,
  };
}
const filesIn = (html) => [...new Set([...html.matchAll(/href="\/wiki\/File:([^"#?]+)"/g)].map((m) => decodeURIComponent(m[1]).replace(/_/g, " ")))].filter((f) => /\.(jpe?g|png|webp)$/i.test(f));
const yearIn = (s) => Math.max(0, ...[...s.matchAll(/(?:^|[^0-9])((?:19|20)\d\d)(?:[^0-9]|$)/g)].map((m) => Number(m[1])));

async function fileInfo(file) {
  const wt = await get(`https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replace(/ /g, "_"))}?action=raw`);
  await sleep(Number(opt.delay));
  if (!wt) return null;
  const lic = wt.match(FREE);
  if (!lic) return null;
  const dateRaw = (wt.match(/\|\s*[Dd]ate\s*=\s*([^\n|]*)/) ?? [])[1] ?? "";
  const year = yearIn(dateRaw) || yearIn(file);
  const author = ((wt.match(/\|\s*[Aa]uthor\s*=\s*([^\n]+)/) ?? [])[1] ?? "")
    .replace(/\[\[(?:[^|\]]*\|)?([^\]]*)\]\]/g, "$1").replace(/\[https?:\/\/\S+\s+([^\]]+)\]/g, "$1").replace(/\{\{[^}]*\}\}/g, "").replace(/<[^>]+>/g, "").trim().slice(0, 80);
  return { file, year, license: lic[1], author };
}

const out = [];
for (const [title, f] of facts) {
  if (f.died) continue;
  const surname = f.name.split(" ").filter((w) => w.length > 2).pop()?.toLowerCase() ?? "";
  let candidates = [];
  const catHtml = await get(`https://commons.wikimedia.org/wiki/Category:${encodeURIComponent(f.category.replace(/ /g, "_"))}`);
  await sleep(Number(opt.delay));
  if (catHtml) {
    // Newest "<Name> in 2024"-style sub-category, if any.
    const subs = [...catHtml.matchAll(/href="\/wiki\/Category:([^"]+)"/g)].map((m) => decodeURIComponent(m[1]).replace(/_/g, " ")).filter((c) => /\bin (20\d\d)$/.test(c) && c.toLowerCase().includes(surname));
    subs.sort((a, b) => yearIn(b) - yearIn(a));
    for (const sub of subs.slice(0, 2)) {
      const html = await get(`https://commons.wikimedia.org/wiki/Category:${encodeURIComponent(sub.replace(/ /g, "_"))}`);
      await sleep(Number(opt.delay));
      if (html) candidates.push(...filesIn(html).map((file) => ({ file, hint: yearIn(sub) })));
      if (candidates.length) break;
    }
    candidates.push(...filesIn(catHtml).map((file) => ({ file, hint: yearIn(file) })));
  }
  // Portrait-like files that name the person, newest first; cropped portraits get a small boost.
  candidates = candidates
    .filter((c) => c.file.toLowerCase().includes(surname))
    .map((c) => ({ ...c, score: (c.hint || yearIn(c.file)) + (/crop|portrait|headshot/i.test(c.file) ? 0.5 : 0) }))
    .sort((a, b) => b.score - a.score);
  const tried = new Set();
  let best = null;
  for (const c of candidates.slice(0, 3)) {
    if (tried.has(c.file)) continue;
    tried.add(c.file);
    const info = await fileInfo(c.file);
    if (info && (!best || info.year > best.year)) best = info;
  }
  if (f.p18 && !tried.has(f.p18) && (!best || !best.year || best.year < 2015)) {
    const info = await fileInfo(f.p18);
    if (info && (!best || info.year >= best.year)) best = info;
  }
  if (!best) {
    console.error(`– ${f.name}: no free photo found`);
    continue;
  }
  out.push({ name: f.name, born: f.born, qid: f.qid, photoYear: best.year || null, license: best.license, author: best.author, file: best.file, article: `https://en.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, "_"))}`, ...commonsUrls(best.file) });
  console.log(`✓ ${f.name} (b. ${f.born.slice(0, 4)}): photo ${best.year || "?"} · ${best.license}`);
}
fs.writeFileSync(opt.out, JSON.stringify(out, null, 2) + "\n");
console.log(`\n${out.length} people → ${opt.out}`);

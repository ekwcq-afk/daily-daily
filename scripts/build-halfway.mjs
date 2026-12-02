// Builds data/halfway.json (daily pairs) from data/src/halfway-events.json ([event, year] list).
//   node scripts/build-halfway.mjs
// Pairs are at least 20 years apart, never repeat, and an event isn't reused within 6 days.
// Appending events and re-running keeps existing pair ids stable only if you append to the
// end of halfway.json instead; once live, add new pairs by hand or extend this script.
import fs from "node:fs";
const ev = JSON.parse(fs.readFileSync("data/src/halfway-events.json", "utf8"));
let s = 7;
const rnd = () => ((s = Math.imul(s ^ (s >>> 15), 2246822507) + 0x6d2b79f5 >>> 0) / 2 ** 32);
const out = [], seen = new Set();
for (let t = 0; out.length < 300 && t < 200000; t++) {
  const a = ev[Math.floor(rnd() * ev.length)], b = ev[Math.floor(rnd() * ev.length)];
  if (a === b || Math.abs(a[1] - b[1]) < 20) continue;
  const key = [a[0], b[0]].sort().join("|");
  if (seen.has(key)) continue;
  if (out.slice(-6).some((o) => [o.a.event, o.b.event].some((x) => x === a[0] || x === b[0]))) continue;
  seen.add(key);
  out.push({ id: `h${String(out.length + 1).padStart(3, "0")}`, a: { event: a[0], year: a[1] }, b: { event: b[0], year: b[1] } });
}
fs.writeFileSync("data/halfway.json", JSON.stringify(out, null, 1) + "\n");
console.log(`${out.length} pairs from ${ev.length} events`);

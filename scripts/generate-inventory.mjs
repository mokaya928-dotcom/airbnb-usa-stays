import fs from "node:fs";
import path from "node:path";

const listings = JSON.parse(
  fs.readFileSync(path.join(process.cwd(), "src", "data", "airbnb", "listings.json"), "utf8")
);
const verticalsTs = fs.readFileSync(
  path.join(process.cwd(), "src", "data", "airbnb", "verticals.ts"),
  "utf8"
);

function getCountry(s) {
  const c = (s.country || "").toLowerCase();
  if (c === "australia") return "Australia";
  if (c === "uk" || c === "united kingdom") return "United Kingdom";
  if (c === "germany") return "Germany";
  return "United States";
}

const order = ["United States", "Australia", "United Kingdom", "Germany"];
const byCountry = Object.fromEntries(order.map((k) => [k, []]));
for (const s of listings) byCountry[getCountry(s)].push(s);

const lines = [
  "# Complete Catalog Inventory — All Locations & Every Listing",
  "",
  "Auto-generated directly from `src/data/airbnb/listings.json` and `src/data/airbnb/verticals.ts`.",
  "",
];

let grandHomes = 0;
for (const c of order) {
  const secs = byCountry[c];
  const cnt = secs.reduce((a, s) => a + s.listings.length, 0);
  grandHomes += cnt;
  lines.push(`## ${c} (${secs.length} Cities · ${cnt} Verified Homes)`, "");
  secs.forEach((s, si) => {
    lines.push(
      `### ${si + 1}. ${s.city}, ${s.stateFull || s.state || c} — \`/s/${s.id}\` (${s.listings.length} listings)`
    );
    s.listings.forEach((l, li) => {
      const headline = l.headline ? ` — ${l.headline}` : "";
      lines.push(
        `${li + 1}. **${l.title}**${headline} | $${l.priceUsd} (${l.nights}) | ★ ${l.rating} | \`/rooms/${l.id}\``
      );
    });
    lines.push("");
  });
}

// Parse verticals.ts cleanly
const secRe = /id:\s*"([^"]+)",\s*\r?\n\s*heading:\s*"([^"]+)"[\s\S]*?listings:\s*\[([\s\S]*?)\r?\n\s*\],/g;
const itemRe = /id:\s*"([^"]+)",\s*\r?\n\s*title:\s*"([^"]+)",\s*\r?\n\s*headline:\s*"([^"]+)",\s*\r?\n\s*priceUsd:\s*(\d+),[\s\S]*?nights:\s*"([^"]+)",\s*\r?\n\s*rating:\s*"([^"]+)"/g;

lines.push("## Boutique Hotels, Experiences & Concierge Services (All 4 Countries)", "");
let vCount = 0;
let vSecCount = 0;
let m;
while ((m = secRe.exec(verticalsTs)) !== null) {
  const [, sid, heading, body] = m;
  const items = [];
  let im;
  while ((im = itemRe.exec(body)) !== null) {
    items.push({
      id: im[1],
      title: im[2],
      headline: im[3],
      priceUsd: im[4],
      nights: im[5],
      rating: im[6],
    });
  }
  vSecCount++;
  vCount += items.length;
  lines.push(`### ${heading} — \`/s/${sid}\` (${items.length} listings)`);
  items.forEach((l, i) => {
    lines.push(
      `${i + 1}. **${l.title}** — ${l.headline} | $${l.priceUsd} (${l.nights}) | ★ ${l.rating} | \`/rooms/${l.id}\``
    );
  });
  lines.push("");
}

lines.push(
  "---",
  `- **Total Countries:** 4 (United States, Australia, United Kingdom, Germany)`,
  `- **Total Home Cities / Markets:** ${listings.length}`,
  `- **Total Verified Homes:** ${grandHomes}`,
  `- **Total Vertical Collections:** ${vSecCount} (${vCount} Boutique Hotels, Experiences & Concierge Services)`,
  `- **GRAND TOTAL COMPLETE LISTINGS:** ${grandHomes + vCount}`
);

fs.writeFileSync(
  path.join(process.cwd(), "docs", "COMPLETE_CATALOG_INVENTORY.md"),
  lines.join("\n")
);
console.log(
  `Generated docs/COMPLETE_CATALOG_INVENTORY.md: ${listings.length} cities (${grandHomes} homes) + ${vSecCount} vertical sections (${vCount} listings) = ${grandHomes + vCount} total listings.`
);

import fs from "node:fs";
import path from "node:path";

const WORKSPACE = process.cwd();
const DATA_PATH = path.join(WORKSPACE, "src", "data", "airbnb", "listings.json");
const VERTICALS_PATH = path.join(WORKSPACE, "src", "data", "airbnb", "verticals.ts");
const LISTINGS_DIR = path.join(WORKSPACE, "public", "sites", "airbnb", "listings");
const SCRATCH_DIR =
  "C:\\Users\\MY PC\\.gemini\\antigravity-cli\\brain\\28bab1fa-5f2f-4f78-b078-3c183e771cb3\\scratch";

const sections = JSON.parse(fs.readFileSync(DATA_PATH, "utf8"));
const mergedMap = {};

for (const file of ["same-prop-b1.json", "same-prop-b2.json", "same-prop-b3.json"]) {
  const full = path.join(SCRATCH_DIR, file);
  if (fs.existsSync(full)) {
    const data = JSON.parse(fs.readFileSync(full, "utf8"));
    Object.assign(mergedMap, data);
  }
}

let updatedCount = 0;
const missingSections = [];
for (const sec of sections) {
  if (mergedMap[sec.id] && mergedMap[sec.id].length > 0) {
    sec.listings = mergedMap[sec.id];
    updatedCount++;
  } else {
    const alreadyGood =
      sec.listings.length > 0 &&
      sec.listings.every((l) => Array.isArray(l.photos) && l.photos.length >= 4);
    if (!alreadyGood) missingSections.push(sec.id);
  }
}

fs.writeFileSync(DATA_PATH, JSON.stringify(sections, null, 2));

// Build lookup map: listingId -> listing (with its 5 same-property photos)
const byId = new Map();
for (const sec of sections) {
  for (const l of sec.listings) {
    byId.set(l.id, l);
  }
}

// Update verticals.ts so every vertical item uses its exact matched property's full same-property photos array (never single stale path!)
let verticalsSrc = fs.readFileSync(VERTICALS_PATH, "utf8");
// Match each image: "/sites/airbnb/listings/<id>.webp|jpg" (with optional existing photos array)
verticalsSrc = verticalsSrc.replace(
  /image:\s*"\/sites\/airbnb\/listings\/([a-z]+-\d+-\d+)(?:-p\d+)?\.(?:webp|jpg|png|avif)",(?:\s*photos:\s*\[[^\]]*\],)?/g,
  (match, baseId) => {
    const home = byId.get(baseId);
    if (!home || !home.photos || home.photos.length === 0) return match;
    const photosLiteral = JSON.stringify(home.photos);
    return `image: "${home.image}",\n        photos: ${photosLiteral},`;
  }
);
fs.writeFileSync(VERTICALS_PATH, verticalsSrc);

// Audit 100% of home listings for zero cross-listing photo sharing & disk existence
const allReferenced = new Set();
const photoOwners = new Map();
let crossShared = 0;
let missingFiles = 0;
let under5 = 0;
let totalHomes = 0;

for (const sec of sections) {
  for (const l of sec.listings) {
    totalHomes++;
    const photos = Array.isArray(l.photos) ? l.photos : [l.image];
    if (photos.length < 5) under5++;
    for (const p of photos) {
      allReferenced.add(path.basename(p));
      const fullPath = path.join(WORKSPACE, "public", p.replace(/^\//, ""));
      if (!fs.existsSync(fullPath) || fs.statSync(fullPath).size < 2000) {
        missingFiles++;
      }
      if (photoOwners.has(p) && photoOwners.get(p) !== l.id) {
        crossShared++;
      } else {
        photoOwners.set(p, l.id);
      }
    }
  }
}

// Also keep any image referenced in verticals.ts
const vertMatches = verticalsSrc.matchAll(/\/sites\/airbnb\/listings\/([^"'\s]+)/g);
for (const m of vertMatches) {
  allReferenced.add(m[1]);
}

// Clean up orphaned legacy single-photo files no longer referenced
let removedOrphans = 0;
for (const fname of fs.readdirSync(LISTINGS_DIR)) {
  if (!allReferenced.has(fname)) {
    fs.unlinkSync(path.join(LISTINGS_DIR, fname));
    removedOrphans++;
  }
}

console.log("=== SAME-PROPERTY PHOTO INTEGRITY AUDIT ===");
console.log("Cities updated from batches:", updatedCount, "/", sections.length);
console.log("Missing/incomplete cities:", missingSections.length, missingSections);
console.log("Total home listings:", totalHomes);
console.log("Listings with < 5 photos:", under5);
console.log("Cross-listing shared photos (MUST BE 0):", crossShared);
console.log("Missing/corrupt image files on disk (MUST BE 0):", missingFiles);
console.log("Total verified HD photos kept on disk:", allReferenced.size);
console.log("Orphaned old single-photo files cleaned up:", removedOrphans);

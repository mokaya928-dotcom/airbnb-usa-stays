import fs from "node:fs";
import path from "node:path";

const WORKSPACE = process.cwd();
const OUT_DIR = path.join(WORKSPACE, "src", "data", "airbnb", "countries");
fs.mkdirSync(OUT_DIR, { recursive: true });

const args = process.argv.slice(2);
const countryArgIdx = args.indexOf("--country");
const onlyCountry = countryArgIdx !== -1 ? args[countryArgIdx + 1]?.toLowerCase() : null;
const targetPerState = Number(
  args.includes("--min") ? args[args.indexOf("--min") + 1] : 108
);

const HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  "Accept-Language": "en-US,en;q=0.9",
  Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
};

const BLOCKLIST =
  /\b(hotel|hostel|motel|sonesta|marriott|hilton|ibis|novotel|premier inn|travelodge|wyndham|hyatt|accor|motel one|meininger|meriton|best western|drury|holiday inn)\b/i;

// ============================================================================
// ALL 83 STATES / TERRITORIES / REGIONS ACROSS USA, AUSTRALIA, UK & GERMANY
// ============================================================================
const STATE_CATALOG = {
  us: [
    { code: "AL", name: "Alabama", slug: "Alabama--United-States", region: "South", lat: 32.8067, lng: -86.7911 },
    { code: "AK", name: "Alaska", slug: "Alaska--United-States", region: "Pacific Northwest", lat: 61.3707, lng: -152.4044 },
    { code: "AZ", name: "Arizona", slug: "Arizona--United-States", region: "Southwest", lat: 33.7298, lng: -111.4312 },
    { code: "AR", name: "Arkansas", slug: "Arkansas--United-States", region: "South", lat: 34.9697, lng: -92.3731 },
    { code: "CA", name: "California", slug: "California--United-States", region: "West Coast", lat: 36.1162, lng: -119.6816 },
    { code: "CO", name: "Colorado", slug: "Colorado--United-States", region: "Mountain West", lat: 39.0598, lng: -105.3111 },
    { code: "CT", name: "Connecticut", slug: "Connecticut--United-States", region: "Northeast", lat: 41.5978, lng: -72.7554 },
    { code: "DE", name: "Delaware", slug: "Delaware--United-States", region: "Northeast", lat: 39.3185, lng: -75.5071 },
    { code: "DC", name: "District of Columbia", slug: "Washington--DC--United-States", region: "Northeast", lat: 38.9072, lng: -77.0369 },
    { code: "FL", name: "Florida", slug: "Florida--United-States", region: "Southeast", lat: 27.7663, lng: -81.6868 },
    { code: "GA", name: "Georgia", slug: "Georgia--United-States", region: "Southeast", lat: 33.0406, lng: -83.6431 },
    { code: "HI", name: "Hawaii", slug: "Hawaii--United-States", region: "Hawaii", lat: 21.0943, lng: -157.4983 },
    { code: "ID", name: "Idaho", slug: "Idaho--United-States", region: "Mountain West", lat: 44.2405, lng: -114.4788 },
    { code: "IL", name: "Illinois", slug: "Illinois--United-States", region: "Midwest", lat: 40.3495, lng: -88.9861 },
    { code: "IN", name: "Indiana", slug: "Indiana--United-States", region: "Midwest", lat: 39.8494, lng: -86.2583 },
    { code: "IA", name: "Iowa", slug: "Iowa--United-States", region: "Midwest", lat: 42.0115, lng: -93.2105 },
    { code: "KS", name: "Kansas", slug: "Kansas--United-States", region: "Midwest", lat: 38.5266, lng: -96.7265 },
    { code: "KY", name: "Kentucky", slug: "Kentucky--United-States", region: "South", lat: 37.6681, lng: -84.6701 },
    { code: "LA", name: "Louisiana", slug: "Louisiana--United-States", region: "South", lat: 31.1695, lng: -91.8678 },
    { code: "ME", name: "Maine", slug: "Maine--United-States", region: "Northeast", lat: 44.6939, lng: -69.3819 },
    { code: "MD", name: "Maryland", slug: "Maryland--United-States", region: "Northeast", lat: 39.0639, lng: -76.8021 },
    { code: "MA", name: "Massachusetts", slug: "Massachusetts--United-States", region: "Northeast", lat: 42.2302, lng: -71.5301 },
    { code: "MI", name: "Michigan", slug: "Michigan--United-States", region: "Midwest", lat: 43.3266, lng: -84.5361 },
    { code: "MN", name: "Minnesota", slug: "Minnesota--United-States", region: "Midwest", lat: 45.6945, lng: -93.9002 },
    { code: "MS", name: "Mississippi", slug: "Mississippi--United-States", region: "South", lat: 32.7416, lng: -89.6787 },
    { code: "MO", name: "Missouri", slug: "Missouri--United-States", region: "Midwest", lat: 38.4561, lng: -92.2884 },
    { code: "MT", name: "Montana", slug: "Montana--United-States", region: "Mountain West", lat: 46.9219, lng: -110.4544 },
    { code: "NE", name: "Nebraska", slug: "Nebraska--United-States", region: "Midwest", lat: 41.1254, lng: -98.2681 },
    { code: "NV", name: "Nevada", slug: "Nevada--United-States", region: "Southwest", lat: 38.3135, lng: -117.0554 },
    { code: "NH", name: "New Hampshire", slug: "New-Hampshire--United-States", region: "Northeast", lat: 43.4525, lng: -71.5639 },
    { code: "NJ", name: "New Jersey", slug: "New-Jersey--United-States", region: "Northeast", lat: 40.2989, lng: -74.521 },
    { code: "NM", name: "New Mexico", slug: "New-Mexico--United-States", region: "Southwest", lat: 34.8405, lng: -106.2485 },
    { code: "NY", name: "New York", slug: "New-York--United-States", region: "Northeast", lat: 42.1657, lng: -74.9481 },
    { code: "NC", name: "North Carolina", slug: "North-Carolina--United-States", region: "Southeast", lat: 35.6301, lng: -79.8064 },
    { code: "ND", name: "North Dakota", slug: "North-Dakota--United-States", region: "Midwest", lat: 47.5289, lng: -99.784 },
    { code: "OH", name: "Ohio", slug: "Ohio--United-States", region: "Midwest", lat: 40.3888, lng: -82.7649 },
    { code: "OK", name: "Oklahoma", slug: "Oklahoma--United-States", region: "South", lat: 35.5653, lng: -96.9289 },
    { code: "OR", name: "Oregon", slug: "Oregon--United-States", region: "Pacific Northwest", lat: 44.572, lng: -122.0709 },
    { code: "PA", name: "Pennsylvania", slug: "Pennsylvania--United-States", region: "Northeast", lat: 40.5908, lng: -77.2098 },
    { code: "RI", name: "Rhode Island", slug: "Rhode-Island--United-States", region: "Northeast", lat: 41.6809, lng: -71.5118 },
    { code: "SC", name: "South Carolina", slug: "South-Carolina--United-States", region: "Southeast", lat: 33.8569, lng: -80.945 },
    { code: "SD", name: "South Dakota", slug: "South-Dakota--United-States", region: "Midwest", lat: 44.2998, lng: -99.4388 },
    { code: "TN", name: "Tennessee", slug: "Tennessee--United-States", region: "South", lat: 35.7478, lng: -86.6923 },
    { code: "TX", name: "Texas", slug: "Texas--United-States", region: "South", lat: 31.0545, lng: -97.5635 },
    { code: "UT", name: "Utah", slug: "Utah--United-States", region: "Mountain West", lat: 40.15, lng: -111.8624 },
    { code: "VT", name: "Vermont", slug: "Vermont--United-States", region: "Northeast", lat: 44.0459, lng: -72.7107 },
    { code: "VA", name: "Virginia", slug: "Virginia--United-States", region: "Southeast", lat: 37.7693, lng: -78.17 },
    { code: "WA", name: "Washington", slug: "Washington--United-States", region: "Pacific Northwest", lat: 47.4009, lng: -121.4905 },
    { code: "WV", name: "West Virginia", slug: "West-Virginia--United-States", region: "Southeast", lat: 38.4912, lng: -80.9545 },
    { code: "WI", name: "Wisconsin", slug: "Wisconsin--United-States", region: "Midwest", lat: 44.2685, lng: -89.6165 },
    { code: "WY", name: "Wyoming", slug: "Wyoming--United-States", region: "Mountain West", lat: 42.756, lng: -107.3025 },
  ],
  au: [
    { code: "NSW", name: "New South Wales", slug: "New-South-Wales--Australia", region: "New South Wales", lat: -33.8688, lng: 151.2093 },
    { code: "VIC", name: "Victoria", slug: "Victoria--Australia", region: "Victoria", lat: -37.8136, lng: 144.9631 },
    { code: "QLD", name: "Queensland", slug: "Queensland--Australia", region: "Queensland", lat: -27.4698, lng: 153.0251 },
    { code: "WA", name: "Western Australia", slug: "Western-Australia--Australia", region: "Western Australia", lat: -31.9505, lng: 115.8605 },
    { code: "SA", name: "South Australia", slug: "South-Australia--Australia", region: "South Australia", lat: -34.9285, lng: 138.6007 },
    { code: "TAS", name: "Tasmania", slug: "Tasmania--Australia", region: "Tasmania", lat: -42.8821, lng: 147.3272 },
    { code: "ACT", name: "Australian Capital Territory", slug: "Australian-Capital-Territory--Australia", region: "Australian Capital Territory", lat: -35.2809, lng: 149.13 },
    { code: "NT", name: "Northern Territory", slug: "Northern-Territory--Australia", region: "Northern Territory", lat: -12.4634, lng: 130.8456 },
  ],
  uk: [
    { code: "LON", name: "Greater London", slug: "London--England--United-Kingdom", region: "England", lat: 51.5074, lng: -0.1278 },
    { code: "SW", name: "South West England", slug: "Cornwall--England--United-Kingdom", region: "England", lat: 50.85, lng: -3.6 },
    { code: "NW", name: "North West England", slug: "North-West-England--United-Kingdom", region: "England", lat: 53.75, lng: -2.6 },
    { code: "SE", name: "South East England", slug: "South-East-England--United-Kingdom", region: "England", lat: 51.25, lng: -0.6 },
    { code: "YRK", name: "Yorkshire & Northern England", slug: "Yorkshire--England--United-Kingdom", region: "England", lat: 53.9591, lng: -1.0815 },
    { code: "SCT", name: "Scotland", slug: "Scotland--United-Kingdom", region: "Scotland", lat: 55.9533, lng: -3.1883 },
    { code: "WLS", name: "Wales", slug: "Wales--United-Kingdom", region: "Wales", lat: 52.1307, lng: -3.7837 },
    { code: "NIR", name: "Northern Ireland", slug: "Northern-Ireland--United-Kingdom", region: "Northern Ireland", lat: 54.5973, lng: -5.9301 },
  ],
  de: [
    { code: "BE", name: "Berlin", slug: "Berlin--Germany", region: "Berlin", lat: 52.52, lng: 13.405 },
    { code: "BY", name: "Bavaria", slug: "Bavaria--Germany", region: "Bavaria", lat: 48.1351, lng: 11.582 },
    { code: "HH", name: "Hamburg", slug: "Hamburg--Germany", region: "Northern Germany", lat: 53.5511, lng: 9.9937 },
    { code: "HE", name: "Hesse", slug: "Hesse--Germany", region: "Hesse", lat: 50.1109, lng: 8.6821 },
    { code: "NW", name: "North Rhine-Westphalia", slug: "North-Rhine-Westphalia--Germany", region: "Rhineland", lat: 51.2277, lng: 6.7735 },
    { code: "BW", name: "Baden-Württemberg", slug: "Baden-Wurttemberg--Germany", region: "Baden-Württemberg", lat: 48.7758, lng: 9.1829 },
    { code: "SN", name: "Saxony", slug: "Saxony--Germany", region: "Saxony", lat: 51.0504, lng: 13.7373 },
    { code: "NI", name: "Lower Saxony", slug: "Lower-Saxony--Germany", region: "Northern Germany", lat: 52.3759, lng: 9.732 },
    { code: "SH", name: "Schleswig-Holstein", slug: "Schleswig-Holstein--Germany", region: "Northern Germany", lat: 54.3233, lng: 10.1228 },
    { code: "BB", name: "Brandenburg", slug: "Brandenburg--Germany", region: "Eastern Germany", lat: 52.4125, lng: 12.5316 },
    { code: "MV", name: "Mecklenburg-Vorpommern", slug: "Mecklenburg-Vorpommern--Germany", region: "Northern Germany", lat: 53.6127, lng: 12.4296 },
    { code: "RP", name: "Rhineland-Palatinate", slug: "Rhineland-Palatinate--Germany", region: "Western Germany", lat: 49.9129, lng: 7.45 },
    { code: "TH", name: "Thuringia", slug: "Thuringia--Germany", region: "Central Germany", lat: 50.9848, lng: 11.0299 },
    { code: "ST", name: "Saxony-Anhalt", slug: "Saxony-Anhalt--Germany", region: "Central Germany", lat: 51.9503, lng: 11.6923 },
    { code: "SL", name: "Saarland", slug: "Saarland--Germany", region: "Western Germany", lat: 49.3964, lng: 7.023 },
    { code: "HB", name: "Bremen", slug: "Bremen--Germany", region: "Northern Germany", lat: 53.0793, lng: 8.8017 },
  ],
};

const COUNTRY_LABEL = {
  us: "USA",
  au: "Australia",
  uk: "UK",
  de: "Germany",
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function decodeRoomId(rawId) {
  if (!rawId) return null;
  const s = String(rawId);
  if (/^\d+$/.test(s)) return s;
  try {
    const decoded = Buffer.from(s, "base64").toString("utf8");
    const m = decoded.match(/(\d+)$/);
    return m ? m[1] : null;
  } catch {
    return null;
  }
}

function parsePriceNumber(priceLine) {
  if (!priceLine) return null;
  const raw =
    priceLine.discountedPrice ||
    priceLine.price ||
    priceLine.originalPrice ||
    priceLine.accessibilityLabel ||
    "";
  const m = String(raw).match(/\$([\d,]+)/);
  if (!m) return null;
  const n = parseInt(m[1].replace(/,/g, ""), 10);
  return n >= 40 && n <= 40000 ? n : null;
}

function parseSpecs(structuredContent) {
  const texts = (structuredContent?.primaryLine || [])
    .map((x) => x?.body || "")
    .join(" ");
  const brM = texts.match(/(\d+)\s*bedroom/i);
  const bedM = texts.match(/(\d+)\s*bed(?!room)/i);
  const bathM = texts.match(/(\d+(?:\.\d+)?)\s*bath/i);
  return {
    bedrooms: brM ? parseInt(brM[1], 10) : undefined,
    beds: bedM ? parseInt(bedM[1], 10) : undefined,
    baths: bathM ? Math.round(parseFloat(bathM[1])) : undefined,
  };
}

function parseRatingAndReviews(avgRatingLocalized, ratingA11y) {
  const txt = String(avgRatingLocalized || "");
  const rM = txt.match(/([45]\.\d{1,2}|[1-5]\.\d)/);
  const revM =
    txt.match(/\((\d[\d,]*)\)/) ||
    String(ratingA11y || "").match(/(\d[\d,]*)\s*review/i);
  return {
    rating: rM ? rM[1] : "4.90",
    reviewCount: revM ? parseInt(revM[1].replace(/,/g, ""), 10) : undefined,
  };
}

function parseDeferredHtml(html) {
  const scriptMatches = [
    ...html.matchAll(
      /<script[^>]*id="data-deferred-state[^"]*"[^>]*>([\s\S]*?)<\/script>/g
    ),
  ];
  const results = [];
  let cursors = [];

  function walk(node) {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) {
      for (const item of node) walk(item);
      return;
    }
    if (Array.isArray(node.pageCursors) && node.pageCursors.length > cursors.length) {
      cursors = node.pageCursors;
    }
    if (
      node.__typename === "StaySearchResult" ||
      (node.demandStayListing && Array.isArray(node.contextualPictures))
    ) {
      results.push(node);
      return;
    }
    for (const k of Object.keys(node)) walk(node[k]);
  }

  for (const m of scriptMatches) {
    try {
      walk(JSON.parse(m[1]));
    } catch {}
  }

  return { results, cursors };
}

async function fetchPageHtml(url, attempt = 1) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const res = await fetch(url, { headers: HEADERS, signal: controller.signal });
    if (!res.ok) {
      if (attempt < 3 && (res.status === 429 || res.status >= 500)) {
        await sleep(1500 * attempt);
        return fetchPageHtml(url, attempt + 1);
      }
      return null;
    }
    return await res.text();
  } catch {
    if (attempt < 3) {
      await sleep(1000 * attempt);
      return fetchPageHtml(url, attempt + 1);
    }
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchStateListings(countryKey, stateCfg) {
  const baseUrl = `https://www.airbnb.com/s/${stateCfg.slug}/homes?room_types%5B%5D=Entire%20home%2Fapt&checkin=2026-12-18&checkout=2026-12-20&currency=USD`;
  const seenIds = new Set();
  const listings = [];
  const countryVal = COUNTRY_LABEL[countryKey];
  const sectionId = `stays-in-${countryKey}-${stateCfg.code.toLowerCase()}`;

  const collectFromResults = (rawResults) => {
    for (const node of rawResults) {
      const roomId = decodeRoomId(node.demandStayListing?.id || node.listing?.id);
      if (!roomId || seenIds.has(roomId)) continue;

      const title = (node.title || "").trim();
      const headline = (
        node.subtitle ||
        node.demandStayListing?.description?.name
          ?.localizedStringWithTranslationPreference ||
        ""
      ).trim();

      if (!title || BLOCKLIST.test(title) || BLOCKLIST.test(headline)) continue;

      const rawPics = (node.contextualPictures || [])
        .map((p) => (p?.picture || p?.baseUrl || "").split("?")[0])
        .filter(
          (u) =>
            /^https:\/\/a\d+\.muscache\.com\/im\/pictures\//.test(u) &&
            !/user|Avatar|AirbnbPlatformAssets/i.test(u)
        );
      const uniquePics = [...new Set(rawPics)].slice(0, 8).map((u) => `${u}?im_w=1200`);
      if (uniquePics.length < 3) continue;

      const priceUsd =
        parsePriceNumber(node.structuredDisplayPrice?.primaryLine) ||
        parsePriceNumber(node.structuredDisplayPrice?.secondaryLine);
      if (!priceUsd) continue;

      const coord = node.demandStayListing?.location?.coordinate;
      const lat =
        typeof coord?.latitude === "number"
          ? Number(coord.latitude.toFixed(5))
          : stateCfg.lat;
      const lng =
        typeof coord?.longitude === "number"
          ? Number(coord.longitude.toFixed(5))
          : stateCfg.lng;

      const { rating, reviewCount } = parseRatingAndReviews(
        node.avgRatingLocalized,
        node.avgRatingA11yLabel
      );
      const specs = parseSpecs(node.structuredContent);
      const isGuestFavorite =
        (node.badges || []).some((b) => /guest favorite|superhost/i.test(b?.text || "")) ||
        parseFloat(rating) >= 4.9;

      const inMatch = title.match(/\bin\s+(.+)$/i);
      const city = inMatch ? inMatch[1].trim() : stateCfg.name;
      const id = `${countryKey}-${stateCfg.code.toLowerCase()}-${roomId}`;

      seenIds.add(roomId);
      listings.push({
        id,
        title,
        headline: headline || undefined,
        priceUsd,
        priceKes: Math.round(priceUsd * 129),
        nights: node.structuredDisplayPrice?.primaryLine?.qualifier || "for 2 nights",
        rating,
        reviewCount,
        isGuestFavorite,
        ...(specs.bedrooms ? { bedrooms: specs.bedrooms } : {}),
        ...(specs.beds ? { beds: specs.beds } : {}),
        ...(specs.baths ? { baths: specs.baths } : {}),
        image: uniquePics[0],
        photos: uniquePics,
        href: `/rooms/${id}`,
        city,
        state: stateCfg.code,
        stateFull: stateCfg.name,
        region: stateCfg.region,
        country: countryVal,
        lat,
        lng,
      });
    }
  };

  // Page 1
  const html1 = await fetchPageHtml(baseUrl);
  if (!html1) return null;
  const page1 = parseDeferredHtml(html1);
  collectFromResults(page1.results);

  // Follow real server pagination cursors until >= targetPerState unique homes!
  const cursors = page1.cursors.slice(1, 12); // up to 12 pages (~216 homes max)
  for (let p = 0; p < cursors.length && listings.length < targetPerState; p++) {
    const cursorUrl = `${baseUrl}&pagination_search=true&cursor=${encodeURIComponent(cursors[p])}`;
    const htmlP = await fetchPageHtml(cursorUrl);
    if (!htmlP) continue;
    const parsed = parseDeferredHtml(htmlP);
    const before = listings.length;
    collectFromResults(parsed.results);
    if (listings.length === before && p >= 6) break;
    await sleep(120);
  }

  // If a tiny state/territory (e.g. ACT/NT/Delaware/Saarland) had fewer than 100 on dates Dec 18-20, try flexible/no-date search to top up to 100+!
  if (listings.length < 100) {
    const flexUrl = `https://www.airbnb.com/s/${stateCfg.slug}/homes?room_types%5B%5D=Entire%20home%2Fapt&currency=USD`;
    const htmlF = await fetchPageHtml(flexUrl);
    if (htmlF) {
      const pF = parseDeferredHtml(htmlF);
      collectFromResults(pF.results);
      for (let p = 1; p < Math.min(pF.cursors.length, 10) && listings.length < targetPerState; p++) {
        const cUrl = `${flexUrl}&pagination_search=true&cursor=${encodeURIComponent(pF.cursors[p])}`;
        const hC = await fetchPageHtml(cUrl);
        if (!hC) continue;
        collectFromResults(parseDeferredHtml(hC).results);
        await sleep(120);
      }
    }
  }

  return {
    id: sectionId,
    heading: `Popular homes in ${stateCfg.name}`,
    href: `/s/${sectionId}`,
    categories: ["all", "homes"],
    city: stateCfg.name,
    state: stateCfg.code,
    stateFull: stateCfg.name,
    region: stateCfg.region,
    country: countryVal,
    lat: stateCfg.lat,
    lng: stateCfg.lng,
    listings,
  };
}

async function runPool(items, concurrency, worker) {
  const results = new Array(items.length);
  let nextIdx = 0;
  async function runner() {
    while (nextIdx < items.length) {
      const idx = nextIdx++;
      results[idx] = await worker(items[idx], idx);
    }
  }
  await Promise.all(Array.from({ length: concurrency }, runner));
  return results;
}

const countriesToRun = onlyCountry
  ? [onlyCountry]
  : ["au", "uk", "de", "us"];

for (const ck of countriesToRun) {
  const states = STATE_CATALOG[ck];
  if (!states) {
    console.error("Unknown country:", ck);
    continue;
  }
  console.log(`\n=== Fetching ${COUNTRY_LABEL[ck]} (${states.length} states, target >= ${targetPerState} homes/state) ===`);
  const t0 = Date.now();
  const sections = await runPool(states, 4, async (st, idx) => {
    const sec = await fetchStateListings(ck, st);
    const count = sec?.listings?.length ?? 0;
    console.log(
      `  [${ck.toUpperCase()} ${idx + 1}/${states.length}] ${st.name} (${st.code}): ${count} real homes (avg ${
        count > 0
          ? (
              sec.listings.reduce((a, l) => a + l.photos.length, 0) / count
            ).toFixed(1)
          : 0
      } same-property photos/home)`
    );
    return sec;
  });

  const validSections = sections.filter((s) => s && s.listings.length > 0);
  const outFile = path.join(OUT_DIR, `${ck}.json`);
  fs.writeFileSync(outFile, JSON.stringify(validSections));
  const totalHomes = validSections.reduce((a, s) => a + s.listings.length, 0);
  const elapsed = ((Date.now() - t0) / 1000).toFixed(1);
  console.log(
    `SAVED ${outFile}: ${validSections.length} states, ${totalHomes} real homes in ${elapsed}s`
  );
}

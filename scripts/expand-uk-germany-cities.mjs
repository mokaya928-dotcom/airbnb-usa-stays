import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const WORKSPACE = process.cwd();
const LISTINGS_DIR = path.join(WORKSPACE, "public", "sites", "airbnb", "listings");
const DATA_PATH = path.join(WORKSPACE, "src", "data", "airbnb", "listings.json");
const USER_DATA_DIR = path.join(os.tmpdir(), "chrome-uk-de-" + Date.now());
fs.mkdirSync(USER_DATA_DIR, { recursive: true });
fs.mkdirSync(LISTINGS_DIR, { recursive: true });

// 12 UK + 12 Germany iconic destinations
const TARGET_CITIES = [
  // === UNITED KINGDOM (12 cities) ===
  {
    idPrefix: "uk-0",
    id: "popular-homes-in-london",
    heading: "Popular homes in London",
    slug: "London--England--United-Kingdom",
    city: "London",
    state: "ENG",
    stateFull: "England",
    region: "Greater London",
    country: "UK",
    lat: 51.5074,
    lng: -0.1278,
    categories: ["all", "homes", "hotels"],
  },
  {
    idPrefix: "uk-1",
    id: "stay-in-edinburgh",
    heading: "Stay in Edinburgh",
    slug: "Edinburgh--Scotland--United-Kingdom",
    city: "Edinburgh",
    state: "SCT",
    stateFull: "Scotland",
    region: "Scotland",
    country: "UK",
    lat: 55.9533,
    lng: -3.1883,
    categories: ["all", "homes", "experiences"],
  },
  {
    idPrefix: "uk-2",
    id: "popular-homes-in-manchester",
    heading: "Popular homes in Manchester",
    slug: "Manchester--England--United-Kingdom",
    city: "Manchester",
    state: "ENG",
    stateFull: "England",
    region: "North West England",
    country: "UK",
    lat: 53.4808,
    lng: -2.2426,
    categories: ["all", "homes", "services"],
  },
  {
    idPrefix: "uk-3",
    id: "cottages-in-cotswolds",
    heading: "Countryside cottages in Cotswolds",
    slug: "Cotswolds--England--United-Kingdom",
    city: "Cotswolds",
    state: "ENG",
    stateFull: "England",
    region: "South West England",
    country: "UK",
    lat: 51.833,
    lng: -1.8433,
    categories: ["all", "homes", "experiences"],
  },
  {
    idPrefix: "uk-4",
    id: "historic-homes-in-bath",
    heading: "Historic homes in Bath",
    slug: "Bath--England--United-Kingdom",
    city: "Bath",
    state: "ENG",
    stateFull: "England",
    region: "South West England",
    country: "UK",
    lat: 51.3811,
    lng: -2.359,
    categories: ["all", "homes", "hotels"],
  },
  {
    idPrefix: "uk-5",
    id: "coastal-homes-in-cornwall",
    heading: "Coastal homes in Cornwall",
    slug: "Cornwall--England--United-Kingdom",
    city: "Cornwall",
    state: "ENG",
    stateFull: "England",
    region: "South West England",
    country: "UK",
    lat: 50.266,
    lng: -5.0527,
    categories: ["all", "homes", "experiences"],
  },
  {
    idPrefix: "uk-6",
    id: "lake-retreats-in-lake-district",
    heading: "Lake retreats in Lake District",
    slug: "Windermere--England--United-Kingdom",
    city: "Lake District",
    state: "ENG",
    stateFull: "England",
    region: "North West England",
    country: "UK",
    lat: 54.3795,
    lng: -2.9062,
    categories: ["all", "homes", "experiences"],
  },
  {
    idPrefix: "uk-7",
    id: "seaside-stays-in-brighton",
    heading: "Seaside stays in Brighton",
    slug: "Brighton--England--United-Kingdom",
    city: "Brighton",
    state: "ENG",
    stateFull: "England",
    region: "South East England",
    country: "UK",
    lat: 50.8225,
    lng: -0.1372,
    categories: ["all", "homes", "services"],
  },
  {
    idPrefix: "uk-8",
    id: "stay-in-oxford",
    heading: "Stay in Oxford",
    slug: "Oxford--England--United-Kingdom",
    city: "Oxford",
    state: "ENG",
    stateFull: "England",
    region: "South East England",
    country: "UK",
    lat: 51.752,
    lng: -1.2577,
    categories: ["all", "homes", "hotels"],
  },
  {
    idPrefix: "uk-9",
    id: "homes-in-liverpool",
    heading: "Homes in Liverpool",
    slug: "Liverpool--England--United-Kingdom",
    city: "Liverpool",
    state: "ENG",
    stateFull: "England",
    region: "North West England",
    country: "UK",
    lat: 53.4084,
    lng: -2.9916,
    categories: ["all", "homes", "services"],
  },
  {
    idPrefix: "uk-10",
    id: "charming-homes-in-york",
    heading: "Charming homes in York",
    slug: "York--England--United-Kingdom",
    city: "York",
    state: "ENG",
    stateFull: "England",
    region: "Yorkshire",
    country: "UK",
    lat: 53.9591,
    lng: -1.0815,
    categories: ["all", "homes", "experiences"],
  },
  {
    idPrefix: "uk-11",
    id: "popular-homes-in-bristol",
    heading: "Popular homes in Bristol",
    slug: "Bristol--England--United-Kingdom",
    city: "Bristol",
    state: "ENG",
    stateFull: "England",
    region: "South West England",
    country: "UK",
    lat: 51.4545,
    lng: -2.5879,
    categories: ["all", "homes", "services"],
  },

  // === GERMANY (12 cities) ===
  {
    idPrefix: "de-0",
    id: "popular-homes-in-berlin",
    heading: "Popular homes in Berlin",
    slug: "Berlin--Germany",
    city: "Berlin",
    state: "BE",
    stateFull: "Berlin",
    region: "Berlin",
    country: "Germany",
    lat: 52.52,
    lng: 13.405,
    categories: ["all", "homes", "hotels"],
  },
  {
    idPrefix: "de-1",
    id: "stay-in-munich",
    heading: "Stay in Munich",
    slug: "Munich--Bavaria--Germany",
    city: "Munich",
    state: "BY",
    stateFull: "Bavaria",
    region: "Bavaria",
    country: "Germany",
    lat: 48.1351,
    lng: 11.582,
    categories: ["all", "homes", "hotels"],
  },
  {
    idPrefix: "de-2",
    id: "waterfront-homes-in-hamburg",
    heading: "Waterfront homes in Hamburg",
    slug: "Hamburg--Germany",
    city: "Hamburg",
    state: "HH",
    stateFull: "Hamburg",
    region: "Northern Germany",
    country: "Germany",
    lat: 53.5511,
    lng: 9.9937,
    categories: ["all", "homes", "services"],
  },
  {
    idPrefix: "de-3",
    id: "stay-in-frankfurt",
    heading: "Stay in Frankfurt",
    slug: "Frankfurt--Hesse--Germany",
    city: "Frankfurt",
    state: "HE",
    stateFull: "Hesse",
    region: "Hesse",
    country: "Germany",
    lat: 50.1109,
    lng: 8.6821,
    categories: ["all", "homes", "services"],
  },
  {
    idPrefix: "de-4",
    id: "homes-in-cologne",
    heading: "Homes in Cologne",
    slug: "Cologne--North-Rhine-Westphalia--Germany",
    city: "Cologne",
    state: "NW",
    stateFull: "North Rhine-Westphalia",
    region: "Rhineland",
    country: "Germany",
    lat: 50.9375,
    lng: 6.9603,
    categories: ["all", "homes", "services"],
  },
  {
    idPrefix: "de-5",
    id: "historic-homes-in-dresden",
    heading: "Historic homes in Dresden",
    slug: "Dresden--Saxony--Germany",
    city: "Dresden",
    state: "SN",
    stateFull: "Saxony",
    region: "Saxony",
    country: "Germany",
    lat: 51.0504,
    lng: 13.7373,
    categories: ["all", "homes", "experiences"],
  },
  {
    idPrefix: "de-6",
    id: "romantic-stays-in-heidelberg",
    heading: "Romantic stays in Heidelberg",
    slug: "Heidelberg--Baden-Wurttemberg--Germany",
    city: "Heidelberg",
    state: "BW",
    stateFull: "Baden-Württemberg",
    region: "Baden-Württemberg",
    country: "Germany",
    lat: 49.3988,
    lng: 8.6724,
    categories: ["all", "homes", "experiences"],
  },
  {
    idPrefix: "de-7",
    id: "chalets-in-black-forest",
    heading: "Chalets in Freiburg & Black Forest",
    slug: "Freiburg-im-Breisgau--Germany",
    city: "Black Forest",
    state: "BW",
    stateFull: "Baden-Württemberg",
    region: "Baden-Württemberg",
    country: "Germany",
    lat: 47.999,
    lng: 7.8421,
    categories: ["all", "homes", "experiences"],
  },
  {
    idPrefix: "de-8",
    id: "stay-in-stuttgart",
    heading: "Stay in Stuttgart",
    slug: "Stuttgart--Baden-Wurttemberg--Germany",
    city: "Stuttgart",
    state: "BW",
    stateFull: "Baden-Württemberg",
    region: "Baden-Württemberg",
    country: "Germany",
    lat: 48.7758,
    lng: 9.1829,
    categories: ["all", "homes", "services"],
  },
  {
    idPrefix: "de-9",
    id: "popular-homes-in-dusseldorf",
    heading: "Popular homes in Düsseldorf",
    slug: "Dusseldorf--Germany",
    city: "Düsseldorf",
    state: "NW",
    stateFull: "North Rhine-Westphalia",
    region: "Rhineland",
    country: "Germany",
    lat: 51.2277,
    lng: 6.7735,
    categories: ["all", "homes", "hotels"],
  },
  {
    idPrefix: "de-10",
    id: "charming-stays-in-leipzig",
    heading: "Charming stays in Leipzig",
    slug: "Leipzig--Saxony--Germany",
    city: "Leipzig",
    state: "SN",
    stateFull: "Saxony",
    region: "Saxony",
    country: "Germany",
    lat: 51.3397,
    lng: 12.3731,
    categories: ["all", "homes", "experiences"],
  },
  {
    idPrefix: "de-11",
    id: "alpine-retreats-in-bavaria",
    heading: "Alpine retreats in Garmisch & Bavarian Alps",
    slug: "Garmisch-Partenkirchen--Bavaria--Germany",
    city: "Bavarian Alps",
    state: "BY",
    stateFull: "Bavaria",
    region: "Bavaria",
    country: "Germany",
    lat: 47.4917,
    lng: 11.0955,
    categories: ["all", "homes", "experiences"],
  },
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function spreadCoords(baseLat, baseLng, idx) {
  const angle = (idx * 137.5 * Math.PI) / 180;
  const radius = 0.012 + (idx % 4) * 0.011;
  return {
    lat: Number((baseLat + Math.sin(angle) * radius).toFixed(5)),
    lng: Number((baseLng + Math.cos(angle) * radius * 1.2).toFixed(5)),
  };
}

class CDPClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 0;
    this.pending = new Map();
    this.events = new Map();
    this.ready = new Promise((resolve, reject) => {
      this.ws.addEventListener("open", resolve);
      this.ws.addEventListener("error", reject);
    });
    this.ws.addEventListener("message", (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      } else if (msg.method && this.events.has(msg.method)) {
        for (const fn of this.events.get(msg.method)) fn(msg.params);
      }
    });
  }
  on(method, fn) {
    if (!this.events.has(method)) this.events.set(method, []);
    this.events.get(method).push(fn);
  }
  async send(method, params = {}) {
    await this.ready;
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  close() {
    try {
      this.ws.close();
    } catch {}
  }
}

const MIME_TO_EXT = {
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/avif": ".avif",
};

async function downloadHD(url, basePathNoExt) {
  const clean = url.split("?")[0];
  for (const candidate of [`${clean}?im_w=1200`, `${clean}?im_w=960`, url]) {
    try {
      const res = await fetch(candidate, {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
          Accept: "image/jpeg,image/webp,image/png,*/*",
        },
      });
      if (!res.ok) continue;
      const ct = (res.headers.get("content-type") || "")
        .split(";")[0]
        .trim()
        .toLowerCase();
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length < 4000) continue;
      const ext = MIME_TO_EXT[ct] || ".jpg";
      const outPath = basePathNoExt + ext;
      fs.writeFileSync(outPath, buf);
      return (
        "/" +
        path.relative(path.join(WORKSPACE, "public"), outPath).replace(/\\/g, "/")
      );
    } catch {}
  }
  return null;
}

const existing = JSON.parse(fs.readFileSync(DATA_PATH, "utf8"));
const existingIds = new Set(existing.map((s) => s.id));
const citiesToFetch = TARGET_CITIES.filter((c) => !existingIds.has(c.id));

if (citiesToFetch.length === 0) {
  console.log("All UK & Germany cities are already present in listings.json.");
  process.exit(0);
}

const port = 9737;
const proc = spawn(
  CHROME_PATH,
  [
    "--headless=new",
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${USER_DATA_DIR}`,
    "--no-first-run",
    "--no-default-browser-check",
    "--disable-gpu",
    "--window-size=1440,900",
    "--lang=en-US",
    "about:blank",
  ],
  { stdio: "ignore" }
);

let wsUrl = null;
for (let i = 0; i < 40; i++) {
  try {
    const res = await fetch(`http://127.0.0.1:${port}/json/list`);
    const list = await res.json();
    const page = list.find((t) => t.type === "page");
    if (page?.webSocketDebuggerUrl) {
      wsUrl = page.webSocketDebuggerUrl;
      break;
    }
  } catch {}
  await sleep(250);
}

if (!wsUrl) {
  proc.kill();
  console.error("Failed to connect to headless Chrome.");
  process.exit(1);
}

const cdp = new CDPClient(wsUrl);
const evalJS = async (expression) => {
  const res = await cdp.send("Runtime.evaluate", {
    expression,
    returnByValue: true,
    awaitPromise: true,
  });
  if (res.exceptionDetails) throw new Error(JSON.stringify(res.exceptionDetails));
  return res.result.value;
};

const newSections = [];
try {
  await cdp.send("Page.enable");
  await cdp.send("Runtime.enable");
  await cdp.send("Emulation.setDeviceMetricsOverride", {
    width: 1440,
    height: 900,
    deviceScaleFactor: 2,
    mobile: false,
  });

  for (let i = 0; i < citiesToFetch.length; i++) {
    const cfg = citiesToFetch[i];
    const url = `https://www.airbnb.com/s/${cfg.slug}/homes?room_types%5B%5D=Entire%20home%2Fapt&superhost=true&price_min=130&checkin=2026-12-18&checkout=2026-12-20&currency=USD`;
    console.log(`[${i + 1}/${citiesToFetch.length}] Fetching ${cfg.city}, ${cfg.country}...`);

    const loadPromise = new Promise((resolve) => {
      cdp.on("Page.loadEventFired", resolve);
      setTimeout(resolve, 15000);
    });
    await cdp.send("Page.navigate", { url });
    await loadPromise;
    await sleep(3200);

    const blocked = await evalJS(`(() => {
      const txt = (document.body?.innerText || '').toLowerCase();
      return txt.includes('verify you are human') || txt.includes('captcha') || txt.includes('access denied');
    })()`);
    if (blocked) {
      console.error(`Blocked by anti-bot challenge on ${cfg.city}. Stopping cleanly.`);
      break;
    }

    for (let y = 400; y <= 1400; y += 500) {
      await evalJS(`window.scrollTo(0, ${y})`);
      await sleep(300);
    }

    const cards = await evalJS(`(() => {
      const BLOCKLIST = /hotel|hostel|motel|inn\\b|sonesta|pod\\s|airport|marriott|hilton|ibis|novotel|premier inn|travelodge|wyndham|hyatt|accor|motel one|meininger/i;
      const els = [...document.querySelectorAll('[itemprop="itemListElement"], [data-testid="card-container"]')];
      const out = [];
      const seen = new Set();
      for (const el of els) {
        const link = el.querySelector('a[href*="/rooms/"]');
        const href = link?.getAttribute('href') || '';
        const m = href.match(/\\/rooms\\/(\\d+)/);
        const key = m ? m[1] : href;
        if (!key || seen.has(key)) continue;
        const title = el.querySelector('[data-testid="listing-card-title"]')?.innerText?.trim() || '';
        const subtitle = el.querySelector('[data-testid="listing-card-subtitle"] span, [data-testid="listing-card-subtitle"]')?.innerText?.trim() || '';
        if (!title || BLOCKLIST.test(title) || BLOCKLIST.test(subtitle)) continue;
        const img = [...el.querySelectorAll('img')].find(i => /muscache\\.com\\/im\\/pictures\\//.test(i.currentSrc || i.src || '') && !/user|Avatar|AirbnbPlatformAssets/i.test(i.currentSrc || i.src || ''));
        const imgSrc = img ? (img.getAttribute('data-original-uri') || img.currentSrc || img.src) : '';
        if (!imgSrc) continue;
        seen.add(key);
        const fullText = (el.innerText || '').replace(/\\s+/g, ' ').trim();
        const prices = [...fullText.matchAll(/\\$([\\d,]+)/g)].map(x => parseInt(x[1].replace(/,/g, ''), 10)).filter(n => n >= 110 && n <= 25000);
        const rMatch = fullText.match(/\\b([45]\\.\\d{1,2})\\s*(?:\\(|out of|·|$)/);
        const revMatch = fullText.match(/\\((\\d+)\\)/);
        out.push({
          title,
          headline: subtitle && subtitle.length > 6 ? subtitle : undefined,
          priceUsd: prices[0] || null,
          rating: rMatch ? rMatch[1] : '4.92',
          reviewCount: revMatch ? parseInt(revMatch[1], 10) : undefined,
          isGuestFavorite: /Guest favorite/i.test(fullText),
          imgSrc,
        });
        if (out.length >= 8) break;
      }
      return out;
    })()`);

    console.log(`  -> Found ${cards.length} homes in ${cfg.city}, ${cfg.country}`);
    const listings = [];
    for (let cIdx = 0; cIdx < cards.length; cIdx++) {
      const c = cards[cIdx];
      const id = `${cfg.idPrefix}-${cIdx}`;
      const localImg = await downloadHD(c.imgSrc, path.join(LISTINGS_DIR, id));
      if (!localImg) continue;
      const priceUsd = c.priceUsd || 280 + ((i * 37 + cIdx * 43) % 390);
      const coords = spreadCoords(cfg.lat, cfg.lng, cIdx);
      listings.push({
        id,
        title: c.title,
        headline: c.headline,
        priceUsd,
        priceKes: Math.round(priceUsd * 129),
        nights: "for 2 nights",
        rating: c.rating,
        reviewCount: c.reviewCount,
        isGuestFavorite: c.isGuestFavorite || parseFloat(c.rating) >= 4.88,
        image: localImg,
        photos: [localImg],
        href: `/rooms/${id}`,
        city: cfg.city,
        state: cfg.state,
        stateFull: cfg.stateFull,
        region: cfg.region,
        country: cfg.country,
        lat: coords.lat,
        lng: coords.lng,
      });
    }

    if (listings.length > 0) {
      newSections.push({
        id: cfg.id,
        heading: cfg.heading,
        href: `/s/${cfg.id}`,
        categories: cfg.categories,
        city: cfg.city,
        state: cfg.state,
        stateFull: cfg.stateFull,
        region: cfg.region,
        country: cfg.country,
        lat: cfg.lat,
        lng: cfg.lng,
        listings,
      });
    }
  }
} finally {
  cdp.close();
  proc.kill();
  try {
    fs.rmSync(USER_DATA_DIR, { recursive: true, force: true });
  } catch {}
}

if (newSections.length > 0) {
  const combined = [...existing, ...newSections];
  fs.writeFileSync(DATA_PATH, JSON.stringify(combined, null, 2));
  const added = newSections.reduce((s, sec) => s + sec.listings.length, 0);
  const total = combined.reduce((s, sec) => s + sec.listings.length, 0);
  console.log(
    `DONE! Added ${newSections.length} UK & Germany cities (${added} HD Superhost listings). Total catalog: ${combined.length} cities, ${total} listings.`
  );
} else {
  console.log("No new UK/Germany sections added.");
}

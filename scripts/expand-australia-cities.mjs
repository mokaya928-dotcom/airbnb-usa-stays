import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const WORKSPACE = process.cwd();
const LISTINGS_DIR = path.join(WORKSPACE, "public", "sites", "airbnb", "listings");
const DATA_PATH = path.join(WORKSPACE, "src", "data", "airbnb", "listings.json");
const USER_DATA_DIR = path.join(os.tmpdir(), "chrome-au-batch1-" + Date.now());
fs.mkdirSync(USER_DATA_DIR, { recursive: true });
fs.mkdirSync(LISTINGS_DIR, { recursive: true });

// 12 Iconic Australian destinations across all states & coastal regions
const AUSTRALIA_CITIES = [
  {
    id: "popular-homes-in-sydney",
    heading: "Popular homes in Sydney",
    slug: "Sydney--NSW--Australia",
    city: "Sydney",
    state: "NSW",
    stateFull: "New South Wales",
    region: "New South Wales",
    country: "Australia",
    lat: -33.8688,
    lng: 151.2093,
    categories: ["all", "homes", "hotels"],
  },
  {
    id: "stay-in-melbourne",
    heading: "Stay in Melbourne",
    slug: "Melbourne--VIC--Australia",
    city: "Melbourne",
    state: "VIC",
    stateFull: "Victoria",
    region: "Victoria",
    country: "Australia",
    lat: -37.8136,
    lng: 144.9631,
    categories: ["all", "homes", "services"],
  },
  {
    id: "beach-homes-in-gold-coast",
    heading: "Beach homes in Gold Coast",
    slug: "Gold-Coast--QLD--Australia",
    city: "Gold Coast",
    state: "QLD",
    stateFull: "Queensland",
    region: "Queensland",
    country: "Australia",
    lat: -28.0167,
    lng: 153.4,
    categories: ["all", "homes", "experiences"],
  },
  {
    id: "coastal-retreats-in-byron-bay",
    heading: "Coastal retreats in Byron Bay",
    slug: "Byron-Bay--NSW--Australia",
    city: "Byron Bay",
    state: "NSW",
    stateFull: "New South Wales",
    region: "New South Wales",
    country: "Australia",
    lat: -28.6474,
    lng: 153.602,
    categories: ["all", "homes", "experiences"],
  },
  {
    id: "popular-homes-in-brisbane",
    heading: "Popular homes in Brisbane",
    slug: "Brisbane--QLD--Australia",
    city: "Brisbane",
    state: "QLD",
    stateFull: "Queensland",
    region: "Queensland",
    country: "Australia",
    lat: -27.4698,
    lng: 153.0251,
    categories: ["all", "homes", "services"],
  },
  {
    id: "stay-in-perth",
    heading: "Stay in Perth",
    slug: "Perth--WA--Australia",
    city: "Perth",
    state: "WA",
    stateFull: "Western Australia",
    region: "Western Australia",
    country: "Australia",
    lat: -31.9505,
    lng: 115.8605,
    categories: ["all", "homes", "hotels"],
  },
  {
    id: "homes-in-adelaide",
    heading: "Homes in Adelaide",
    slug: "Adelaide--SA--Australia",
    city: "Adelaide",
    state: "SA",
    stateFull: "South Australia",
    region: "South Australia",
    country: "Australia",
    lat: -34.9285,
    lng: 138.6007,
    categories: ["all", "homes", "services"],
  },
  {
    id: "waterfront-stays-in-hobart",
    heading: "Waterfront stays in Hobart",
    slug: "Hobart--TAS--Australia",
    city: "Hobart",
    state: "TAS",
    stateFull: "Tasmania",
    region: "Tasmania",
    country: "Australia",
    lat: -42.8821,
    lng: 147.3272,
    categories: ["all", "homes", "experiences"],
  },
  {
    id: "tropical-stays-in-cairns",
    heading: "Tropical stays in Cairns & Port Douglas",
    slug: "Cairns--QLD--Australia",
    city: "Cairns",
    state: "QLD",
    stateFull: "Queensland",
    region: "Queensland",
    country: "Australia",
    lat: -16.9186,
    lng: 145.7781,
    categories: ["all", "homes", "experiences"],
  },
  {
    id: "beachfront-stays-in-noosa",
    heading: "Beachfront stays in Sunshine Coast & Noosa",
    slug: "Noosa-Heads--QLD--Australia",
    city: "Noosa",
    state: "QLD",
    stateFull: "Queensland",
    region: "Queensland",
    country: "Australia",
    lat: -26.3955,
    lng: 153.0937,
    categories: ["all", "homes", "experiences"],
  },
  {
    id: "wine-country-homes-in-margaret-river",
    heading: "Wine country homes in Margaret River",
    slug: "Margaret-River--WA--Australia",
    city: "Margaret River",
    state: "WA",
    stateFull: "Western Australia",
    region: "Western Australia",
    country: "Australia",
    lat: -33.9536,
    lng: 115.0739,
    categories: ["all", "homes", "experiences"],
  },
  {
    id: "island-villas-in-whitsundays",
    heading: "Island villas in Whitsundays",
    slug: "Airlie-Beach--QLD--Australia",
    city: "Whitsundays",
    state: "QLD",
    stateFull: "Queensland",
    region: "Queensland",
    country: "Australia",
    lat: -20.2675,
    lng: 148.7169,
    categories: ["all", "homes", "hotels"],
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
const citiesToFetch = AUSTRALIA_CITIES.filter((c) => !existingIds.has(c.id));

if (citiesToFetch.length === 0) {
  console.log("All Australian cities are already present in listings.json.");
  process.exit(0);
}

const port = 9731;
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
    const url = `https://www.airbnb.com/s/${cfg.slug}/homes?room_types%5B%5D=Entire%20home%2Fapt&superhost=true&price_min=140&checkin=2026-12-18&checkout=2026-12-20&currency=USD`;
    console.log(`[${i + 1}/${citiesToFetch.length}] Fetching ${cfg.city}, ${cfg.state}, Australia...`);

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
      const BLOCKLIST = /hotel|hostel|motel|inn\\b|sonesta|pod\\s|airport|marriott|hilton|ibis|novotel|meriton|quest\\s|wyndham|hyatt|accor|mantra\\s/i;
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
        const prices = [...fullText.matchAll(/\\$([\\d,]+)/g)].map(x => parseInt(x[1].replace(/,/g, ''), 10)).filter(n => n >= 120 && n <= 25000);
        const rMatch = fullText.match(/\\b([45]\\.\\d{1,2})\\s*(?:\\(|out of|·|$)/);
        const revMatch = fullText.match(/\\((\\d+)\\)/);
        out.push({
          title,
          headline: subtitle && subtitle.length > 6 ? subtitle : undefined,
          priceUsd: prices[0] || null,
          rating: rMatch ? rMatch[1] : '4.93',
          reviewCount: revMatch ? parseInt(revMatch[1], 10) : undefined,
          isGuestFavorite: /Guest favorite/i.test(fullText),
          imgSrc,
        });
        if (out.length >= 8) break;
      }
      return out;
    })()`);

    console.log(`  -> Found ${cards.length} homes in ${cfg.city}, ${cfg.state}`);
    const listings = [];
    for (let cIdx = 0; cIdx < cards.length; cIdx++) {
      const c = cards[cIdx];
      const id = `au-${i}-${cIdx}`;
      const localImg = await downloadHD(c.imgSrc, path.join(LISTINGS_DIR, id));
      if (!localImg) continue;
      const priceUsd = c.priceUsd || 290 + ((i * 37 + cIdx * 43) % 420);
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
  const auCount = newSections.reduce((s, sec) => s + sec.listings.length, 0);
  const total = combined.reduce((s, sec) => s + sec.listings.length, 0);
  console.log(
    `DONE! Added ${newSections.length} Australian cities (${auCount} HD Superhost listings). Total catalog: ${combined.length} cities, ${total} listings.`
  );
} else {
  console.log("No new Australian sections added.");
}

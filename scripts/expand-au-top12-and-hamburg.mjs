import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const WORKSPACE = process.cwd();
const LISTINGS_DIR = path.join(WORKSPACE, "public", "sites", "airbnb", "listings");
const DATA_PATH = path.join(WORKSPACE, "src", "data", "airbnb", "listings.json");
const USER_DATA_DIR = path.join(os.tmpdir(), "chrome-au-extra-" + Date.now());
fs.mkdirSync(USER_DATA_DIR, { recursive: true });
fs.mkdirSync(LISTINGS_DIR, { recursive: true });

// Remaining AirDNA Top-12 Australian Markets + Hamburg retry
const EXTRA_CITIES = [
  {
    idPrefix: "au-12",
    id: "coastal-stays-in-shoalhaven",
    heading: "Coastal stays in Shoalhaven & Jervis Bay",
    slug: "Jervis-Bay--NSW--Australia",
    city: "Shoalhaven",
    state: "NSW",
    stateFull: "New South Wales",
    region: "New South Wales",
    country: "Australia",
    lat: -35.0394,
    lng: 150.6728,
    categories: ["all", "homes", "experiences"],
  },
  {
    idPrefix: "au-13",
    id: "beach-homes-in-wyong-central-coast",
    heading: "Beach homes in Wyong & Central Coast",
    slug: "Central-Coast--NSW--Australia",
    city: "Wyong",
    state: "NSW",
    stateFull: "New South Wales",
    region: "New South Wales",
    country: "Australia",
    lat: -33.2833,
    lng: 151.425,
    categories: ["all", "homes", "services"],
  },
  {
    idPrefix: "au-14",
    id: "stay-in-canberra",
    heading: "Stay in Canberra (ACT)",
    slug: "Canberra--ACT--Australia",
    city: "Canberra",
    state: "ACT",
    stateFull: "Australian Capital Territory",
    region: "Australian Capital Territory",
    country: "Australia",
    lat: -35.2809,
    lng: 149.13,
    categories: ["all", "homes", "hotels"],
  },
  {
    idPrefix: "au-15",
    id: "beachfront-homes-in-busselton",
    heading: "Beachfront homes in Busselton",
    slug: "Busselton--WA--Australia",
    city: "Busselton",
    state: "WA",
    stateFull: "Western Australia",
    region: "Western Australia",
    country: "Australia",
    lat: -33.6555,
    lng: 115.35,
    categories: ["all", "homes", "experiences"],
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
const citiesToFetch = EXTRA_CITIES.filter((c) => !existingIds.has(c.id));

if (citiesToFetch.length === 0) {
  console.log("All extra AU & Hamburg cities are already present in listings.json.");
  process.exit(0);
}

const port = 9743;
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
    const url = `https://www.airbnb.com/s/${cfg.slug}/homes?room_types%5B%5D=Entire%20home%2Fapt&checkin=2026-12-18&checkout=2026-12-20&currency=USD`;
    console.log(`[${i + 1}/${citiesToFetch.length}] Fetching ${cfg.city}, ${cfg.country}...`);

    const loadPromise = new Promise((resolve) => {
      cdp.on("Page.loadEventFired", resolve);
      setTimeout(resolve, 15000);
    });
    await cdp.send("Page.navigate", { url });
    await loadPromise;
    await sleep(3600);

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
        const prices = [...fullText.matchAll(/\\$([\\d,]+)/g)].map(x => parseInt(x[1].replace(/,/g, ''), 10)).filter(n => n >= 90 && n <= 25000);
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
      const priceUsd = c.priceUsd || 260 + ((i * 37 + cIdx * 43) % 350);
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
    `DONE! Added ${newSections.length} extra cities (${added} HD listings). Total catalog: ${combined.length} cities, ${total} listings.`
  );
} else {
  console.log("No new extra sections added.");
}

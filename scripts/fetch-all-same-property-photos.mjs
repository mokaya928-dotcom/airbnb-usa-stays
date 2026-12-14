import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const WORKSPACE = process.cwd();
const LISTINGS_DIR = path.join(WORKSPACE, "public", "sites", "airbnb", "listings");
const DATA_PATH = path.join(WORKSPACE, "src", "data", "airbnb", "listings.json");

const args = process.argv.slice(2);
const getArg = (flag, def = null) => {
  const idx = args.indexOf(flag);
  return idx !== -1 && args[idx + 1] ? args[idx + 1] : def;
};

const startIdx = Number(getArg("--start", "0"));
const endIdx = Number(getArg("--end", "9999"));
const port = Number(getArg("--port", "9761"));
const outPath = getArg("--out", null);
const onlySectionId = getArg("--only", null);

const USER_DATA_DIR = path.join(os.tmpdir(), `chrome-same-prop-${port}-${Date.now()}`);
fs.mkdirSync(USER_DATA_DIR, { recursive: true });
fs.mkdirSync(LISTINGS_DIR, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function spreadCoords(baseLat, baseLng, idx) {
  const angle = (idx * 137.5 * Math.PI) / 180;
  const radius = 0.012 + (idx % 4) * 0.011;
  return {
    lat: Number((baseLat + Math.sin(angle) * radius).toFixed(5)),
    lng: Number((baseLng + Math.cos(angle) * radius * 1.2).toFixed(5)),
  };
}

const SECTION_SLUGS = {
  "popular-homes-in-los-angeles": "Los-Angeles--CA",
  "stay-in-new-york": "New-York--NY",
  "homes-in-miami-beach": "Miami-Beach--FL",
  "cabins-in-lake-tahoe": "Lake-Tahoe--CA",
  "available-in-austin": "Austin--TX",
  "popular-homes-in-nashville": "Nashville--TN",
  "stay-in-scottsdale": "Scottsdale--AZ",
  "weekend-getaways-in-aspen": "Aspen--CO",
  "popular-homes-in-san-francisco": "San-Francisco--CA",
  "stay-in-seattle": "Seattle--WA",
  "popular-homes-in-chicago": "Chicago--IL",
  "stay-in-boston": "Boston--MA",
  "beach-homes-in-san-diego": "San-Diego--CA",
  "island-stays-in-honolulu": "Honolulu--HI",
  "historic-homes-in-new-orleans": "New-Orleans--LA",
  "charming-stays-in-savannah": "Savannah--GA",
  "popular-homes-in-las-vegas": "Las-Vegas--NV",
  "stay-in-denver": "Denver--CO",
  "vacation-homes-in-orlando": "Orlando--FL",
  "popular-homes-in-atlanta": "Atlanta--GA",
  "stay-in-dallas": "Dallas--TX",
  "homes-in-houston": "Houston--TX",
  "stay-in-washington-dc": "Washington--DC",
  "historic-homes-in-charleston": "Charleston--SC",
  "charming-homes-in-portland": "Portland--OR",
  "red-rock-retreats-in-sedona": "Sedona--AZ",
  "island-homes-in-key-west": "Key-West--FL",
  "mountain-cabins-in-park-city": "Park-City--UT",
  "popular-homes-in-sydney": "Sydney--NSW--Australia",
  "stay-in-melbourne": "Melbourne--VIC--Australia",
  "beach-homes-in-gold-coast": "Gold-Coast--QLD--Australia",
  "coastal-retreats-in-byron-bay": "Byron-Bay--NSW--Australia",
  "popular-homes-in-brisbane": "Brisbane--QLD--Australia",
  "stay-in-perth": "Perth--WA--Australia",
  "homes-in-adelaide": "Adelaide--SA--Australia",
  "waterfront-stays-in-hobart": "Hobart--TAS--Australia",
  "tropical-stays-in-cairns": "Cairns--QLD--Australia",
  "beachfront-stays-in-noosa": "Noosa-Heads--QLD--Australia",
  "wine-country-homes-in-margaret-river": "Margaret-River--WA--Australia",
  "island-villas-in-whitsundays": "Airlie-Beach--QLD--Australia",
  "coastal-stays-in-shoalhaven": "Jervis-Bay--NSW--Australia",
  "beach-homes-in-wyong-central-coast": "Central-Coast--NSW--Australia",
  "stay-in-canberra": "Canberra--ACT--Australia",
  "beachfront-homes-in-busselton": "Busselton--WA--Australia",
  "popular-homes-in-london": "London--England--United-Kingdom",
  "stay-in-edinburgh": "Edinburgh--Scotland--United-Kingdom",
  "popular-homes-in-manchester": "Manchester--England--United-Kingdom",
  "cottages-in-cotswolds": "Cotswolds--England--United-Kingdom",
  "historic-homes-in-bath": "Bath--England--United-Kingdom",
  "coastal-homes-in-cornwall": "Cornwall--England--United-Kingdom",
  "lake-retreats-in-lake-district": "Windermere--England--United-Kingdom",
  "seaside-stays-in-brighton": "Brighton--England--United-Kingdom",
  "stay-in-oxford": "Oxford--England--United-Kingdom",
  "homes-in-liverpool": "Liverpool--England--United-Kingdom",
  "charming-homes-in-york": "York--England--United-Kingdom",
  "popular-homes-in-bristol": "Bristol--England--United-Kingdom",
  "popular-homes-in-berlin": "Berlin--Germany",
  "stay-in-munich": "Munich--Bavaria--Germany",
  "waterfront-homes-in-hamburg": "Hamburg--Germany",
  "stay-in-frankfurt": "Frankfurt--Hesse--Germany",
  "homes-in-cologne": "Cologne--North-Rhine-Westphalia--Germany",
  "historic-homes-in-dresden": "Dresden--Saxony--Germany",
  "romantic-stays-in-heidelberg": "Heidelberg--Baden-Wurttemberg--Germany",
  "chalets-in-black-forest": "Freiburg-im-Breisgau--Germany",
  "stay-in-stuttgart": "Stuttgart--Baden-Wurttemberg--Germany",
  "popular-homes-in-dusseldorf": "Dusseldorf--Germany",
  "charming-stays-in-leipzig": "Leipzig--Saxony--Germany",
  "alpine-retreats-in-bavaria": "Garmisch-Partenkirchen--Bavaria--Germany",
};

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

const allSections = JSON.parse(fs.readFileSync(DATA_PATH, "utf8"));
const slice = onlySectionId
  ? allSections.filter((s) => s.id === onlySectionId)
  : allSections.slice(startIdx, endIdx);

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
  console.error("Failed to connect to headless Chrome on port", port);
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

const EXTRACT_CARDS_JS = `(async () => {
  const BLOCKLIST = /hotel|hostel|motel|inn\\b|sonesta|pod\\s|airport|marriott|hilton|ibis|novotel|premier inn|travelodge|wyndham|hyatt|accor|motel one|meininger|meriton|quest\\s/i;
  const roomPicturesMap = new Map();
  const roomCoordsMap = new Map();
  const scripts = [...document.querySelectorAll('script[id^="data-deferred-state"]')];

  function walk(node) {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) {
      for (const item of node) walk(item);
      return;
    }
    const pics = node.contextualPictures;
    if (Array.isArray(pics) && pics.length >= 3) {
      let roomId = null;
      if (node.listing?.id) roomId = String(node.listing.id);
      else if (node.demandStayListing?.id) {
        try {
          const decoded = atob(node.demandStayListing.id);
          const m = decoded.match(/(\\d+)$/);
          if (m) roomId = m[1];
        } catch {}
      } else if (node.id && /^\\d+$/.test(String(node.id))) {
        roomId = String(node.id);
      }
      const urls = pics
        .map((p) => p?.picture || p?.baseUrl || '')
        .filter((u) => /muscache\\.com\\/im\\/pictures\\//.test(u) && !/user|Avatar|AirbnbPlatformAssets/i.test(u))
        .map((u) => u.split('?')[0]);
      const uniqueUrls = [...new Set(urls)];
      if (roomId && uniqueUrls.length >= 3) {
        if (!roomPicturesMap.has(roomId) || roomPicturesMap.get(roomId).length < uniqueUrls.length) {
          roomPicturesMap.set(roomId, uniqueUrls);
        }
      }
      const lat = node.demandStayListing?.location?.coordinate?.latitude ?? node.listing?.coordinate?.latitude;
      const lng = node.demandStayListing?.location?.coordinate?.longitude ?? node.listing?.coordinate?.longitude;
      if (roomId && typeof lat === 'number' && typeof lng === 'number') {
        roomCoordsMap.set(roomId, { lat, lng });
      }
    }
    for (const k of Object.keys(node)) {
      walk(node[k]);
    }
  }
  for (const s of scripts) {
    try {
      walk(JSON.parse(s.textContent || '{}'));
    } catch {}
  }

  const els = [...document.querySelectorAll('[itemprop="itemListElement"], [data-testid="card-container"]')];
  const out = [];
  const seen = new Set();

  for (const el of els) {
    const link = el.querySelector('a[href*="/rooms/"]');
    const href = link?.getAttribute('href') || '';
    const m = href.match(/\\/rooms\\/(\\d+)/);
    const roomId = m ? m[1] : null;
    if (!roomId || seen.has(roomId)) continue;

    const title = el.querySelector('[data-testid="listing-card-title"]')?.innerText?.trim() || '';
    const subtitle = el.querySelector('[data-testid="listing-card-subtitle"] span, [data-testid="listing-card-subtitle"]')?.innerText?.trim() || '';
    if (!title || BLOCKLIST.test(title) || BLOCKLIST.test(subtitle)) continue;

    let photoUrls = roomPicturesMap.get(roomId) ? [...roomPicturesMap.get(roomId)] : [];

    if (photoUrls.length < 5) {
      const domSet = new Set(photoUrls);
      const collectDom = () => {
        for (const img of el.querySelectorAll('img')) {
          const u = (img.getAttribute('data-original-uri') || img.currentSrc || img.src || '').split('?')[0];
          if (/muscache\\.com\\/im\\/pictures\\//.test(u) && !/user|Avatar|AirbnbPlatformAssets/i.test(u)) {
            domSet.add(u);
          }
        }
      };
      collectDom();
      const nextBtn = el.querySelector('button[aria-label*="Next"]');
      for (let step = 0; step < 5 && domSet.size < 5 && nextBtn; step++) {
        nextBtn.click();
        await new Promise((r) => setTimeout(r, 200));
        collectDom();
      }
      photoUrls = [...domSet];
    }

    if (photoUrls.length < 5) continue;

    seen.add(roomId);
    const fullText = (el.innerText || '').replace(/\\s+/g, ' ').trim();
    const prices = [...fullText.matchAll(/\\$([\\d,]+)/g)]
      .map((x) => parseInt(x[1].replace(/,/g, ''), 10))
      .filter((n) => n >= 90 && n <= 25000);
    const rMatch = fullText.match(/\\b([45]\\.\\d{1,2})\\s*(?:\\(|out of|·|$)/);
    const revMatch = fullText.match(/\\((\\d+)\\)/);
    const coords = roomCoordsMap.get(roomId) || null;

    out.push({
      roomId,
      title,
      headline: subtitle && subtitle.length > 6 ? subtitle : undefined,
      priceUsd: prices[0] || null,
      rating: rMatch ? rMatch[1] : '4.93',
      reviewCount: revMatch ? parseInt(revMatch[1], 10) : undefined,
      isGuestFavorite: /Guest favorite/i.test(fullText),
      photoUrls: photoUrls.slice(0, 5),
      coords,
    });
    if (out.length >= 8) break;
  }
  return out;
})()`;

const results = {};
try {
  await cdp.send("Page.enable");
  await cdp.send("Runtime.enable");
  await cdp.send("Emulation.setDeviceMetricsOverride", {
    width: 1440,
    height: 900,
    deviceScaleFactor: 2,
    mobile: false,
  });

  for (let i = 0; i < slice.length; i++) {
    const sec = slice[i];
    const slug =
      SECTION_SLUGS[sec.id] ||
      `${(sec.city || "").replace(/\s+/g, "-")}--${sec.state || sec.country || ""}`;

    // Try Superhost-filtered curated homes first; fallback to general entire-home if fewer than 6
    let cards = [];
    const candidateUrls = [
      `https://www.airbnb.com/s/${slug}/homes?room_types%5B%5D=Entire%20home%2Fapt&superhost=true&price_min=150&checkin=2026-12-18&checkout=2026-12-20&currency=USD`,
      `https://www.airbnb.com/s/${slug}/homes?room_types%5B%5D=Entire%20home%2Fapt&checkin=2026-12-18&checkout=2026-12-20&currency=USD`,
    ];

    for (let uIdx = 0; uIdx < candidateUrls.length; uIdx++) {
      const url = candidateUrls[uIdx];
      const loadPromise = new Promise((resolve) => {
        cdp.on("Page.loadEventFired", resolve);
        setTimeout(resolve, 15000);
      });
      await cdp.send("Page.navigate", { url });
      await loadPromise;
      await sleep(3000);

      const blocked = await evalJS(`(() => {
        const txt = (document.body?.innerText || '').toLowerCase();
        return txt.includes('verify you are human') || txt.includes('captcha') || txt.includes('access denied');
      })()`);
      if (blocked) {
        console.error(`[port ${port}] Blocked on ${sec.city}. Stopping cleanly.`);
        break;
      }

      for (let y = 400; y <= 1400; y += 500) {
        await evalJS(`window.scrollTo(0, ${y})`);
        await sleep(220);
      }

      cards = await evalJS(EXTRACT_CARDS_JS);
      if (cards.length >= 6) break;
      console.log(`[port ${port}] ${sec.city} had ${cards.length} Superhost cards, retrying without min-price/superhost filter...`);
    }

    if (cards.length === 0) {
      console.warn(`[port ${port}] !! No 5-photo cards extracted for ${sec.city}`);
      continue;
    }

    const idPrefixMatch = sec.listings[0]?.id?.match(/^(.+)-\d+$/);
    const idPrefix = idPrefixMatch ? idPrefixMatch[1] : sec.id;

    const newListings = [];
    for (let cIdx = 0; cIdx < cards.length; cIdx++) {
      const c = cards[cIdx];
      const existingItem = sec.listings[cIdx];
      const id = existingItem?.id || `${idPrefix}-${cIdx}`;

      const downloaded = await Promise.all(
        c.photoUrls.map((u, pIdx) =>
          downloadHD(u, path.join(LISTINGS_DIR, `${id}-p${pIdx}`))
        )
      );
      const validPhotos = downloaded.filter(Boolean);
      if (validPhotos.length < 4) continue;

      const priceUsd = c.priceUsd || existingItem?.priceUsd || 320;
      const coords = c.coords
        ? {
            lat: Number(c.coords.lat.toFixed(5)),
            lng: Number(c.coords.lng.toFixed(5)),
          }
        : spreadCoords(sec.lat, sec.lng, cIdx);

      newListings.push({
        id,
        title: c.title,
        headline: c.headline,
        priceUsd,
        priceKes: Math.round(priceUsd * 129),
        nights: "for 2 nights",
        rating: c.rating,
        reviewCount: c.reviewCount,
        isGuestFavorite: c.isGuestFavorite || parseFloat(c.rating) >= 4.88,
        image: validPhotos[0],
        photos: validPhotos,
        href: `/rooms/${id}`,
        city: sec.city,
        state: sec.state,
        stateFull: sec.stateFull,
        region: sec.region,
        ...(sec.country ? { country: sec.country } : {}),
        lat: coords.lat,
        lng: coords.lng,
      });
    }

    if (newListings.length > 0) {
      results[sec.id] = newListings;
      console.log(
        `[port ${port}] [${i + 1}/${slice.length}] ${sec.city}: ${newListings.length} homes × 5 same-property HD photos`
      );
      if (outPath) {
        fs.mkdirSync(path.dirname(outPath), { recursive: true });
        fs.writeFileSync(outPath, JSON.stringify(results, null, 2));
      }
    }
  }
} finally {
  cdp.close();
  proc.kill();
  try {
    fs.rmSync(USER_DATA_DIR, { recursive: true, force: true });
  } catch {}
}

if (!outPath) {
  for (const sec of allSections) {
    if (results[sec.id]) sec.listings = results[sec.id];
  }
  fs.writeFileSync(DATA_PATH, JSON.stringify(allSections, null, 2));
}

console.log(`[port ${port}] DONE! Updated ${Object.keys(results).length}/${slice.length} cities.`);

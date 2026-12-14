import rawUsSections from "@/data/airbnb/countries/us.json";
import rawAuSections from "@/data/airbnb/countries/au.json";
import rawUkSections from "@/data/airbnb/countries/uk.json";
import rawDeSections from "@/data/airbnb/countries/de.json";
import { VERTICAL_SECTIONS } from "@/data/airbnb/verticals";
import type { CountryFilter } from "@/lib/airbnb/geo";
import type {
  ListingItem,
  ListingSection,
  LocationSuggestion,
  NavCategoryId,
  RoomDetail,
} from "@/types/airbnb";

const VALID_CATEGORIES = new Set<NavCategoryId>([
  "all",
  "homes",
  "hotels",
  "experiences",
  "services",
]);

export function isNavCategoryId(value: string): value is NavCategoryId {
  return VALID_CATEGORIES.has(value as NavCategoryId);
}

// Prioritize top travel states first within each country while keeping ALL 83 states/regions
const PRIORITY_ORDER: Record<string, number> = {
  "stays-in-us-ca": 1,
  "stays-in-us-ny": 2,
  "stays-in-us-fl": 3,
  "stays-in-us-tx": 4,
  "stays-in-us-co": 5,
  "stays-in-us-hi": 6,
  "stays-in-us-tn": 7,
  "stays-in-us-az": 8,
  "stays-in-us-wa": 9,
  "stays-in-us-il": 10,
  "stays-in-us-nv": 11,
  "stays-in-us-ga": 12,
  "stays-in-us-ma": 13,
  "stays-in-us-nc": 14,
  "stays-in-us-or": 15,
  "stays-in-us-ut": 16,
  "stays-in-us-sc": 17,
  "stays-in-us-la": 18,
  "stays-in-us-dc": 19,
  "stays-in-au-nsw": 101,
  "stays-in-au-vic": 102,
  "stays-in-au-qld": 103,
  "stays-in-au-wa": 104,
  "stays-in-au-sa": 105,
  "stays-in-au-tas": 106,
  "stays-in-au-act": 107,
  "stays-in-au-nt": 108,
  "stays-in-uk-lon": 201,
  "stays-in-uk-sct": 202,
  "stays-in-uk-sw": 203,
  "stays-in-uk-nw": 204,
  "stays-in-uk-se": 205,
  "stays-in-uk-yrk": 206,
  "stays-in-uk-wls": 207,
  "stays-in-uk-nir": 208,
  "stays-in-de-be": 301,
  "stays-in-de-by": 302,
  "stays-in-de-hh": 303,
  "stays-in-de-he": 304,
  "stays-in-de-nw": 305,
  "stays-in-de-bw": 306,
  "stays-in-de-sn": 307,
};

const HOUSE_TYPE_RE =
  /\b(home|villa|house|cabin|chalet|cottage|townhouse|bungalow|treehouse|estate|farm stay|barn|ranch|castle|mansion)\b/i;

function computeHighRateRankScore(item: ListingItem): number {
  const price = item.priceUsd ?? Math.round(item.priceKes / 129);
  const rating = Number.parseFloat(item.rating || "4.85") || 4.85;
  const isHouse = HOUSE_TYPE_RE.test(item.title);
  const houseMultiplier = isHouse ? 1.18 : 1.0;
  const ratingMultiplier =
    rating >= 4.9 ? 1.1 : rating >= 4.8 ? 1.04 : rating >= 4.7 ? 0.95 : 0.65;
  const favBonus = item.isGuestFavorite ? 1.04 : 1.0;
  return price * houseMultiplier * ratingMultiplier * favBonus;
}

function normalizeRawSections(raw: unknown[]): ListingSection[] {
  return (raw as ListingSection[]).map((section) => ({
    ...section,
    categories: section.categories.filter(isNavCategoryId),
    listings: [...section.listings].sort(
      (a, b) => computeHighRateRankScore(b) - computeHighRateRankScore(a)
    ),
  }));
}

const HOME_SECTIONS: ListingSection[] = [
  ...normalizeRawSections(rawUsSections),
  ...normalizeRawSections(rawAuSections),
  ...normalizeRawSections(rawUkSections),
  ...normalizeRawSections(rawDeSections),
].sort((a, b) => {
  const pa = PRIORITY_ORDER[a.id] ?? 999;
  const pb = PRIORITY_ORDER[b.id] ?? 999;
  if (pa !== pb) return pa - pb;
  return a.heading.localeCompare(b.heading);
});

const ALL_SECTIONS: ListingSection[] = [...HOME_SECTIONS, ...VERTICAL_SECTIONS];
const LISTING_SECTIONS: ListingSection[] = HOME_SECTIONS;

// O(1) lookup index across all ~9,500+ listings
const ROOM_INDEX = new Map<
  string,
  { item: ListingItem; section: ListingSection }
>();
for (const section of ALL_SECTIONS) {
  for (const item of section.listings) {
    ROOM_INDEX.set(item.id, { item, section });
  }
}

export interface MapBounds {
  north: number;
  south: number;
  east: number;
  west: number;
}

export interface ListingFilterOptions {
  category?: NavCategoryId;
  country?: CountryFilter;
  query?: string;
  bounds?: MapBounds;
  geoFocus?: { label: string; lat: number; lng: number };
  minPrice?: number;
  maxPrice?: number;
  bedrooms?: number;
  beds?: number;
  baths?: number;
  guestFavoriteOnly?: boolean;
  propertyType?: string;
  amenities?: string[];
  perSectionLimit?: number;
}

export function resolveCountry(item: {
  country?: string;
  lat?: number;
  lng?: number;
}): Exclude<CountryFilter, "all"> {
  const raw = item.country?.trim().toLowerCase();
  if (raw === "australia" || raw === "au") return "Australia";
  if (raw === "uk" || raw === "united kingdom" || raw === "gb") return "UK";
  if (raw === "germany" || raw === "de") return "Germany";
  if (raw === "usa" || raw === "united states" || raw === "us") return "USA";

  if (typeof item.lng === "number") {
    if (item.lng > 100) return "Australia";
    if (
      typeof item.lat === "number" &&
      item.lat >= 49 &&
      item.lng >= -11 &&
      item.lng <= 2.5
    ) {
      return "UK";
    }
    if (
      typeof item.lat === "number" &&
      item.lat >= 46.5 &&
      item.lng >= 5 &&
      item.lng <= 16
    ) {
      return "Germany";
    }
  }
  return "USA";
}

function countrySearchTokens(c: Exclude<CountryFilter, "all">): string {
  switch (c) {
    case "Australia":
      return "australia au oz";
    case "UK":
      return "united kingdom uk gb britain england scotland wales northern ireland";
    case "Germany":
      return "germany deutschland de";
    default:
      return "united states usa us america";
  }
}

function countryFullName(c: Exclude<CountryFilter, "all">): string {
  switch (c) {
    case "Australia":
      return "Australia";
    case "UK":
      return "United Kingdom";
    case "Germany":
      return "Germany";
    default:
      return "United States";
  }
}

function buildGeoFocusedSection(
  label: string,
  lat: number,
  lng: number
): ListingSection {
  // Find the geographically nearest real homes from our 9,500+ server-fetched homes
  const allHomes = LISTING_SECTIONS.flatMap((s) => s.listings);
  const nearest = allHomes
    .filter((l) => typeof l.lat === "number" && typeof l.lng === "number")
    .map((l) => ({
      l,
      dist: Math.hypot((l.lat as number) - lat, (l.lng as number) - lng),
    }))
    .sort((a, b) => a.dist - b.dist)
    .slice(0, 24)
    .map((x) => x.l);

  const detectedCountry: Exclude<CountryFilter, "all"> =
    lng > 100 || /australia/i.test(label)
      ? "Australia"
      : /united kingdom|\buk\b|england|scotland|wales/i.test(label) ||
          (lat >= 49 && lng >= -11 && lng <= 2.5)
        ? "UK"
        : /germany|deutschland/i.test(label) ||
            (lat >= 46.5 && lng >= 5 && lng <= 16)
          ? "Germany"
          : "USA";

  const cityName = label.split(",")[0]?.trim() || label;
  return {
    id: `nearby-${cityName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
    heading: `Stays near ${label}`,
    href: `/`,
    categories: ["all", "homes"],
    city: cityName,
    country: detectedCountry,
    lat,
    lng,
    totalCount: nearest.length,
    listings: nearest,
  };
}

function matchesBounds(item: ListingItem, bounds: MapBounds): boolean {
  if (typeof item.lat !== "number" || typeof item.lng !== "number") return true;
  return (
    item.lat <= bounds.north &&
    item.lat >= bounds.south &&
    item.lng <= bounds.east &&
    item.lng >= bounds.west
  );
}

/**
 * Queries the full 4-country state catalog (~9,500+ homes across 83 states/regions in USA, Australia, UK, Germany)
 * by category, country, text (city/state/region/country/title/headline), map bounds, or geocoded location.
 */
export function getListingSections(
  options: ListingFilterOptions = {}
): ListingSection[] {
  const category = options.category ?? "all";
  const countryFilter = options.country ?? "all";
  const query = options.query?.trim().toLowerCase() ?? "";
  const bounds = options.bounds;
  const geoFocus = options.geoFocus;
  const perSectionLimit = options.perSectionLimit;

  const byCategory: ListingSection[] =
    category === "all" || category === "homes"
      ? HOME_SECTIONS
      : VERTICAL_SECTIONS.filter((sec) => sec.categories.includes(category));

  const matched = byCategory
    .map((sec): ListingSection | null => {
      if (countryFilter !== "all" && resolveCountry(sec) !== countryFilter) {
        return null;
      }

      let listings = sec.listings;

      if (query) {
        const secCountry = countrySearchTokens(resolveCountry(sec));
        const secMeta = [
          sec.heading,
          sec.city ?? "",
          sec.state ?? "",
          sec.stateFull ?? "",
          sec.region ?? "",
          sec.country ?? "",
          secCountry,
        ]
          .join(" ")
          .toLowerCase();

        if (!secMeta.includes(query)) {
          listings = listings.filter((listing) => {
            const hay = [
              listing.title,
              listing.headline ?? "",
              listing.city ?? "",
              listing.state ?? "",
              listing.stateFull ?? "",
              listing.region ?? "",
            ]
              .join(" ")
              .toLowerCase();
            return hay.includes(query);
          });
        }
      }

      if (bounds) {
        listings = listings.filter((l) => matchesBounds(l, bounds));
      }

      if (typeof options.minPrice === "number" && options.minPrice > 0) {
        listings = listings.filter(
          (l) => (l.priceUsd ?? Math.round(l.priceKes / 129)) >= options.minPrice!
        );
      }
      if (typeof options.maxPrice === "number" && options.maxPrice < 10000) {
        listings = listings.filter(
          (l) => (l.priceUsd ?? Math.round(l.priceKes / 129)) <= options.maxPrice!
        );
      }
      if (options.guestFavoriteOnly) {
        listings = listings.filter((l) => l.isGuestFavorite);
      }
      if (options.propertyType) {
        const pt = options.propertyType.toLowerCase();
        listings = listings.filter((l) =>
          `${l.title} ${l.headline ?? ""}`.toLowerCase().includes(pt)
        );
      }
      if (options.bedrooms && options.bedrooms > 0) {
        listings = listings.filter((l) => {
          const bedrooms = l.bedrooms ?? 2;
          return bedrooms >= options.bedrooms!;
        });
      }
      if (options.beds && options.beds > 0) {
        listings = listings.filter((l) => {
          const beds = l.beds ?? (l.bedrooms ?? 2);
          return beds >= options.beds!;
        });
      }
      if (options.baths && options.baths > 0) {
        listings = listings.filter((l) => {
          const baths = l.baths ?? 1;
          return baths >= options.baths!;
        });
      }
      if (options.amenities && options.amenities.length > 0) {
        const wantPoolOrTub = options.amenities.filter((a) =>
          /pool|hot tub|sauna|beach|lake|ocean|fireplace/i.test(a)
        );
        if (wantPoolOrTub.length > 0) {
          listings = listings.filter((l) => {
            const text = `${l.title} ${l.headline ?? ""}`.toLowerCase();
            return wantPoolOrTub.some((a) => text.includes(a.toLowerCase()));
          });
        }
      }

      if (listings.length === 0) {
        return null;
      }

      const sortedListings = [...listings].sort(
        (a, b) => computeHighRateRankScore(b) - computeHighRateRankScore(a)
      );
      const totalCount = sortedListings.length;
      const sliced =
        perSectionLimit && sortedListings.length > perSectionLimit
          ? sortedListings.slice(0, perSectionLimit)
          : sortedListings;

      return { ...sec, totalCount, listings: sliced };
    })
    .filter((sec): sec is ListingSection => sec !== null);

  if (matched.length === 0 && geoFocus) {
    return [buildGeoFocusedSection(geoFocus.label, geoFocus.lat, geoFocus.lng)];
  }

  return matched;
}

const ICON_CYCLE = [
  "/sites/airbnb/icons/dest-nairobi.webp",
  "/sites/airbnb/icons/dest-dar.webp",
  "/sites/airbnb/icons/dest-mombasa.webp",
  "/sites/airbnb/icons/dest-nakuru.webp",
  "/sites/airbnb/icons/dest-capetown.webp",
  "/sites/airbnb/icons/dest-palmbeach.webp",
];

// Build cached location search index once (countries + all 83 states + all real cities/towns)
let cachedLocationIndex: LocationSuggestion[] | null = null;

function getLocationIndex(): LocationSuggestion[] {
  if (cachedLocationIndex) return cachedLocationIndex;

  const entries: LocationSuggestion[] = [];
  const seen = new Set<string>();

  const countByCountry = (c: Exclude<CountryFilter, "all">) => {
    const secs = LISTING_SECTIONS.filter((s) => resolveCountry(s) === c);
    return {
      states: secs.length,
      homes: secs.reduce((a, s) => a + s.listings.length, 0),
    };
  };

  const usStats = countByCountry("USA");
  const auStats = countByCountry("Australia");
  const ukStats = countByCountry("UK");
  const deStats = countByCountry("Germany");

  entries.push(
    {
      id: "country-usa",
      name: "United States",
      subtitle: `${usStats.homes.toLocaleString()} real homes across all ${usStats.states} states`,
      query: "United States",
      kind: "region",
      count: usStats.homes,
      lat: 39.8283,
      lng: -98.5795,
      icon: "/sites/airbnb/icons/dest-nearby.webp",
    },
    {
      id: "country-australia",
      name: "Australia",
      subtitle: `${auStats.homes.toLocaleString()} real homes across all ${auStats.states} states & territories`,
      query: "Australia",
      kind: "region",
      count: auStats.homes,
      lat: -25.2744,
      lng: 133.7751,
      icon: "/sites/airbnb/icons/dest-mombasa.webp",
    },
    {
      id: "country-uk",
      name: "United Kingdom",
      subtitle: `${ukStats.homes.toLocaleString()} real homes across ${ukStats.states} UK regions`,
      query: "United Kingdom",
      kind: "region",
      count: ukStats.homes,
      lat: 54.0,
      lng: -2.0,
      icon: "/sites/airbnb/icons/dest-dar.webp",
    },
    {
      id: "country-germany",
      name: "Germany",
      subtitle: `${deStats.homes.toLocaleString()} real homes across all ${deStats.states} federal states`,
      query: "Germany",
      kind: "region",
      count: deStats.homes,
      lat: 51.1657,
      lng: 10.4515,
      icon: "/sites/airbnb/icons/dest-capetown.webp",
    }
  );

  // All 83 states/regions
  LISTING_SECTIONS.forEach((sec, idx) => {
    const c = resolveCountry(sec);
    const countryLabel = countryFullName(c);
    const stateName = sec.stateFull || sec.city || sec.heading;
    entries.push({
      id: `state-${sec.id}`,
      name: `${stateName}, ${countryLabel}`,
      subtitle: `Statewide · ${sec.listings.length} verified homes`,
      query: stateName,
      kind: "state",
      count: sec.listings.length,
      lat: sec.lat ?? 39.8283,
      lng: sec.lng ?? -98.5795,
      icon: ICON_CYCLE[idx % ICON_CYCLE.length],
    });
  });

  // Aggregated cities/towns extracted from all real listings
  const cityAgg = new Map<
    string,
    {
      city: string;
      state: string;
      stateFull: string;
      country: Exclude<CountryFilter, "all">;
      count: number;
      lat: number;
      lng: number;
    }
  >();

  for (const sec of LISTING_SECTIONS) {
    const c = resolveCountry(sec);
    for (const l of sec.listings) {
      const city = (l.city || "").trim();
      if (!city || city.toLowerCase() === (sec.stateFull || "").toLowerCase()) {
        continue;
      }
      const key = `${city.toLowerCase()}|${sec.state || ""}|${c}`;
      const prev = cityAgg.get(key);
      if (prev) {
        prev.count += 1;
      } else {
        cityAgg.set(key, {
          city,
          state: sec.state || "",
          stateFull: sec.stateFull || "",
          country: c,
          count: 1,
          lat: l.lat ?? sec.lat ?? 39.8283,
          lng: l.lng ?? sec.lng ?? -98.5795,
        });
      }
    }
  }

  let cIdx = 0;
  for (const info of cityAgg.values()) {
    const countryLabel = countryFullName(info.country);
    const dedupeKey = `city:${info.city.toLowerCase()}:${info.state}:${info.country}`;
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);
    entries.push({
      id: `city-${cIdx++}-${info.city.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
      name:
        info.country === "USA"
          ? `${info.city}, ${info.stateFull || info.state}`
          : `${info.city}, ${info.stateFull}, ${countryLabel}`,
      subtitle: `${info.stateFull || countryLabel} · ${info.count} stay${info.count === 1 ? "" : "s"}`,
      query: info.city,
      kind: "city",
      count: info.count,
      lat: info.lat,
      lng: info.lng,
      icon: ICON_CYCLE[cIdx % ICON_CYCLE.length],
    });
  }

  cachedLocationIndex = entries;
  return entries;
}

/**
 * Live Location Autocomplete across all 4 countries, 83 states/regions, and thousands of real cities/towns.
 */
export function searchUsLocations(rawQuery: string): LocationSuggestion[] {
  const q = rawQuery.trim().toLowerCase();
  const entries = getLocationIndex();

  if (!q) {
    const grandTotal = LISTING_SECTIONS.reduce(
      (a, s) => a + s.listings.length,
      0
    );
    return [
      {
        id: "all-destinations",
        name: "Explore all destinations",
        subtitle: `${grandTotal.toLocaleString()} homes across USA, Australia, UK & Germany`,
        query: "",
        kind: "region",
        count: grandTotal,
        lat: 39.8283,
        lng: -98.5795,
        icon: "/sites/airbnb/icons/dest-nearby.webp",
      },
      ...entries.slice(0, 8),
    ];
  }

  return entries
    .map((item) => {
      const nameL = item.name.toLowerCase();
      const queryL = item.query.toLowerCase();
      const subL = item.subtitle.toLowerCase();
      let score = 0;
      if (queryL === q || nameL === q) score = 100;
      else if (queryL.startsWith(q) || nameL.startsWith(q)) score = 80;
      else if (nameL.includes(q)) score = 60;
      else if (subL.includes(q)) score = 40;
      if (score > 0 && item.kind === "region") score += 12;
      if (score > 0 && item.kind === "state") score += 10;
      if (score > 0 && item.kind === "city") score += 8;
      return { item, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || b.item.count - a.item.count)
    .slice(0, 8)
    .map((x) => x.item);
}

const HOSTS = [
  { name: "Rachel", color: "#222222", years: 4 },
  { name: "Marcus", color: "#0F766E", years: 5 },
  { name: "Hannah", color: "#1D4ED8", years: 3 },
  { name: "Tyler", color: "#9333EA", years: 6 },
  { name: "Elena", color: "#B45309", years: 2 },
  { name: "Jordan", color: "#BE123C", years: 4 },
  { name: "Claire", color: "#0369A1", years: 5 },
  { name: "Devon", color: "#15803D", years: 3 },
];

const ADJECTIVES = [
  "Sunlit",
  "Serene",
  "Modern",
  "Cozy",
  "Boutique",
  "Stylish",
  "Peaceful",
  "Luxury",
];

const AMENITIES_POOL = [
  "Kitchen",
  "Wifi",
  "Dedicated workspace",
  "Free parking on premises",
  "TV",
  "Washer",
  "Air conditioning",
  "Patio or balcony",
  "Hot water",
  "Hair dryer",
  "Essentials",
  "Self check-in",
];

function hashString(input: string): number {
  let h = 0;
  for (let i = 0; i < input.length; i++) {
    h = (h * 31 + input.charCodeAt(i)) >>> 0;
  }
  return h;
}

function parseLocationMeta(
  item: ListingItem,
  section: ListingSection
): {
  city: string;
  country: string;
  propertyType: string;
} {
  const title = item.title;
  const parts = title.split(" in ");
  const hasInPattern = parts.length >= 2;
  const propertyType = hasInPattern
    ? parts[0]
    : /hotel|inn|resort|hostel/i.test(title)
      ? "Boutique hotel"
      : /suite|apartment|condo/i.test(title)
        ? "Suite"
        : "Home";

  const city = (
    hasInPattern
      ? parts[1]
      : item.city || section.city || section.stateFull || "Featured"
  ).replace(/,\s*[A-Z]{2,3}$/, "");

  const detected =
    resolveCountry(item) !== "USA"
      ? resolveCountry(item)
      : resolveCountry(section);
  const countryBase = countryFullName(detected);
  const stateFull = item.stateFull || section.stateFull;

  if (stateFull) {
    const label =
      stateFull.toLowerCase() === city.toLowerCase()
        ? countryBase
        : `${stateFull}, ${countryBase}`;
    return { city, country: label, propertyType };
  }

  return { city, country: countryBase, propertyType };
}

/**
 * Returns top featured listing IDs for static warm prerendering;
 * all 9,691 room URLs render live with full room-by-room Photo Tours via ISR (`dynamicParams = true`).
 */
export function getAllListingIds(): string[] {
  const featured = [
    "stays-in-us-ca",
    "stays-in-us-ny",
    "stays-in-us-fl",
    "stays-in-us-tx",
    "stays-in-au-nsw",
    "stays-in-au-vic",
    "stays-in-au-qld",
    "stays-in-uk-lon",
    "stays-in-uk-sct",
    "stays-in-de-be",
    "stays-in-de-by",
  ];
  return ALL_SECTIONS.filter((s) => featured.includes(s.id)).flatMap((s) =>
    s.listings.slice(0, 1).map((l) => l.id)
  );
}

export function getAllSectionIds(): string[] {
  return ALL_SECTIONS.map((s) => s.id);
}

export function getSectionById(sectionId: string): ListingSection | null {
  return ALL_SECTIONS.find((s) => s.id === sectionId) ?? null;
}

export function getRelatedListings(
  roomId: string,
  sectionId: string
): ListingItem[] {
  const sec = getSectionById(sectionId);
  if (!sec) return [];
  return sec.listings.filter((l) => l.id !== roomId).slice(0, 6);
}

export function getRoomById(id: string): RoomDetail | null {
  const hit = ROOM_INDEX.get(id);
  if (!hit) return null;

  const { item, section } = hit;
  const h = hashString(item.id);
  const { city, country, propertyType } = parseLocationMeta(item, section);
  const host = HOSTS[h % HOSTS.length];
  const adj = ADJECTIVES[(h >> 2) % ADJECTIVES.length];

  const isLarge =
    /home|villa|house|cabin|treehouse|cottage|guesthouse|condo|townhouse/i.test(
      propertyType
    );
  const bedrooms = item.bedrooms ?? (isLarge ? 2 + (h % 3) : 1 + (h % 2));
  const beds = item.beds ?? bedrooms + (h % 2);
  const guests = Math.max(2, bedrooms * 2 + (beds > bedrooms ? 1 : 0));
  const baths = item.baths ?? Math.max(1, bedrooms - (h % 2));
  const reviewCount = item.reviewCount ?? 24 + (h % 140);

  // Strictly use ONLY this exact property's own verified HD photos — NEVER borrow photos from other listings!
  const photos: string[] =
    item.photos && item.photos.length > 0
      ? Array.from(new Set(item.photos))
      : [item.image];

  const fullTitle = item.headline
    ? item.headline
    : item.title.includes(" in ")
      ? `${adj} ${item.title}`
      : item.title;

  return {
    ...item,
    sectionId: section.id,
    sectionHeading: section.heading,
    fullTitle,
    locationLabel: `${propertyType} in ${city}, ${country}`,
    city,
    country,
    propertyType,
    guests,
    bedrooms,
    beds,
    baths,
    reviewCount,
    hostName: host.name,
    hostInitials: host.name.slice(0, 1).toUpperCase(),
    hostColor: host.color,
    hostYears: host.years,
    isSuperhost: item.isGuestFavorite || h % 2 === 0,
    photos,
    highlights: [
      {
        icon: "location",
        title: `Prime ${city} location`,
        subtitle: `Guests love the walkability, dining, and neighborhood vibe in ${city}.`,
      },
      {
        icon: "key",
        title: "Self check-in",
        subtitle:
          "Check yourself in effortlessly with the smart lockbox on arrival.",
      },
      {
        icon: "chat",
        title: "Responsive, helpful hosting",
        subtitle: `Guests frequently praise ${host.name} for quick replies and curated local recommendations.`,
      },
    ],
    description: [
      `Welcome to your stay in ${city}! This thoughtfully appointed ${bedrooms}-bedroom ${propertyType.toLowerCase()} combines natural light, comfort, and effortless access to local favorites.`,
      `Whether you're visiting ${city} for a weekend getaway, remote work, or exploring with friends and family, you'll enjoy high-speed Wi-Fi, curated interiors, and a restful base for your trip.`,
    ],
    amenities: AMENITIES_POOL,
    reviews: [
      {
        id: `${item.id}-r1`,
        author: "Emily",
        location: "San Francisco, California",
        date: "November 2026",
        rating: 5,
        comment: `Spotless space and even better than the photos! ${host.name} was super communicative from check-in to checkout. Would definitely stay here again.`,
      },
      {
        id: `${item.id}-r2`,
        author: "Daniel",
        location: "Chicago, Illinois",
        date: "October 2026",
        rating: 5,
        comment: `Great location in ${city} with fast Wi-Fi and everything we needed for a comfortable stay.`,
      },
      {
        id: `${item.id}-r3`,
        author: "Sophia",
        location: "Seattle, Washington",
        date: "September 2026",
        rating: 5,
        comment:
          "Loved the interior design touches and the seamless self check-in. Fantastic value and very welcoming host.",
      },
      {
        id: `${item.id}-r4`,
        author: "Michael",
        location: "Boston, Massachusetts",
        date: "August 2026",
        rating: 5,
        comment:
          "Clean, quiet, and close to great restaurants and cafes. Easily one of our favorite stays this year.",
      },
    ],
  };
}

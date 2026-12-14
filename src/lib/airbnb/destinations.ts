import { INSPIRATION_TABS } from "@/data/airbnb/catalog";
import { getListingSections } from "@/lib/airbnb/listings";
import type { InspirationLink, ListingItem } from "@/types/airbnb";

export interface DestinationEntry extends InspirationLink {
  slug: string;
  tabId: string;
  tabLabel: string;
}

export interface DestinationDetail {
  destination: DestinationEntry;
  listings: ListingItem[];
  relatedDestinations: DestinationEntry[];
}

export function getAllDestinations(): DestinationEntry[] {
  const seen = new Set<string>();
  const out: DestinationEntry[] = [];

  for (const tab of INSPIRATION_TABS) {
    for (const item of tab.items) {
      const slug = item.href.replace(/^\/destinations\//, "");
      if (!slug || seen.has(slug)) continue;
      seen.add(slug);
      out.push({
        ...item,
        slug,
        tabId: tab.id,
        tabLabel: tab.label,
      });
    }
  }
  return out;
}

export function getDestinationBySlug(slug: string): DestinationDetail | null {
  const all = getAllDestinations();
  const dest = all.find((d) => d.slug === slug);
  if (!dest) return null;

  const sections = getListingSections({ category: "all" });
  const allListings = sections.flatMap((s) => s.listings);

  // Match relevant USA listings by title/city/tab keywords first, then fill with top-rated USA stays
  const titleLower = dest.title.toLowerCase();
  const subLower = dest.subtitle.toLowerCase();

  const directMatches = allListings.filter(
    (l) =>
      l.title.toLowerCase().includes(titleLower) ||
      (l.headline && l.headline.toLowerCase().includes(titleLower))
  );

  // Category-aligned fallback (including dedicated Australian & US destinations)
  let preferredSectionIds: string[] = [];
  if (
    /bruny|hobart|tasmania/i.test(`${titleLower} ${subLower}`)
  ) {
    preferredSectionIds = ["waterfront-stays-in-hobart", "stay-in-melbourne"];
  } else if (
    /crescent head|gerringong|blue mountains|sydney|byron/i.test(`${titleLower} ${subLower}`)
  ) {
    preferredSectionIds = ["popular-homes-in-sydney", "coastal-retreats-in-byron-bay"];
  } else if (
    /hamilton island|whitsunday|cairns|noosa|gold coast|brisbane/i.test(`${titleLower} ${subLower}`)
  ) {
    preferredSectionIds = ["island-villas-in-whitsundays", "beachfront-stays-in-noosa", "beach-homes-in-gold-coast", "tropical-stays-in-cairns"];
  } else if (
    /lancelin|perth|margaret river/i.test(`${titleLower} ${subLower}`)
  ) {
    preferredSectionIds = ["stay-in-perth", "wine-country-homes-in-margaret-river"];
  } else if (
    /moonta bay|streaky bay|adelaide/i.test(`${titleLower} ${subLower}`)
  ) {
    preferredSectionIds = ["homes-in-adelaide", "stay-in-melbourne"];
  } else if (
    /ocean grove|dinner plain|melbourne/i.test(`${titleLower} ${subLower}`)
  ) {
    preferredSectionIds = ["stay-in-melbourne", "popular-homes-in-sydney"];
  } else if (
    /london|keswick|scarborough|sherwood|york|edinburgh|bath|cotswold|cornwall|brighton|oxford|manchester|liverpool|bristol|england|scotland/i.test(`${titleLower} ${subLower}`)
  ) {
    preferredSectionIds = ["popular-homes-in-london", "stay-in-edinburgh", "cottages-in-cotswolds", "charming-homes-in-york"];
  } else if (
    /berlin|munich|hamburg|frankfurt|cologne|dresden|heidelberg|black forest|freiburg|stuttgart|dusseldorf|leipzig|bavaria|germany/i.test(`${titleLower} ${subLower}`)
  ) {
    preferredSectionIds = ["popular-homes-in-berlin", "stay-in-munich", "waterfront-homes-in-hamburg", "alpine-retreats-in-bavaria"];
  } else if (
    dest.tabId === "beach" ||
    /beach|island|kauai|oahu|honolulu|galveston|daytona|miami|san diego/i.test(`${titleLower} ${subLower}`)
  ) {
    preferredSectionIds = ["homes-in-miami-beach", "popular-homes-in-los-angeles", "beach-homes-in-gold-coast"];
  } else if (
    dest.tabId === "mountains" ||
    /mountain|aspen|tahoe|whistler|cabin|chalet|ski|sedona/i.test(`${titleLower} ${subLower}`)
  ) {
    preferredSectionIds = ["cabins-in-lake-tahoe", "weekend-getaways-in-aspen"];
  } else if (dest.tabId === "outdoors" || /lake|park|desert/i.test(`${titleLower} ${subLower}`)) {
    preferredSectionIds = ["cabins-in-lake-tahoe", "stay-in-scottsdale", "available-in-austin"];
  } else if (
    /new york|manhattan|jersey|boston|chicago|washington|apartment|condo/i.test(`${titleLower} ${subLower}`)
  ) {
    preferredSectionIds = ["stay-in-new-york", "popular-homes-in-nashville"];
  } else if (/texas|dallas|austin|houston|nashville|charlotte|atlanta|savannah/i.test(`${titleLower} ${subLower}`)) {
    preferredSectionIds = ["available-in-austin", "popular-homes-in-nashville", "stay-in-scottsdale"];
  } else {
    preferredSectionIds = [
      "popular-homes-in-los-angeles",
      "stay-in-new-york",
      "popular-homes-in-sydney",
      "homes-in-miami-beach",
    ];
  }

  const preferredListings = sections
    .filter((s) => preferredSectionIds.includes(s.id))
    .flatMap((s) => s.listings);

  // Combine unique listings (up to 12)
  const combined: ListingItem[] = [];
  const seenIds = new Set<string>();
  for (const item of [...directMatches, ...preferredListings, ...allListings]) {
    if (!seenIds.has(item.id)) {
      seenIds.add(item.id);
      combined.push(item);
    }
    if (combined.length >= 12) break;
  }

  const relatedDestinations = all
    .filter((d) => d.tabId === dest.tabId && d.slug !== dest.slug)
    .slice(0, 12);

  return {
    destination: dest,
    listings: combined,
    relatedDestinations,
  };
}

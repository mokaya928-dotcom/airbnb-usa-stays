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

  // Category-aligned fallback across our 83 real state/region sections
  let preferredSectionIds: string[] = [];
  if (/bruny|hobart|tasmania/i.test(`${titleLower} ${subLower}`)) {
    preferredSectionIds = ["stays-in-au-tas", "stays-in-au-vic"];
  } else if (/crescent head|gerringong|blue mountains|sydney|byron/i.test(`${titleLower} ${subLower}`)) {
    preferredSectionIds = ["stays-in-au-nsw", "stays-in-au-qld"];
  } else if (/hamilton island|whitsunday|cairns|noosa|gold coast|brisbane/i.test(`${titleLower} ${subLower}`)) {
    preferredSectionIds = ["stays-in-au-qld", "stays-in-au-nsw"];
  } else if (/lancelin|perth|margaret river|busselton/i.test(`${titleLower} ${subLower}`)) {
    preferredSectionIds = ["stays-in-au-wa"];
  } else if (/moonta bay|streaky bay|adelaide/i.test(`${titleLower} ${subLower}`)) {
    preferredSectionIds = ["stays-in-au-sa", "stays-in-au-vic"];
  } else if (/ocean grove|dinner plain|melbourne/i.test(`${titleLower} ${subLower}`)) {
    preferredSectionIds = ["stays-in-au-vic", "stays-in-au-nsw"];
  } else if (/london|keswick|scarborough|sherwood|york|edinburgh|bath|cotswold|cornwall|brighton|oxford|manchester|liverpool|bristol|england|scotland|wales/i.test(`${titleLower} ${subLower}`)) {
    preferredSectionIds = ["stays-in-uk-lon", "stays-in-uk-sct", "stays-in-uk-sw", "stays-in-uk-yrk"];
  } else if (/berlin|munich|hamburg|frankfurt|cologne|dresden|heidelberg|black forest|freiburg|stuttgart|dusseldorf|leipzig|bavaria|germany/i.test(`${titleLower} ${subLower}`)) {
    preferredSectionIds = ["stays-in-de-be", "stays-in-de-by", "stays-in-de-hh", "stays-in-de-bw"];
  } else if (
    dest.tabId === "beach" ||
    /beach|island|kauai|oahu|honolulu|galveston|daytona|miami|san diego/i.test(`${titleLower} ${subLower}`)
  ) {
    preferredSectionIds = ["stays-in-us-fl", "stays-in-us-hi", "stays-in-us-ca"];
  } else if (
    dest.tabId === "mountains" ||
    /mountain|aspen|tahoe|whistler|cabin|chalet|ski|sedona/i.test(`${titleLower} ${subLower}`)
  ) {
    preferredSectionIds = ["stays-in-us-co", "stays-in-us-ut", "stays-in-us-az"];
  } else if (dest.tabId === "outdoors" || /lake|park|desert/i.test(`${titleLower} ${subLower}`)) {
    preferredSectionIds = ["stays-in-us-co", "stays-in-us-az", "stays-in-us-tx"];
  } else if (/new york|manhattan|jersey|boston|chicago|washington|apartment|condo/i.test(`${titleLower} ${subLower}`)) {
    preferredSectionIds = ["stays-in-us-ny", "stays-in-us-ma", "stays-in-us-il", "stays-in-us-dc"];
  } else if (/texas|dallas|austin|houston|nashville|charlotte|atlanta|savannah/i.test(`${titleLower} ${subLower}`)) {
    preferredSectionIds = ["stays-in-us-tx", "stays-in-us-tn", "stays-in-us-ga", "stays-in-us-nc"];
  } else {
    preferredSectionIds = [
      "stays-in-us-ca",
      "stays-in-us-ny",
      "stays-in-us-fl",
      "stays-in-us-tx",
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

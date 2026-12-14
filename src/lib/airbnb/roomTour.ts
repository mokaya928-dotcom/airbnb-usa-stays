import { getRoomById } from "./listings";
import type {
  PhotoTourItem,
  PhotoTourRoom,
  RoomDetail,
  RoomHighlight,
  SleepingRoomCard,
} from "@/types/airbnb";

interface LiveRoomHydration {
  photos: string[];
  photoTour: PhotoTourRoom[];
  sleepingRooms: SleepingRoomCard[];
  locationLabel?: string;
  guests?: number;
  bedrooms?: number;
  beds?: number;
  baths?: number;
  description?: string[];
  amenities?: string[];
  hostName?: string;
  hostAvatar?: string;
  isSuperhost?: boolean;
  highlights?: RoomHighlight[];
  reviewCount?: number;
}

interface CacheEntry {
  data: LiveRoomHydration | null;
  expiresAt: number;
}

const MEMORY_CACHE = new Map<string, CacheEntry>();
const CACHE_TTL_MS = 1000 * 60 * 60; // 1 hour

function extractNumericRoomId(id: string): string | null {
  // Matches e.g. us-ca-40427628, au-nsw-123456789, uk-lon-98765432, de-be-55555555
  const m = id.match(/^(?:us|au|uk|de)-[a-z]{2,4}-(\d{5,})$/i);
  return m?.[1] ?? null;
}

function cleanPicUrl(raw?: string | null): string | null {
  if (!raw || typeof raw !== "string") return null;
  const clean = raw.split("?")[0].trim();
  if (!/^https:\/\/a\d+\.muscache\.com\/im\/pictures\//.test(clean)) return null;
  if (/AirbnbPlatformAssets|\/user\//i.test(clean)) return null;
  return `${clean}?im_w=1200`;
}

function stripHtmlToParagraphs(html: string): string[] {
  const normalized = html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n\n")
    .replace(/<b>([^<]+)<\/b>/gi, "\n$1\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">");

  return normalized
    .split(/\n{2,}/)
    .map((p) => p.replace(/\s+/g, " ").trim())
    .filter((p) => p.length > 0)
    .slice(0, 8);
}

function parseOverviewSpecs(items: string[]): {
  guests?: number;
  bedrooms?: number;
  beds?: number;
  baths?: number;
} {
  const joined = items.join(" ");
  const gM = joined.match(/(\d+)\s*guest/i);
  const brM = joined.match(/(\d+)\s*bedroom/i);
  const bedM = joined.match(/(\d+)\s*bed(?!room)/i);
  const baM = joined.match(/(\d+(?:\.\d+)?)\s*bath/i);
  return {
    guests: gM ? parseInt(gM[1], 10) : undefined,
    bedrooms: brM ? parseInt(brM[1], 10) : undefined,
    beds: bedM ? parseInt(bedM[1], 10) : undefined,
    baths: baM ? Math.max(1, Math.round(parseFloat(baM[1]))) : undefined,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function findPdpPresentation(root: any): any | null {
  if (!root || typeof root !== "object") return null;
  if (root.pdpPresentation && typeof root.pdpPresentation === "object") {
    return root.pdpPresentation;
  }
  if (Array.isArray(root)) {
    for (const item of root) {
      const found = findPdpPresentation(item);
      if (found) return found;
    }
    return null;
  }
  for (const key of Object.keys(root)) {
    const found = findPdpPresentation(root[key]);
    if (found) return found;
  }
  return null;
}

async function fetchLiveRoomHydration(
  numericId: string
): Promise<LiveRoomHydration | null> {
  const now = Date.now();
  const cached = MEMORY_CACHE.get(numericId);
  if (cached && cached.expiresAt > now) {
    return cached.data;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);

  try {
    const res = await fetch(`https://www.airbnb.com/rooms/${numericId}`, {
      signal: controller.signal,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
        "Accept-Language": "en-US,en;q=0.9",
        Accept:
          "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      },
      next: { revalidate: 3600 },
    });

    if (!res.ok) {
      MEMORY_CACHE.set(numericId, { data: null, expiresAt: now + 300_000 });
      return null;
    }

    const html = await res.text();
    const match = html.match(
      /<script[^>]*id="data-deferred-state[^"]*"[^>]*>([\s\S]*?)<\/script>/
    );
    if (!match?.[1]) {
      MEMORY_CACHE.set(numericId, { data: null, expiresAt: now + 300_000 });
      return null;
    }

    const parsed = JSON.parse(match[1]);
    const pdp = findPdpPresentation(parsed);
    if (!pdp) {
      MEMORY_CACHE.set(numericId, { data: null, expiresAt: now + 300_000 });
      return null;
    }

    // 1. Room-by-room Photo Tour (Living room, Full kitchen, Bedroom 1, Full bathroom 1, Balcony, Laundry area, Exterior, Additional photos)
    const photoTour: PhotoTourRoom[] = [];
    const allPhotosSet = new Set<string>();

    // First collect heroMedia order so main 5-photo hero matches Airbnb's exact curated hero order
    const heroEdges = Array.isArray(pdp.heroMedia?.edges)
      ? pdp.heroMedia.edges
      : [];
    for (const edge of heroEdges) {
      const url = cleanPicUrl(edge?.node?.image?.uri);
      if (url) allPhotosSet.add(url);
    }

    const tourStops = Array.isArray(pdp.mediaTour?.stops)
      ? pdp.mediaTour.stops
      : [];
    tourStops.forEach(
      (
        stop: {
          id?: string;
          name?: string;
          items?: {
            image?: {
              uri?: string;
              altText?: string;
              caption?: {
                user?: { localizedStringWithTranslationPreference?: string };
              };
            };
          }[];
        },
        sIdx: number
      ) => {
        const roomName = (stop?.name || "").trim();
        if (!roomName) return;
        const items: PhotoTourItem[] = [];
        const roomSeen = new Set<string>();
        for (const it of stop.items || []) {
          const url = cleanPicUrl(it?.image?.uri);
          if (!url || roomSeen.has(url)) continue;
          roomSeen.add(url);
          allPhotosSet.add(url);
          const caption =
            it?.image?.caption?.user
              ?.localizedStringWithTranslationPreference ||
            it?.image?.altText ||
            undefined;
          items.push({ url, caption: caption?.trim() || undefined });
        }
        if (items.length > 0) {
          photoTour.push({
            id:
              stop.id ||
              `room-${sIdx}-${roomName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
            name: roomName,
            items,
          });
        }
      }
    );

    // 2. Sleeping arrangements ("Where you'll sleep" bedroom cards)
    const sleepingRooms: SleepingRoomCard[] = [];
    const sleepStops = Array.isArray(pdp.sleepingArrangements?.stops)
      ? pdp.sleepingArrangements.stops
      : [];
    for (const st of sleepStops) {
      const name = (st?.name || "").trim();
      const firstImg = cleanPicUrl(st?.items?.[0]?.image?.uri);
      if (name && firstImg) {
        sleepingRooms.push({
          name,
          image: firstImg,
          subtitle:
            st?.items?.[0]?.image?.caption?.user
              ?.localizedStringWithTranslationPreference || undefined,
        });
      }
    }

    // 3. Overview specs (guests, bedrooms, beds, baths)
    const overviewItems: string[] = Array.isArray(pdp.overview?.items)
      ? pdp.overview.items.filter((x: unknown) => typeof x === "string")
      : [];
    const specs = parseOverviewSpecs(overviewItems);
    const locationLabel =
      typeof pdp.overview?.title === "string" && pdp.overview.title.trim()
        ? pdp.overview.title.trim()
        : undefined;

    // 4. Real full property description
    const rawDescHtml =
      pdp.descriptions?.longDescriptionHtml
        ?.localizedStringWithTranslationPreference ||
      pdp.descriptions?.summary?.localizedStringWithTranslationPreference ||
      "";
    const description =
      typeof rawDescHtml === "string" && rawDescHtml.trim().length > 20
        ? stripHtmlToParagraphs(rawDescHtml)
        : undefined;

    // 5. Real amenities list
    const amenitiesSet = new Set<string>();
    const amenityGroups = Array.isArray(pdp.amenities?.seeAllAmenitiesGroups)
      ? pdp.amenities.seeAllAmenitiesGroups
      : [];
    for (const grp of amenityGroups) {
      for (const a of grp?.amenities || []) {
        if (a?.available && typeof a?.title === "string" && a.title.trim()) {
          amenitiesSet.add(a.title.trim());
        }
      }
    }
    const amenities =
      amenitiesSet.size > 0 ? Array.from(amenitiesSet).slice(0, 40) : undefined;

    // 6. Real host info
    const passport = pdp.hostInfo?.passportData;
    const hostName =
      typeof passport?.name === "string" && passport.name.trim()
        ? passport.name.trim()
        : undefined;
    const rawHostAvatar =
      typeof passport?.profilePictureUrl === "string"
        ? passport.profilePictureUrl.split("?")[0]
        : null;
    const hostAvatar =
      rawHostAvatar && /^https:\/\/a\d+\.muscache\.com\//.test(rawHostAvatar)
        ? `${rawHostAvatar}?im_w=240`
        : undefined;
    const isSuperhost =
      typeof passport?.isSuperhost === "boolean"
        ? passport.isSuperhost
        : undefined;

    // 7. Real highlights
    const rawHighlights = Array.isArray(pdp.highlights) ? pdp.highlights : [];
    const highlights: RoomHighlight[] = [];
    const iconCycle: RoomHighlight["icon"][] = [
      "sparkle",
      "location",
      "key",
      "chat",
    ];
    rawHighlights.slice(0, 3).forEach(
      (
        h: {
          headline?: { localizedContent?: string };
          body?: { localizedContent?: string };
        },
        idx: number
      ) => {
        const title = h?.headline?.localizedContent?.trim();
        const subtitle = h?.body?.localizedContent?.trim();
        if (title && subtitle) {
          highlights.push({
            icon: iconCycle[idx % iconCycle.length],
            title,
            subtitle,
          });
        }
      }
    );

    const reviewCountRaw =
      pdp.quality?.listingRatingStats?.overallRatingStats?.ratingCount;
    const reviewCount = reviewCountRaw
      ? parseInt(String(reviewCountRaw).replace(/,/g, ""), 10)
      : undefined;

    const hydration: LiveRoomHydration = {
      photos: Array.from(allPhotosSet),
      photoTour,
      sleepingRooms,
      locationLabel,
      ...specs,
      description,
      amenities,
      hostName,
      hostAvatar,
      isSuperhost,
      highlights: highlights.length > 0 ? highlights : undefined,
      reviewCount:
        reviewCount && !Number.isNaN(reviewCount) ? reviewCount : undefined,
    };

    MEMORY_CACHE.set(numericId, {
      data: hydration,
      expiresAt: now + CACHE_TTL_MS,
    });
    return hydration;
  } catch {
    MEMORY_CACHE.set(numericId, { data: null, expiresAt: now + 120_000 });
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Loads a room by ID and enriches it live with the full server-side room-by-room Photo Tour
 * (Living room, Full kitchen, Bedroom 1..N, Full bathroom 1..N, Balcony, Laundry, Exterior, Additional photos),
 * all 20–60+ same-property HD photos, real description, real amenities, and real host details.
 */
export async function getHydratedRoomById(
  id: string
): Promise<RoomDetail | null> {
  const base = getRoomById(id);
  if (!base) return null;

  const numericId = extractNumericRoomId(base.id);
  if (!numericId) return base;

  const live = await fetchLiveRoomHydration(numericId);
  if (!live) return base;

  const mergedPhotos = live.photos.length >= 5 ? live.photos : base.photos;

  return {
    ...base,
    photos: mergedPhotos,
    image: mergedPhotos[0] || base.image,
    photoTour: live.photoTour.length > 0 ? live.photoTour : undefined,
    sleepingRooms:
      live.sleepingRooms.length > 0 ? live.sleepingRooms : undefined,
    locationLabel: live.locationLabel || base.locationLabel,
    guests: live.guests ?? base.guests,
    bedrooms: live.bedrooms ?? base.bedrooms,
    beds: live.beds ?? base.beds,
    baths: live.baths ?? base.baths,
    description: live.description ?? base.description,
    amenities: live.amenities ?? base.amenities,
    hostName: live.hostName ?? base.hostName,
    hostInitials: (live.hostName ?? base.hostName).slice(0, 1).toUpperCase(),
    hostAvatar: live.hostAvatar,
    isSuperhost: live.isSuperhost ?? base.isSuperhost,
    highlights: live.highlights ?? base.highlights,
    reviewCount: live.reviewCount ?? base.reviewCount,
  };
}

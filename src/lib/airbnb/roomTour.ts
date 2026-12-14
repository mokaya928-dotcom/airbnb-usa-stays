import { getRoomById } from "./listings";
import type {
  AmenityGroup,
  CategoryRatingItem,
  HostProfileDetails,
  PhotoTourItem,
  PhotoTourRoom,
  PropertyRuleItem,
  ReviewTagSummary,
  RoomDetail,
  RoomHighlight,
  SleepingRoomCard,
} from "@/types/airbnb";

interface LiveRoomHydration {
  photos: string[];
  photoTour: PhotoTourRoom[];
  sleepingRooms: SleepingRoomCard[];
  locationLabel?: string;
  locationName?: string;
  locationSummary?: string;
  lat?: number;
  lng?: number;
  guests?: number;
  bedrooms?: number;
  beds?: number;
  baths?: number;
  description?: string[];
  amenities?: string[];
  amenityGroups?: AmenityGroup[];
  hostName?: string;
  hostAvatar?: string;
  hostYears?: number;
  hostProfile?: HostProfileDetails;
  isSuperhost?: boolean;
  highlights?: RoomHighlight[];
  reviewCount?: number;
  categoryRatings?: CategoryRatingItem[];
  reviewTags?: ReviewTagSummary[];
  qualityBadge?: string;
  houseRules?: PropertyRuleItem[];
  safetyItems?: PropertyRuleItem[];
}

interface CacheEntry {
  data: LiveRoomHydration | null;
  expiresAt: number;
}

const MEMORY_CACHE = new Map<string, CacheEntry>();
const CACHE_TTL_MS = 1000 * 60 * 60; // 1 hour

function extractNumericRoomId(id: string): string | null {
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
    .slice(0, 10);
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

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function extractRuleItems(groupItems: any[]): PropertyRuleItem[] {
  const out: PropertyRuleItem[] = [];
  const seen = new Set<string>();
  for (const grp of groupItems || []) {
    for (const item of grp?.items || []) {
      const title = typeof item?.title === "string" ? item.title.trim() : "";
      if (!title || seen.has(title.toLowerCase())) continue;
      seen.add(title.toLowerCase());
      const desc =
        item?.description?.text ||
        item?.description?.content?.localizedStringWithTranslationPreference ||
        item?.description?.content?.localizedString ||
        undefined;
      out.push({
        title,
        description:
          typeof desc === "string" && desc.trim() ? desc.trim() : undefined,
      });
    }
  }
  return out;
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

    // 1. Room-by-room Photo Tour
    const photoTour: PhotoTourRoom[] = [];
    const allPhotosSet = new Set<string>();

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

    // 2. Sleeping arrangements with REAL bed types (e.g., "1 king bed", "2 twin beds")
    const sleepingRooms: SleepingRoomCard[] = [];
    const sleepStops = Array.isArray(pdp.sleepingArrangements?.stops)
      ? pdp.sleepingArrangements.stops
      : [];
    for (const st of sleepStops) {
      const name = (st?.name || "").trim();
      const firstImg = cleanPicUrl(st?.items?.[0]?.image?.uri);
      const bedLines: string[] = Array.isArray(st?.description?.descriptions)
        ? st.description.descriptions
            .map((d: { text?: string }) => d?.text?.trim())
            .filter(Boolean)
        : [];
      const subtitle =
        bedLines.length > 0
          ? bedLines.join(", ")
          : st?.items?.[0]?.image?.caption?.user
              ?.localizedStringWithTranslationPreference || undefined;
      if (name && firstImg) {
        sleepingRooms.push({ name, image: firstImg, subtitle });
      }
    }

    // 3. Overview specs + location details
    const overviewItems: string[] = Array.isArray(pdp.overview?.items)
      ? pdp.overview.items.filter((x: unknown) => typeof x === "string")
      : [];
    const specs = parseOverviewSpecs(overviewItems);
    const locationLabel =
      typeof pdp.overview?.title === "string" && pdp.overview.title.trim()
        ? pdp.overview.title.trim()
        : undefined;

    const locationName =
      typeof pdp.location?.subtitle === "string" && pdp.location.subtitle.trim()
        ? pdp.location.subtitle.trim()
        : typeof pdp.location?.locationName === "string"
          ? pdp.location.locationName.trim()
          : undefined;
    const locationSummary =
      typeof pdp.location?.locationSummary === "string" &&
      pdp.location.locationSummary.trim()
        ? pdp.location.locationSummary.trim()
        : undefined;
    const lat =
      typeof pdp.location?.latitude === "number"
        ? pdp.location.latitude
        : undefined;
    const lng =
      typeof pdp.location?.longitude === "number"
        ? pdp.location.longitude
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

    // 5. Real categorized amenities + "Not included" group
    const amenitiesSet = new Set<string>();
    const amenityGroups: AmenityGroup[] = [];
    const rawAmenityGroups = Array.isArray(pdp.amenities?.seeAllAmenitiesGroups)
      ? pdp.amenities.seeAllAmenitiesGroups
      : [];
    for (const grp of rawAmenityGroups) {
      const grpTitle =
        typeof grp?.title === "string" ? grp.title.trim() : "Amenities";
      const grpItems: { title: string; subtitle?: string; available: boolean }[] = [];
      for (const a of grp?.amenities || []) {
        if (typeof a?.title !== "string" || !a.title.trim()) continue;
        const available = Boolean(a.available);
        if (available) amenitiesSet.add(a.title.trim());
        const sub =
          typeof a?.subtitle?.text === "string" && a.subtitle.text.trim()
            ? a.subtitle.text.trim()
            : undefined;
        grpItems.push({ title: a.title.trim(), subtitle: sub, available });
      }
      if (grpItems.length > 0) {
        amenityGroups.push({ title: grpTitle, items: grpItems });
      }
    }
    const amenities =
      amenitiesSet.size > 0 ? Array.from(amenitiesSet).slice(0, 48) : undefined;

    // 6. Real Host Profile (years hosting, reviews, rating, response rate/time, bio, highlights)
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
    const hostYears =
      typeof passport?.timeAsHost?.years === "number"
        ? Math.max(1, passport.timeAsHost.years)
        : undefined;

    const hostHighlights: string[] = Array.isArray(pdp.hostInfo?.highlights)
      ? pdp.hostInfo.highlights
          .map(
            (h: {
              text?: {
                content?: {
                  localizedStringWithTranslationPreference?: string;
                  localizedString?: string;
                };
              };
            }) =>
              (
                h?.text?.content?.localizedStringWithTranslationPreference ||
                h?.text?.content?.localizedString ||
                ""
              ).trim()
          )
          .filter(Boolean)
      : [];

    const hostAboutRaw =
      pdp.hostInfo?.about?.localizedStringWithTranslationPreference ||
      pdp.hostInfo?.about?.localizedString ||
      "";
    const hostProfile: HostProfileDetails | undefined = hostName
      ? {
          name: hostName,
          avatar: hostAvatar,
          isSuperhost: Boolean(passport?.isSuperhost),
          isVerified: Boolean(passport?.isVerified),
          yearsHosting: hostYears ?? 3,
          reviewCount:
            typeof passport?.ratingCount === "number"
              ? passport.ratingCount
              : undefined,
          ratingAverage:
            typeof passport?.ratingAverage === "number"
              ? passport.ratingAverage
              : undefined,
          responseRateText:
            typeof pdp.hostInfo?.responseRateText === "string"
              ? pdp.hostInfo.responseRateText.trim()
              : undefined,
          responseTimeText:
            typeof pdp.hostInfo?.responseTimeText === "string"
              ? pdp.hostInfo.responseTimeText.trim()
              : undefined,
          about:
            typeof hostAboutRaw === "string" && hostAboutRaw.trim()
              ? hostAboutRaw.trim()
              : undefined,
          highlights: hostHighlights.length > 0 ? hostHighlights : undefined,
        }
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

    // 8. Real 6-Category Ratings + Real Guest Review Summaries (reviewTags)
    const categoryRatings: CategoryRatingItem[] = Array.isArray(
      pdp.quality?.categoryRatings
    )
      ? pdp.quality.categoryRatings
          .map(
            (c: {
              label?: string;
              localizedRating?: string;
              percentage?: number;
            }) => ({
              label: (c?.label || "").trim(),
              rating: (c?.localizedRating || "").trim(),
              percentage:
                typeof c?.percentage === "number"
                  ? Math.min(1, Math.max(0, c.percentage))
                  : 0.98,
            })
          )
          .filter((c: CategoryRatingItem) => c.label && c.rating)
      : [];

    const reviewTags: ReviewTagSummary[] = Array.isArray(
      pdp.quality?.reviewTags
    )
      ? pdp.quality.reviewTags
          .map(
            (t: {
              localizedName?: string;
              name?: string;
              count?: number;
              summary?: {
                localizedString?: string;
                localizedStringWithTranslationPreference?: string;
              };
            }) => ({
              name: (t?.localizedName || t?.name || "").trim(),
              count: typeof t?.count === "number" ? t.count : 0,
              summary: (
                t?.summary?.localizedStringWithTranslationPreference ||
                t?.summary?.localizedString ||
                ""
              ).trim(),
            })
          )
          .filter((t: ReviewTagSummary) => t.name && t.summary)
      : [];

    const percentileRaw = pdp.quality?.qualityScorePercentileBucket;
    const qualityBadge =
      percentileRaw === "TOP_1"
        ? "Top 1% of homes"
        : percentileRaw === "TOP_5"
          ? "Top 5% of homes"
          : percentileRaw === "TOP_10"
            ? "Top 10% of homes"
            : undefined;

    const reviewCountRaw =
      pdp.quality?.listingRatingStats?.overallRatingStats?.ratingCount;
    const reviewCount = reviewCountRaw
      ? parseInt(String(reviewCountRaw).replace(/,/g, ""), 10)
      : undefined;

    // 9. Real Things to Know (House Rules + Safety & Property)
    const houseRules = extractRuleItems(pdp.rules?.groupItems || []);
    const safetyItems = extractRuleItems(
      pdp.safetyAndProperty?.groupItems || []
    );

    const hydration: LiveRoomHydration = {
      photos: Array.from(allPhotosSet),
      photoTour,
      sleepingRooms,
      locationLabel,
      locationName,
      locationSummary,
      lat,
      lng,
      ...specs,
      description,
      amenities,
      amenityGroups: amenityGroups.length > 0 ? amenityGroups : undefined,
      hostName,
      hostAvatar,
      hostYears,
      hostProfile,
      isSuperhost,
      highlights: highlights.length > 0 ? highlights : undefined,
      reviewCount:
        reviewCount && !Number.isNaN(reviewCount) ? reviewCount : undefined,
      categoryRatings: categoryRatings.length > 0 ? categoryRatings : undefined,
      reviewTags: reviewTags.length > 0 ? reviewTags : undefined,
      qualityBadge,
      houseRules: houseRules.length > 0 ? houseRules : undefined,
      safetyItems: safetyItems.length > 0 ? safetyItems : undefined,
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
 * Loads a room by ID and enriches it live with complete real Airbnb property data:
 * Photo Tour (20-60+ photos), Where You'll Sleep bed types, real description, categorized amenities,
 * 6-category ratings, real guest review highlights, Meet Your Host bio/stats, Things to Know, and neighborhood guide.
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
    locationName: live.locationName,
    locationSummary: live.locationSummary,
    lat: live.lat ?? base.lat,
    lng: live.lng ?? base.lng,
    guests: live.guests ?? base.guests,
    bedrooms: live.bedrooms ?? base.bedrooms,
    beds: live.beds ?? base.beds,
    baths: live.baths ?? base.baths,
    description: live.description ?? base.description,
    amenities: live.amenities ?? base.amenities,
    amenityGroups: live.amenityGroups,
    hostName: live.hostName ?? base.hostName,
    hostInitials: (live.hostName ?? base.hostName).slice(0, 1).toUpperCase(),
    hostAvatar: live.hostAvatar,
    hostYears: live.hostYears ?? base.hostYears,
    hostProfile: live.hostProfile,
    isSuperhost: live.isSuperhost ?? base.isSuperhost,
    highlights: live.highlights ?? base.highlights,
    reviewCount: live.reviewCount ?? base.reviewCount,
    categoryRatings: live.categoryRatings,
    reviewTags: live.reviewTags,
    qualityBadge: live.qualityBadge,
    houseRules: live.houseRules,
    safetyItems: live.safetyItems,
  };
}

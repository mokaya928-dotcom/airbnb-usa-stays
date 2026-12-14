import { getListingSections, getRoomById } from "./listings";
import type { ListingItem, NavCategoryId, RoomDetail } from "@/types/airbnb";

export interface ChatHistoryItem {
  sender: "ai" | "guest";
  text: string;
}

export interface ChatRecommendation {
  id: string;
  title: string;
  city: string;
  priceUsd: number;
  rating: string;
  image: string;
  href: string;
}

export interface AiChatRequest {
  message: string;
  pathname?: string;
  history?: ChatHistoryItem[];
  guestName?: string;
  guestEmail?: string;
}

export interface AiChatResponse {
  reply: string;
  recommendations: ChatRecommendation[];
  quickReplies: string[];
  suggestHandoff: boolean;
  roomContext?: {
    id: string;
    title: string;
    city: string;
    priceUsd: number;
  };
}

const US_LOCATIONS = [
  "los angeles",
  "new york",
  "manhattan",
  "brooklyn",
  "miami",
  "miami beach",
  "austin",
  "chicago",
  "san francisco",
  "seattle",
  "denver",
  "nashville",
  "las vegas",
  "honolulu",
  "hawaii",
  "oahu",
  "maui",
  "kauai",
  "scottsdale",
  "phoenix",
  "boston",
  "san diego",
  "new orleans",
  "california",
  "florida",
  "texas",
  "colorado",
  "washington",
  "tennessee",
  "nevada",
  "arizona",
  "massachusetts",
  "louisiana",
  "illinois",
  "west coast",
  "east coast",
  "northeast",
  "southeast",
  "midwest",
  "mountain west",
  "australia",
  "sydney",
  "bondi",
  "bondi beach",
  "melbourne",
  "brisbane",
  "gold coast",
  "surfers paradise",
  "burleigh heads",
  "byron bay",
  "perth",
  "adelaide",
  "hobart",
  "tasmania",
  "cairns",
  "port douglas",
  "noosa",
  "sunshine coast",
  "margaret river",
  "whitsundays",
  "airlie beach",
  "hamilton island",
  "shoalhaven",
  "jervis bay",
  "wyong",
  "central coast",
  "canberra",
  "australian capital territory",
  "busselton",
  "new south wales",
  "nsw",
  "victoria",
  "queensland",
  "qld",
  "western australia",
  "south australia",
  "united kingdom",
  "uk",
  "england",
  "scotland",
  "london",
  "edinburgh",
  "manchester",
  "cotswolds",
  "bath",
  "cornwall",
  "lake district",
  "windermere",
  "brighton",
  "oxford",
  "liverpool",
  "york",
  "bristol",
  "germany",
  "berlin",
  "munich",
  "hamburg",
  "frankfurt",
  "cologne",
  "dresden",
  "heidelberg",
  "black forest",
  "freiburg",
  "stuttgart",
  "dusseldorf",
  "düsseldorf",
  "leipzig",
  "bavaria",
  "garmisch",
  "bavarian alps",
];

function extractRoomIdFromPath(pathname?: string): string | null {
  if (!pathname) return null;
  const match = pathname.match(/^\/rooms\/([^/?#]+)/);
  return match?.[1] ? decodeURIComponent(match[1]) : null;
}

function toRecommendation(item: ListingItem): ChatRecommendation {
  return {
    id: item.id,
    title: item.headline || item.title,
    city: item.city || "USA",
    priceUsd: item.priceUsd ?? Math.round(item.priceKes / 129),
    rating: item.rating,
    image: item.image,
    href: `/rooms/${item.id}`,
  };
}

function parseMaxPrice(text: string): number | undefined {
  const underMatch = text.match(
    /(?:under|below|less than|max|up to|budget(?: of)?)\s*\$?\s*(\d{2,4})/i
  );
  if (underMatch?.[1]) return Number(underMatch[1]);
  if (/\b(cheap|affordable|budget|inexpensive)\b/i.test(text)) return 220;
  return undefined;
}

function parseMinPrice(text: string): number | undefined {
  const overMatch = text.match(/(?:over|above|at least|min)\s*\$?\s*(\d{2,4})/i);
  if (overMatch?.[1]) return Number(overMatch[1]);
  if (/\b(luxury|upscale|high[- ]end|premium)\b/i.test(text)) return 320;
  return undefined;
}

function parseNights(text: string): number | null {
  const m = text.match(/(\d{1,2})\s*nights?/i);
  if (m?.[1]) {
    const n = Number(m[1]);
    if (n >= 1 && n <= 60) return n;
  }
  if (/\bweekend\b/i.test(text)) return 2;
  if (/\bweek\b/i.test(text)) return 7;
  return null;
}

function parseCategory(text: string): NavCategoryId {
  if (/\bhotel(s)?\b/i.test(text)) return "hotels";
  if (/\bexperience(s)?|tour(s)?|activity|activities\b/i.test(text)) {
    return "experiences";
  }
  if (/\bservice(s)?|chef|massage|photographer|spa\b/i.test(text)) {
    return "services";
  }
  return "homes";
}

function detectLocation(lower: string): string | null {
  // Check longer multi-word matches first
  const sorted = [...US_LOCATIONS].sort((a, b) => b.length - a.length);
  for (const loc of sorted) {
    if (lower.includes(loc)) {
      if (loc === "manhattan" || loc === "brooklyn") return "New York";
      if (loc === "oahu" || loc === "hawaii") return "Honolulu";
      if (loc === "phoenix") return "Scottsdale";
      if (loc === "bondi" || loc === "bondi beach") return "Sydney";
      if (loc === "surfers paradise" || loc === "burleigh heads") return "Gold Coast";
      if (loc === "port douglas") return "Cairns";
      if (loc === "sunshine coast") return "Noosa";
      if (loc === "airlie beach" || loc === "hamilton island") return "Whitsundays";
      if (loc === "jervis bay") return "Shoalhaven";
      if (loc === "central coast") return "Wyong";
      if (loc === "australian capital territory") return "Canberra";
      if (loc === "nsw") return "New South Wales";
      if (loc === "qld") return "Queensland";
      if (loc === "windermere") return "Lake District";
      if (loc === "freiburg") return "Black Forest";
      if (loc === "garmisch") return "Bavarian Alps";
      if (loc === "dusseldorf") return "Düsseldorf";
      return loc;
    }
  }
  return null;
}

function wantsLiveHuman(lower: string): boolean {
  return /\b(human|real person|live agent|live chat|speak to (someone|a person|host|agent|support)|talk to (someone|a person|host|agent|support)|connect me|representative|call me|phone number|refund|complaint|problem with my booking|custom discount|negotiate|ready to book now)\b/i.test(
    lower
  );
}

function buildRoomSummary(room: RoomDetail): string {
  const priceUsd = room.priceUsd ?? Math.round(room.priceKes / 129);
  return `${room.fullTitle} in ${room.city} ($${priceUsd}/night · ★ ${room.rating}, ${room.bedrooms} bed${room.bedrooms > 1 ? "s" : ""}, fits up to ${room.guests} guests)`;
}

export function generateAiSupportReply(input: AiChatRequest): AiChatResponse {
  const rawMessage = input.message.trim();
  const lower = rawMessage.toLowerCase();
  const historyLen = input.history?.length ?? 0;

  const roomId = extractRoomIdFromPath(input.pathname);
  const currentRoom = roomId ? getRoomById(roomId) : null;
  const roomPriceUsd = currentRoom
    ? currentRoom.priceUsd ?? Math.round(currentRoom.priceKes / 129)
    : 0;

  const roomContext = currentRoom
    ? {
        id: currentRoom.id,
        title: currentRoom.fullTitle,
        city: currentRoom.city,
        priceUsd: roomPriceUsd,
      }
    : undefined;

  // 1. Direct request to talk to a human / live agent
  if (wantsLiveHuman(lower)) {
    const contextNote = currentRoom
      ? ` I'll include the details for **${currentRoom.fullTitle}** ($${roomPriceUsd}/night) so our agent has everything ready.`
      : " I'll pass your conversation summary straight to our live team so you don't have to repeat yourself.";

    return {
      reply: `Of course! I can connect you directly with a live Customer Support agent right now.${contextNote} Click **Connect to Live Agent** below to start chatting live (or receive a direct reply to your email).`,
      recommendations: [],
      quickReplies: ["Check cancellation policy", "Browse popular US cities"],
      suggestHandoff: true,
      roomContext,
    };
  }

  // 2. Price / total cost / discount inquiry
  if (
    /\b(price|cost|how much|total|fee|fees|tax|taxes|discount|weekly|monthly|rate)\b/i.test(
      lower
    )
  ) {
    if (currentRoom) {
      const nights = parseNights(lower) ?? 2;
      const subtotal = roomPriceUsd * nights;
      const serviceFee = Math.round(subtotal * 0.12);
      const total = subtotal + serviceFee;
      const weeklyNote =
        nights >= 7
          ? " Stays of 7+ nights may qualify for a host discount — connect with a live agent to check custom rates."
          : "";
      return {
        reply: `**${currentRoom.fullTitle}** is **$${roomPriceUsd}/night**. For **${nights} nights**, the estimated total is **$${total.toLocaleString()}** ($${subtotal.toLocaleString()} stay + ~$${serviceFee.toLocaleString()} service fee).${weeklyNote} Want to ask our live agent about special pricing or reserve directly on the page?`,
        recommendations: [],
        quickReplies: [
          "What's the cancellation policy?",
          "Tell me about check-in & parking",
          "Talk to a live agent",
        ],
        suggestHandoff: /discount|negotiate|deal/i.test(lower) || historyLen >= 4,
        roomContext,
      };
    }

    const loc = detectLocation(lower);
    const maxPrice = parseMaxPrice(lower);
    const sections = getListingSections({
      category: parseCategory(lower),
      query: loc ?? undefined,
      maxPrice,
    });
    const picks = sections
      .flatMap((s) => s.listings)
      .sort((a, b) => (a.priceUsd ?? 200) - (b.priceUsd ?? 200))
      .slice(0, 3)
      .map(toRecommendation);

    if (picks.length > 0) {
      return {
        reply: `Here are some of our best-value stays${loc ? ` in ${loc}` : ""}${maxPrice ? ` under $${maxPrice}/night` : ""} — tap any listing to see full photos and live availability:`,
        recommendations: picks,
        quickReplies: [
          "Show luxury stays",
          "What's included with HavenShield?",
          "Talk to a live agent",
        ],
        suggestHandoff: false,
        roomContext,
      };
    }
  }

  // 3. Availability / dates / booking help
  if (
    /\b(available|availability|dates|book|booking|reserve|reservation|confirm)\b/i.test(
      lower
    )
  ) {
    if (currentRoom) {
      return {
        reply: `**${currentRoom.fullTitle}** (${currentRoom.city}) is currently open for instant booking up to **${currentRoom.guests} guests** at **$${roomPriceUsd}/night**. Just choose your check-in/check-out dates in the Reserve card on this page—or tell me your preferred dates and I can connect you straight to our live booking agent to lock it in!`,
        recommendations: [],
        quickReplies: [
          "How much for 3 nights?",
          "What's the cancellation policy?",
          "Talk to a live agent",
        ],
        suggestHandoff: true,
        roomContext,
      };
    }

    return {
      reply:
        "I'd love to help you book! Which city across the USA, Australia, United Kingdom, or Germany are you heading to, what dates are you thinking, and how many guests are traveling?",
      recommendations: [],
      quickReplies: [
        "Stays in London",
        "Stays in Berlin",
        "Stays in Sydney",
        "Stays in Miami",
      ],
      suggestHandoff: historyLen >= 3,
      roomContext,
    };
  }

  // 4. Check-in, check-out, parking, Wi-Fi, pets, amenities
  if (
    /\b(check[- ]?in|check[- ]?out|early|late|parking|park|wifi|wi-fi|internet|pet|pets|dog|cat|pool|hot tub|kitchen|amenit|lockbox|key)\b/i.test(
      lower
    )
  ) {
    if (currentRoom) {
      const topAmenities = currentRoom.amenities.slice(0, 5).join(", ");
      return {
        reply: `For **${currentRoom.fullTitle}** (hosted by ${currentRoom.hostName}):\n• **Check-in:** 3:00 PM (contactless self check-in via smart lockbox)\n• **Check-out:** 11:00 AM\n• **Top amenities:** ${topAmenities}\n• **Parking & Pets:** Free/nearby parking is listed on the property page. Need early check-in, late checkout, or pet approval? Connect with a live agent and we'll confirm right away!`,
        recommendations: [],
        quickReplies: [
          "How much for 3 nights?",
          "Cancellation policy",
          "Talk to a live agent",
        ],
        suggestHandoff: /early|late|pet|dog|cat/i.test(lower),
        roomContext,
      };
    }

    return {
      reply:
        "Most of our 500+ verified Superhost homes across the USA, Australia, UK, and Germany feature **contactless self check-in** (3:00 PM check-in / 11:00 AM check-out), fast Wi-Fi, full kitchens, and free or dedicated parking. If you need early check-in, pet-friendly confirmation, or specific accessibility features, I can connect you with our live team right now.",
      recommendations: [],
      quickReplies: [
        "Find stays in Austin",
        "What's the cancellation policy?",
        "Talk to a live agent",
      ],
      suggestHandoff: false,
      roomContext,
    };
  }

  // 5. Cancellation, refund, AirCover, safety, payment
  if (
    /\b(cancel|cancellation|refund|aircover|insurance|safe|safety|payment|pay|card|deposit)\b/i.test(
      lower
    )
  ) {
    return {
      reply:
        "Every booking requires a quick free account and is confirmed instantly with an **80% deposit** (the remaining **20%** is due at check-in, or you can pay 100% upfront). Use promo code **WELCOME10** for 10% off—plus every stay includes **AirCover protection** and **free cancellation up to 48 hours before check-in**. Need help with a deposit or billing question? Our live agent can assist right away.",
      recommendations: [],
      quickReplies: [
        "Browse US stays",
        "Check-in & amenities",
        "Talk to a live agent",
      ],
      suggestHandoff: /refund|charge|dispute/i.test(lower),
      roomContext,
    };
  }

  // 6. City / destination / category search
  const detectedLoc = detectLocation(lower);
  const category = parseCategory(lower);
  const maxPrice = parseMaxPrice(lower);
  const minPrice = parseMinPrice(lower);
  const wantsSearch =
    Boolean(detectedLoc) ||
    category !== "homes" ||
    Boolean(maxPrice) ||
    Boolean(minPrice) ||
    /\b(find|search|show|recommend|suggest|stay|stays|home|homes|place|places|city|cities|where)\b/i.test(
      lower
    );

  if (wantsSearch) {
    const sections = getListingSections({
      category,
      query: detectedLoc ?? undefined,
      maxPrice,
      minPrice,
    });
    const picks = sections
      .flatMap((s) => s.listings)
      .slice(0, 3)
      .map(toRecommendation);

    if (picks.length > 0) {
      const labelParts: string[] = [];
      if (category !== "homes") labelParts.push(category);
      else labelParts.push("stays");
      if (detectedLoc) labelParts.push(`in ${detectedLoc}`);
      if (maxPrice) labelParts.push(`under $${maxPrice}/night`);
      if (minPrice) labelParts.push(`from $${minPrice}/night`);

      return {
        reply: `Here are top-rated **${labelParts.join(" ")}** available right now — click any card to view full details, or let me know your dates and I'll connect you with our live booking team:`,
        recommendations: picks,
        quickReplies: [
          "Show stays under $220",
          "Check-in & cancellation info",
          "Talk to a live agent",
        ],
        suggestHandoff: false,
        roomContext,
      };
    }

    return {
      reply: `I didn't find an exact match for that filter, but we cover 64 major cities across the USA (28 hubs), Australia (12 hubs), United Kingdom (12 hubs: London, Edinburgh, Manchester, Cotswolds, Bath, Cornwall, Lake District, Brighton, Oxford, Liverpool, York, Bristol), and Germany (12 hubs: Berlin, Munich, Hamburg, Frankfurt, Cologne, Dresden, Heidelberg, Black Forest, Stuttgart, Düsseldorf, Leipzig, Bavarian Alps)!`,
      recommendations: [],
      quickReplies: [
        "Stays in London",
        "Stays in Berlin",
        "Stays in Sydney",
        "Stays in Miami",
      ],
      suggestHandoff: true,
      roomContext,
    };
  }

  // 7. Friendly greeting
  if (/^(hi|hello|hey|good morning|good afternoon|good evening|yo|sup)\b/i.test(lower)) {
    if (currentRoom) {
      return {
        reply: `Hi there! 👋 Welcome to **Customer Support**. I see you're checking out **${buildRoomSummary(currentRoom)}**. Ask me anything about pricing, dates, check-in, or amenities—or click **Connect to Live Agent** anytime to chat directly with our team!`,
        recommendations: [],
        quickReplies: [
          "Is this available for my dates?",
          "How much for 3 nights?",
          "Check-in & parking details",
          "Talk to a live agent",
        ],
        suggestHandoff: false,
        roomContext,
      };
    }

    return {
      reply:
        "Hi there! 👋 Welcome to **Customer Support**. I'm your AI booking assistant—I can recommend verified homes, boutique hotels, or experiences across the **USA, Australia, UK, and Germany**, answer pricing & policy questions, or hand you straight over to a live agent anytime. Where are you planning to stay?",
      recommendations: [],
      quickReplies: [
        "Stays in London",
        "Stays in Berlin",
        "Stays in Sydney",
        "Stays in Miami",
      ],
      suggestHandoff: false,
      roomContext,
    };
  }

  // 8. Default helpful response + offer smooth handoff to live agent
  if (currentRoom) {
    return {
      reply: `Got it! Regarding **${currentRoom.fullTitle}** ($${roomPriceUsd}/night in ${currentRoom.city}), I can help with total cost estimates, availability, check-in details, or policies—and if you'd like personalized assistance from a human right now, just tap **Connect to Live Agent** below and our team will jump right in!`,
      recommendations: [],
      quickReplies: [
        "How much for 3 nights?",
        "Cancellation policy",
        "Talk to a live agent",
      ],
      suggestHandoff: true,
      roomContext,
    };
  }

  return {
    reply:
      "Thanks for reaching out! I can help you search stays across 28 major US cities, estimate trip totals, or answer check-in and cancellation questions. If you'd prefer to speak directly with a live Customer Support agent right now, click **Connect to Live Agent** below and I'll pass your message straight to them!",
    recommendations: [],
    quickReplies: [
      "Stays in Los Angeles",
      "Stays in Miami",
      "Cancellation & HavenShield",
      "Talk to a live agent",
    ],
    suggestHandoff: true,
    roomContext,
  };
}

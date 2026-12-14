import { NextRequest, NextResponse } from "next/server";
import { searchUsLocations } from "@/lib/airbnb/listings";
import type { LocationSuggestion } from "@/types/airbnb";

interface NominatimItem {
  place_id: number;
  display_name: string;
  lat: string;
  lon: string;
  type?: string;
  addresstype?: string;
  address?: {
    city?: string;
    town?: string;
    village?: string;
    hamlet?: string;
    county?: string;
    state?: string;
    postcode?: string;
    country_code?: string;
  };
}

const REGION_ICONS = [
  "/sites/airbnb/icons/dest-nairobi.webp",
  "/sites/airbnb/icons/dest-mombasa.webp",
  "/sites/airbnb/icons/dest-nakuru.webp",
  "/sites/airbnb/icons/dest-palmbeach.webp",
  "/sites/airbnb/icons/dest-capetown.webp",
];

async function queryUsGeocoder(q: string): Promise<LocationSuggestion[]> {
  if (q.length < 2) return [];
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 2500);
  try {
    const url = `https://nominatim.openstreetmap.org/search?countrycodes=us,au,gb,de&format=json&addressdetails=1&limit=6&q=${encodeURIComponent(q)}`;
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent": "HavenUSAStays/1.0 (Next.js App)",
        "Accept-Language": "en-US,en;q=0.9",
      },
      next: { revalidate: 3600 },
    });
    if (!res.ok) return [];
    const rows = (await res.json()) as NominatimItem[];
    const seen = new Set<string>();
    const out: LocationSuggestion[] = [];

    rows.forEach((row, idx) => {
      const addr = row.address ?? {};
      const cc = addr.country_code?.toLowerCase();
      const countryName =
        cc === "au"
          ? "Australia"
          : cc === "gb"
            ? "United Kingdom"
            : cc === "de"
              ? "Germany"
              : "United States";
      const postcodePrefix =
        cc === "au"
          ? "AU Postcode"
          : cc === "gb"
            ? "UK Postcode"
            : cc === "de"
              ? "DE PLZ"
              : "US ZIP";
      const locality =
        addr.city ||
        addr.town ||
        addr.village ||
        addr.hamlet ||
        addr.county ||
        row.display_name.split(",")[0]?.trim();
      const state = addr.state || countryName;
      if (!locality) return;

      const label =
        locality.toLowerCase() === state.toLowerCase()
          ? `${state}, ${countryName}`
          : cc === "us" || !cc
            ? `${locality}, ${state}`
            : `${locality}, ${state}, ${countryName}`;
      const key = label.toLowerCase();
      if (seen.has(key)) return;
      seen.add(key);

      out.push({
        id: `geo-${row.place_id}`,
        name: label,
        subtitle: addr.postcode
          ? `${postcodePrefix} ${addr.postcode} · Explore stays & map`
          : `${countryName} · Explore stays & map`,
        query: locality,
        kind: locality.toLowerCase() === state.toLowerCase() ? "state" : "city",
        count: 8,
        lat: Number(row.lat),
        lng: Number(row.lon),
        icon: REGION_ICONS[idx % REGION_ICONS.length],
      });
    });

    return out;
  } catch {
    return [];
  } finally {
    clearTimeout(timeout);
  }
}

export async function GET(request: NextRequest) {
  const q = (request.nextUrl.searchParams.get("q") ?? "").trim();
  const local = searchUsLocations(q);

  if (q.length < 2) {
    return NextResponse.json({ query: q, suggestions: local });
  }

  // Merge curated US hub matches with live 50-state US geocoder results (all 12,000+ US cities/towns/ZIPs)
  const remote = await queryUsGeocoder(q);
  const seen = new Set(local.map((s) => s.name.toLowerCase()));
  const merged: LocationSuggestion[] = [...local];

  for (const item of remote) {
    if (!seen.has(item.name.toLowerCase())) {
      seen.add(item.name.toLowerCase());
      merged.push(item);
    }
    if (merged.length >= 10) break;
  }

  return NextResponse.json({ query: q, suggestions: merged });
}

import { NextRequest, NextResponse } from "next/server";
import {
  countryFromTimezone,
  currencyForCountry,
  detectCountryFromHeaders,
  normalizeCountryFilter,
  type CountryFilter,
} from "@/lib/airbnb/geo";

export async function GET(request: NextRequest) {
  const overrideParam = request.nextUrl.searchParams.get("country");
  if (overrideParam) {
    const country = normalizeCountryFilter(overrideParam);
    return NextResponse.json({
      country,
      detected: country !== "all",
      source: "query",
      currency: currencyForCountry(country),
    });
  }

  const headerGeo = detectCountryFromHeaders(request.headers);
  if (headerGeo.country) {
    return NextResponse.json({
      country: headerGeo.country,
      rawIso: headerGeo.rawIso,
      detected: true,
      source: headerGeo.source,
      currency: currencyForCountry(headerGeo.country),
    });
  }

  const tz = request.nextUrl.searchParams.get("tz");
  const tzCountry = countryFromTimezone(tz);
  if (tzCountry) {
    return NextResponse.json({
      country: tzCountry,
      rawIso: null,
      detected: true,
      source: "timezone",
      currency: currencyForCountry(tzCountry),
    });
  }

  const fallback: CountryFilter = "all";
  return NextResponse.json({
    country: fallback,
    rawIso: headerGeo.rawIso,
    detected: false,
    source: "default",
    currency: currencyForCountry(fallback),
  });
}

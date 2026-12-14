import type { CurrencyOption } from "@/types/airbnb";

export type CountryFilter = "all" | "USA" | "Australia" | "UK" | "Germany";

export const SUPPORTED_COUNTRIES: {
  id: CountryFilter;
  label: string;
  shortLabel: string;
}[] = [
  { id: "all", label: "All destinations", shortLabel: "All" },
  { id: "USA", label: "United States", shortLabel: "USA" },
  { id: "Australia", label: "Australia", shortLabel: "Australia" },
  { id: "UK", label: "United Kingdom", shortLabel: "UK" },
  { id: "Germany", label: "Germany", shortLabel: "Germany" },
];

export function normalizeCountryFilter(raw?: string | null): CountryFilter {
  const v = (raw ?? "").trim().toLowerCase();
  if (!v || v === "all") return "all";
  if (v === "us" || v === "usa" || v === "united states") return "USA";
  if (v === "au" || v === "aus" || v === "australia") return "Australia";
  if (
    v === "gb" ||
    v === "uk" ||
    v === "united kingdom" ||
    v === "england" ||
    v === "scotland" ||
    v === "wales"
  ) {
    return "UK";
  }
  if (v === "de" || v === "deu" || v === "germany" || v === "deutschland") {
    return "Germany";
  }
  return "all";
}

export function countryFromIsoCode(isoCode?: string | null): CountryFilter | null {
  const code = (isoCode ?? "").trim().toUpperCase();
  if (code === "US") return "USA";
  if (code === "AU") return "Australia";
  if (code === "GB" || code === "UK") return "UK";
  if (code === "DE") return "Germany";
  return null;
}

const US_TIMEZONE_PREFIXES = [
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "America/Phoenix",
  "America/Anchorage",
  "America/Detroit",
  "America/Boise",
  "America/Juneau",
  "America/Nome",
  "America/Sitka",
  "America/Yakutat",
  "America/Adak",
  "America/Indiana/",
  "America/Kentucky/",
  "America/North_Dakota/",
  "America/Menominee",
  "Pacific/Honolulu",
  "US/",
];

export function countryFromTimezone(tz?: string | null): CountryFilter | null {
  const zone = (tz ?? "").trim();
  if (!zone) return null;
  if (US_TIMEZONE_PREFIXES.some((p) => zone === p || zone.startsWith(p))) {
    return "USA";
  }
  if (zone.startsWith("Australia/")) return "Australia";
  if (zone === "Europe/London" || zone === "Europe/Belfast" || zone === "GB") {
    return "UK";
  }
  if (zone === "Europe/Berlin" || zone === "Europe/Busingen") {
    return "Germany";
  }
  return null;
}

export function detectCountryFromHeaders(headerStore: {
  get(name: string): string | null;
}): {
  country: CountryFilter | null;
  rawIso: string | null;
  source: "vercel" | "cloudflare" | "header" | "none";
} {
  const vercelIso = headerStore.get("x-vercel-ip-country");
  if (vercelIso) {
    return {
      country: countryFromIsoCode(vercelIso),
      rawIso: vercelIso.toUpperCase(),
      source: "vercel",
    };
  }

  const cfIso = headerStore.get("cf-ipcountry");
  if (cfIso) {
    return {
      country: countryFromIsoCode(cfIso),
      rawIso: cfIso.toUpperCase(),
      source: "cloudflare",
    };
  }

  const customIso =
    headerStore.get("x-country-code") || headerStore.get("x-geo-country");
  if (customIso) {
    return {
      country: countryFromIsoCode(customIso),
      rawIso: customIso.toUpperCase(),
      source: "header",
    };
  }

  return { country: null, rawIso: null, source: "none" };
}

export function currencyForCountry(
  country: CountryFilter
): CurrencyOption["code"] {
  if (country === "Australia") return "AUD";
  if (country === "UK") return "GBP";
  if (country === "Germany") return "EUR";
  return "USD";
}

export function countryDisplayLabel(country: CountryFilter): string {
  switch (country) {
    case "USA":
      return "United States";
    case "Australia":
      return "Australia";
    case "UK":
      return "United Kingdom";
    case "Germany":
      return "Germany";
    default:
      return "USA, Australia, UK & Germany";
  }
}

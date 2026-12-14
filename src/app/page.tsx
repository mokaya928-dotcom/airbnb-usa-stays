import { headers } from "next/headers";
import { AirbnbHomePage } from "@/components/sites/airbnb/AirbnbHomePage";
import {
  detectCountryFromHeaders,
  normalizeCountryFilter,
  type CountryFilter,
} from "@/lib/airbnb/geo";
import { getListingSections } from "@/lib/airbnb/listings";

interface HomeProps {
  searchParams?: Promise<{ country?: string | string[] }>;
}

export default async function Home({ searchParams }: HomeProps) {
  const resolvedParams = searchParams ? await searchParams : {};
  const rawCountryParam = Array.isArray(resolvedParams.country)
    ? resolvedParams.country[0]
    : resolvedParams.country;

  const headerStore = await headers();
  const headerGeo = detectCountryFromHeaders(headerStore);

  let initialCountry: CountryFilter = "all";
  const detectedCountry: CountryFilter | null = headerGeo.country;

  if (rawCountryParam) {
    initialCountry = normalizeCountryFilter(rawCountryParam);
  } else if (headerGeo.country) {
    initialCountry = headerGeo.country;
  }

  const initialSections = getListingSections({
    country: initialCountry,
    perSectionLimit: 12,
  });

  return (
    <AirbnbHomePage
      initialSections={initialSections}
      initialCountry={initialCountry}
      detectedCountry={detectedCountry}
      hasExplicitCountryParam={Boolean(rawCountryParam)}
    />
  );
}

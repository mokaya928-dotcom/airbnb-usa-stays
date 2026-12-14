"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { List, Map as MapIcon, SlidersHorizontal } from "lucide-react";
import { AirbnbHeader, type SearchState } from "./AirbnbHeader";
import { ListingCarousel } from "./ListingCarousel";
import { ListingCard } from "./ListingCard";
import { AirbnbMap } from "./AirbnbMap";
import { AirbnbFooter } from "./AirbnbFooter";
import { MobileBottomNav } from "./MobileBottomNav";
import {
  AuthModal,
  BecomeHostModal,
  LanguageCurrencyModal,
} from "./AirbnbModals";
import {
  DEFAULT_FILTERS,
  FiltersModal,
  countActiveFilters,
  type ListingFilters,
} from "./FiltersModal";
import { useAirbnbStore } from "./AirbnbStoreProvider";
import { CURRENCIES } from "@/lib/airbnb/currency";
import {
  SUPPORTED_COUNTRIES,
  countryDisplayLabel,
  currencyForCountry,
  type CountryFilter,
} from "@/lib/airbnb/geo";
import type { MapBounds } from "@/lib/airbnb/listings";
import type {
  ListingSection,
  NavCategoryId,
} from "@/types/airbnb";

const INITIAL_SEARCH: SearchState = {
  destination: "",
  checkIn: null,
  checkOut: null,
  flexibility: "Exact dates",
  guests: { adults: 0, children: 0, infants: 0, pets: 0 },
};

interface AirbnbHomePageProps {
  initialSections: ListingSection[];
  initialCountry?: CountryFilter;
  detectedCountry?: CountryFilter | null;
  hasExplicitCountryParam?: boolean;
}

export function AirbnbHomePage({
  initialSections,
  initialCountry = "all",
  detectedCountry: serverDetectedCountry = null,
  hasExplicitCountryParam = false,
}: AirbnbHomePageProps) {
  const {
    currency,
    setCurrency,
    wishlistedItems,
    wishlistedIds,
    toggleWishlist: toggleWishlistItem,
  } = useAirbnbStore();

  const [activeCategory, setActiveCategory] = useState<NavCategoryId>("all");
  const [activeCountry, setActiveCountry] = useState<CountryFilter>(initialCountry);
  const [detectedCountry, setDetectedCountry] = useState<CountryFilter | null>(
    serverDetectedCountry
  );
  const [search, setSearch] = useState<SearchState>(INITIAL_SEARCH);
  const [appliedQuery, setAppliedQuery] = useState("");
  const [appliedCoords, setAppliedCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [mapBounds, setMapBounds] = useState<MapBounds | null>(null);
  const [filters, setFilters] = useState<ListingFilters>(DEFAULT_FILTERS);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [mapVisibleCount, setMapVisibleCount] = useState(24);
  const [hoveredListingId, setHoveredListingId] = useState<string | null>(null);

  const [visibleSections, setVisibleSections] =
    useState<ListingSection[]>(initialSections);
  const [isLoadingListings, setIsLoadingListings] = useState(false);
  const [listingsError, setListingsError] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);
  const [mobileTab, setMobileTab] = useState<"explore" | "wishlists">("explore");

  const [authOpen, setAuthOpen] = useState(false);
  const [currencyOpen, setCurrencyOpen] = useState(false);
  const [hostOpen, setHostOpen] = useState(false);

  const hasMountedRef = useRef(false);
  const userChangedCountryRef = useRef(hasExplicitCountryParam);
  const activeFilterCount = countActiveFilters(filters);

  // Client-side geo fallback (for local dev or proxies without CDN IP country headers)
  useEffect(() => {
    if (serverDetectedCountry) {
      // Auto-match currency to server-detected visitor location if user hasn't explicitly chosen one
      try {
        const stored = window.localStorage.getItem("airbnb_usa_clone_store_v1");
        if (!stored) {
          const code = currencyForCountry(serverDetectedCountry);
          const match = CURRENCIES.find((c) => c.code === code);
          if (match) setCurrency(match);
        }
      } catch {}
      return;
    }

    if (userChangedCountryRef.current) return;

    let cancelled = false;
    async function detectVisitorLocation() {
      try {
        const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
        const res = await fetch(`/api/geo?tz=${encodeURIComponent(tz)}`);
        if (!res.ok || cancelled) return;
        const data = (await res.json()) as {
          country?: CountryFilter;
          detected?: boolean;
        };
        if (
          cancelled ||
          userChangedCountryRef.current ||
          !data.detected ||
          !data.country ||
          data.country === "all"
        ) {
          return;
        }
        setDetectedCountry(data.country);
        setActiveCountry(data.country);
        try {
          const stored = window.localStorage.getItem("airbnb_usa_clone_store_v1");
          if (!stored) {
            const code = currencyForCountry(data.country);
            const match = CURRENCIES.find((c) => c.code === code);
            if (match) setCurrency(match);
          }
        } catch {}
      } catch {
        // ignore geo detection errors
      }
    }
    void detectVisitorLocation();
    return () => {
      cancelled = true;
    };
  }, [serverDetectedCountry, setCurrency]);

  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }

    const controller = new AbortController();

    async function loadFilteredListings() {
      setIsLoadingListings(true);
      setListingsError(null);

      try {
        const params = new URLSearchParams();
        if (activeCategory !== "all") {
          params.set("category", activeCategory);
        }
        if (activeCountry !== "all") {
          params.set("country", activeCountry);
        }
        if (appliedQuery) {
          params.set("q", appliedQuery);
        }
        if (appliedCoords) {
          params.set("lat", String(appliedCoords.lat));
          params.set("lng", String(appliedCoords.lng));
        }
        if (mapBounds) {
          params.set("north", String(mapBounds.north));
          params.set("south", String(mapBounds.south));
          params.set("east", String(mapBounds.east));
          params.set("west", String(mapBounds.west));
        }
        if (filters.minPrice > 0) params.set("minPrice", String(filters.minPrice));
        if (filters.maxPrice < 10000) params.set("maxPrice", String(filters.maxPrice));
        if (filters.bedrooms > 0) params.set("bedrooms", String(filters.bedrooms));
        if (filters.beds > 0) params.set("beds", String(filters.beds));
        if (filters.baths > 0) params.set("baths", String(filters.baths));
        if (filters.guestFavoriteOnly) params.set("guestFavorite", "true");
        if (filters.propertyType) params.set("propertyType", filters.propertyType);
        if (filters.amenities.length > 0) {
          params.set("amenities", filters.amenities.join(","));
        }

        const qs = params.toString();
        const response = await fetch(
          qs ? `/api/listings?${qs}` : "/api/listings",
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`);
        }

        const data = (await response.json()) as { sections: ListingSection[] };
        setVisibleSections(data.sections);
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }
        setListingsError("Could not refresh listings. Please try again.");
      } finally {
        if (!controller.signal.aborted) {
          setIsLoadingListings(false);
        }
      }
    }

    void loadFilteredListings();

    return () => controller.abort();
  }, [activeCategory, activeCountry, appliedQuery, appliedCoords, mapBounds, filters, reloadNonce]);

  const toggleWishlistById = (id: string) => {
    const found =
      visibleSections.flatMap((s) => s.listings).find((l) => l.id === id) ??
      initialSections.flatMap((s) => s.listings).find((l) => l.id === id) ??
      wishlistedItems[id];
    if (found) toggleWishlistItem(found);
  };

  const handleResetAll = () => {
    userChangedCountryRef.current = true;
    setActiveCategory("all");
    setActiveCountry("all");
    setSearch(INITIAL_SEARCH);
    setAppliedQuery("");
    setAppliedCoords(null);
    setMapBounds(null);
    setFilters(DEFAULT_FILTERS);
    setShowMap(false);
    setMobileTab("explore");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSelectCountry = (next: CountryFilter) => {
    userChangedCountryRef.current = true;
    setActiveCountry(next);
    setMapBounds(null);
    setAppliedQuery("");
    setAppliedCoords(null);
    setSearch((s) => ({ ...s, destination: "" }));
  };

  const handleExecuteSearch = (override?: { query: string; lat?: number; lng?: number }) => {
    const q = (override ? override.query : search.destination).trim();
    setMapBounds(null);
    if (q) {
      userChangedCountryRef.current = true;
      setActiveCountry("all");
    }
    setAppliedQuery(q);
    setAppliedCoords(
      override && typeof override.lat === "number" && typeof override.lng === "number"
        ? { lat: override.lat, lng: override.lng }
        : null
    );
    setMobileTab("explore");
    if (q) {
      setShowMap(true);
    }
  };

  const wishlistedListings = useMemo(
    () => Object.values(wishlistedItems),
    [wishlistedItems]
  );

  const flatVisibleListings = useMemo(
    () => visibleSections.flatMap((s) => s.listings),
    [visibleSections]
  );

  const totalMatchingHomes = useMemo(
    () =>
      visibleSections.reduce(
        (sum, s) => sum + (s.totalCount ?? s.listings.length),
        0
      ),
    [visibleSections]
  );

  const mapPaginatedListings = useMemo(
    () => flatVisibleListings.slice(0, mapVisibleCount),
    [flatVisibleListings, mapVisibleCount]
  );

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#222222]">
      <AirbnbHeader
        activeCategory={activeCategory}
        onSelectCategory={(cat) => {
          setActiveCategory(cat);
          setMobileTab("explore");
        }}
        search={search}
        onUpdateSearch={setSearch}
        onExecuteSearch={handleExecuteSearch}
        onOpenAuth={() => setAuthOpen(true)}
        onOpenCurrency={() => setCurrencyOpen(true)}
        onOpenHost={() => setHostOpen(true)}
        onResetAll={handleResetAll}
      />

      {/* ================= SPLIT-SCREEN USA MAP + LISTINGS VIEW ================= */}
      {showMap && mobileTab !== "wishlists" ? (
        <main className="flex-1 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_44%] xl:grid-cols-[minmax(0,1fr)_46%] min-h-[calc(100vh-140px)]">
            {/* Left Scrollable Results Column */}
            <div className="px-6 min-[950px]:px-8 py-6">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <div>
                  <h1 className="text-[15px] font-semibold text-[#222222]">
                    {totalMatchingHomes.toLocaleString()}{" "}
                    {activeCountry === "all"
                      ? "verified"
                      : countryDisplayLabel(activeCountry)}{" "}
                    stay{totalMatchingHomes === 1 ? "" : "s"}
                    {appliedQuery ? ` in ${appliedQuery}` : ""}
                    {mapBounds ? " in map area" : ""}
                  </h1>
                  <p className="text-[13px] text-[#6A6A6A]">
                    Hover a listing to highlight it on the map, or click any price pin.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <div
                    role="group"
                    aria-label="Filter by country"
                    className="inline-flex flex-wrap items-center p-1 rounded-full bg-[#F7F7F7] border border-[#EBEBEB]"
                  >
                    {SUPPORTED_COUNTRIES.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleSelectCountry(opt.id)}
                        className={`px-3 py-1 rounded-full text-[12px] font-semibold transition-all cursor-pointer ${
                          activeCountry === opt.id
                            ? "bg-[#222222] text-white shadow-xs"
                            : "text-[#6A6A6A] hover:text-[#222222]"
                        }`}
                      >
                        {opt.shortLabel}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setFiltersOpen(true)}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-[12px] border text-[13px] font-semibold transition-colors cursor-pointer ${
                      activeFilterCount > 0
                        ? "border-[#222222] bg-[#F7F7F7]"
                        : "border-[#DDDDDD] hover:border-[#222222]"
                    }`}
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    <span>Filters</span>
                    {activeFilterCount > 0 && (
                      <span className="w-5 h-5 rounded-full bg-[#222222] text-white text-[11px] flex items-center justify-center">
                        {activeFilterCount}
                      </span>
                    )}
                  </button>
                  {(appliedQuery || mapBounds || activeFilterCount > 0 || activeCountry !== "all") && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveCountry("all");
                        setAppliedQuery("");
                        setAppliedCoords(null);
                        setMapBounds(null);
                        setFilters(DEFAULT_FILTERS);
                        setSearch((s) => ({ ...s, destination: "" }));
                      }}
                      className="text-[13px] font-semibold underline text-[#222222] cursor-pointer"
                    >
                      Reset
                    </button>
                  )}
                </div>
              </div>

              {/* Mobile inline map */}
              <div className="lg:hidden h-[360px] rounded-[16px] overflow-hidden border border-[#EBEBEB] mb-6">
                <AirbnbMap
                  listings={mapPaginatedListings}
                  currency={currency}
                  hoveredId={hoveredListingId}
                  wishlistedIds={wishlistedIds}
                  onToggleWishlist={toggleWishlistById}
                  onSearchArea={(b) => setMapBounds(b)}
                />
              </div>

              {flatVisibleListings.length > 0 ? (
                <div className="pb-16">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-7">
                    {mapPaginatedListings.map((listing) => (
                      <div
                        key={listing.id}
                        onMouseEnter={() => setHoveredListingId(listing.id)}
                        onMouseLeave={() => setHoveredListingId(null)}
                      >
                        <ListingCard
                          listing={listing}
                          currency={currency}
                          isWishlisted={wishlistedIds.has(listing.id)}
                          onToggleWishlist={toggleWishlistById}
                        />
                      </div>
                    ))}
                  </div>
                  {mapVisibleCount < flatVisibleListings.length && (
                    <div className="mt-8 flex justify-center">
                      <button
                        type="button"
                        onClick={() => setMapVisibleCount((n) => n + 24)}
                        className="px-6 py-3 rounded-[10px] bg-[#222222] hover:bg-black text-white text-[14px] font-semibold cursor-pointer"
                      >
                        Load more stays ({flatVisibleListings.length - mapVisibleCount} more loaded)
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="py-16 text-center">
                  <h2 className="text-[18px] font-semibold text-[#222222] mb-2">
                    No places match these filters
                  </h2>
                  <p className="text-[14px] text-[#6A6A6A] mb-5">
                    Try adjusting your price range, rooms, or zooming out on the map.
                  </p>
                  <button
                    type="button"
                    onClick={handleResetAll}
                    className="px-5 py-2.5 rounded-[8px] border border-[#222222] text-[14px] font-semibold cursor-pointer"
                  >
                    Clear all filters
                  </button>
                </div>
              )}
            </div>

            {/* Right Sticky Interactive Map Column (Desktop) */}
            <div className="hidden lg:block sticky top-[96px] h-[calc(100vh-96px)] border-l border-[#EBEBEB]">
              <AirbnbMap
                listings={mapPaginatedListings}
                currency={currency}
                hoveredId={hoveredListingId}
                wishlistedIds={wishlistedIds}
                onToggleWishlist={toggleWishlistById}
                onSearchArea={(b) => setMapBounds(b)}
              />
            </div>
          </div>
        </main>
      ) : (
        /* ================= DEFAULT CAROUSELS HOMEPAGE VIEW ================= */
        <main
          aria-busy={isLoadingListings}
          className="flex-1 w-full pt-5 min-[744px]:pt-6 pb-6 space-y-8 min-[744px]:space-y-9"
        >
          {/* Compact Utility Filter Bar */}
          {mobileTab !== "wishlists" && (
            <div className="px-6 min-[950px]:px-10 min-[1200px]:px-12 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <div
                  role="group"
                  aria-label="Filter by country"
                  className="inline-flex flex-wrap items-center p-1 rounded-full bg-[#F7F7F7] border border-[#EBEBEB]"
                >
                  {SUPPORTED_COUNTRIES.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleSelectCountry(opt.id)}
                      className={`px-3.5 py-1.5 rounded-full text-[13px] font-semibold transition-all cursor-pointer ${
                        activeCountry === opt.id
                          ? "bg-[#222222] text-white shadow-xs"
                          : "text-[#6A6A6A] hover:text-[#222222]"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                <div className="text-[13px] text-[#6A6A6A]">
                  {appliedQuery ? (
                    <>
                      Showing{" "}
                      <span className="font-semibold text-[#222222]">
                        {totalMatchingHomes.toLocaleString()}
                      </span>{" "}
                      stays for{" "}
                      <span className="font-semibold text-[#222222]">
                        &ldquo;{appliedQuery}&rdquo;
                      </span>
                    </>
                  ) : activeFilterCount > 0 ? (
                    <>
                      Filtered to{" "}
                      <span className="font-semibold text-[#222222]">
                        {totalMatchingHomes.toLocaleString()}
                      </span>{" "}
                      matching{" "}
                      {activeCountry === "all"
                        ? ""
                        : countryDisplayLabel(activeCountry)}{" "}
                      stays
                    </>
                  ) : (
                    <>
                      Explore{" "}
                      <span className="font-semibold text-[#222222]">
                        {totalMatchingHomes.toLocaleString()}
                      </span>{" "}
                      top-rated {countryDisplayLabel(activeCountry)} stays
                      {detectedCountry && detectedCountry === activeCountry
                        ? " (auto-matched to your location)"
                        : ""}{" "}
                      · All fees included
                    </>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                {(appliedQuery || activeFilterCount > 0 || activeCountry !== "all") && (
                  <button
                    type="button"
                    onClick={handleResetAll}
                    className="text-[13px] font-semibold underline text-[#222222] cursor-pointer"
                  >
                    Clear all
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setFiltersOpen(true)}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-[12px] border text-[13px] font-semibold transition-colors cursor-pointer ${
                    activeFilterCount > 0
                      ? "border-[#222222] bg-[#F7F7F7]"
                      : "border-[#DDDDDD] hover:border-[#222222]"
                  }`}
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>Filters</span>
                  {activeFilterCount > 0 && (
                    <span className="w-5 h-5 rounded-full bg-[#222222] text-white text-[11px] flex items-center justify-center">
                      {activeFilterCount}
                    </span>
                  )}
                </button>
              </div>
            </div>
          )}

          {listingsError && (
            <div className="px-6 min-[950px]:px-10 min-[1200px]:px-12 flex items-center justify-between gap-4">
              <p className="text-[14px] text-[#C13515]">{listingsError}</p>
              <button
                type="button"
                onClick={() => setReloadNonce((n) => n + 1)}
                className="text-[14px] font-semibold underline text-[#222222] cursor-pointer"
              >
                Retry
              </button>
            </div>
          )}

          {/* Mobile Wishlists View */}
          {mobileTab === "wishlists" ? (
            <section className="px-6">
              <h1 className="text-[26px] font-semibold text-[#222222] mb-4">Wishlists</h1>
              {wishlistedListings.length === 0 ? (
                <div className="py-12 text-center">
                  <p className="text-[16px] font-semibold text-[#222222] mb-1">
                    No saved stays yet
                  </p>
                  <p className="text-[14px] text-[#6A6A6A] mb-5">
                    Tap the heart icon on any listing to save it here.
                  </p>
                  <button
                    type="button"
                    onClick={() => setMobileTab("explore")}
                    className="px-5 py-2.5 rounded-[8px] bg-[#222222] text-white text-[14px] font-semibold"
                  >
                    Start exploring
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-4">
                  {wishlistedListings.map((listing) => (
                    <ListingCard
                      key={listing.id}
                      listing={listing}
                      currency={currency}
                      isWishlisted={true}
                      onToggleWishlist={toggleWishlistById}
                    />
                  ))}
                </div>
              )}
            </section>
          ) : visibleSections.length > 0 ? (
            visibleSections.map((section) => (
              <ListingCarousel
                key={section.id}
                section={section}
                currency={currency}
                wishlistedIds={wishlistedIds}
                onToggleWishlist={toggleWishlistById}
              />
            ))
          ) : (
            <div className="px-6 min-[950px]:px-10 min-[1200px]:px-12 py-16 text-center">
              <h2 className="text-[20px] font-semibold text-[#222222] mb-2">
                No exact matches found
              </h2>
              <p className="text-[14px] text-[#6A6A6A] mb-6">
                Try adjusting your filters or searching another city across the USA, Australia, UK, or Germany.
              </p>
              <button
                type="button"
                onClick={handleResetAll}
                className="px-5 py-2.5 rounded-[8px] border border-[#222222] text-[14px] font-semibold text-[#222222] hover:bg-[#F7F7F7] cursor-pointer"
              >
                Show all stays
              </button>
            </div>
          )}
        </main>
      )}

      {/* Iconic Airbnb Floating "Show map" / "Show list" Pill Button */}
      {mobileTab !== "wishlists" && (
        <div className="fixed bottom-[82px] min-[744px]:bottom-10 left-1/2 -translate-x-1/2 z-[600]">
          <button
            type="button"
            onClick={() => setShowMap((v) => !v)}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#222222] hover:bg-[#000000] text-white text-[14px] font-semibold shadow-[0_6px_20px_rgba(0,0,0,0.28)] hover:scale-[1.03] active:scale-[0.98] transition-all cursor-pointer"
          >
            {showMap ? (
              <>
                <span>Show list</span>
                <List className="w-4 h-4" />
              </>
            ) : (
              <>
                <span>Show map</span>
                <MapIcon className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      )}

      <AirbnbFooter
        currency={currency}
        onOpenCurrency={() => setCurrencyOpen(true)}
      />

      <MobileBottomNav
        activeTab={mobileTab}
        wishlistCount={wishlistedIds.size}
        onSelectExplore={() => setMobileTab("explore")}
        onSelectWishlists={() => setMobileTab("wishlists")}
        onOpenAuth={() => setAuthOpen(true)}
      />

      <FiltersModal
        open={filtersOpen}
        filters={filters}
        matchCount={flatVisibleListings.length}
        onApply={setFilters}
        onClose={() => setFiltersOpen(false)}
      />
      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
      <LanguageCurrencyModal
        open={currencyOpen}
        currency={currency}
        onSelectCurrency={setCurrency}
        onClose={() => setCurrencyOpen(false)}
      />
      <BecomeHostModal open={hostOpen} onClose={() => setHostOpen(false)} />
    </div>
  );
}

"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronLeft, Map as MapIcon } from "lucide-react";
import {
  AirbnbLogo,
  HamburgerIcon,
  ProfileIcon,
  SearchIcon,
} from "./icons";
import { ListingCard } from "./ListingCard";
import { AirbnbMap } from "./AirbnbMap";
import { AirbnbFooter } from "./AirbnbFooter";
import {
  AuthModal,
  BecomeHostModal,
  LanguageCurrencyModal,
} from "./AirbnbModals";
import { COMPACT_SEARCH_ICON } from "@/data/airbnb/catalog";
import { CURRENCIES } from "@/lib/airbnb/currency";
import type { CurrencyOption, ListingSection } from "@/types/airbnb";

interface CollectionPageProps {
  section: ListingSection;
}

type SortKey = "recommended" | "guest-favorite" | "price-asc" | "price-desc" | "rating";

export function CollectionPage({ section }: CollectionPageProps) {
  const [currency, setCurrency] = useState<CurrencyOption>(CURRENCIES[0]);
  const [sort, setSort] = useState<SortKey>("recommended");
  const [visibleCount, setVisibleCount] = useState(24);
  const [showMap, setShowMap] = useState(true);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [wishlistedIds, setWishlistedIds] = useState<Set<string>>(() => new Set());
  const [authOpen, setAuthOpen] = useState(false);
  const [currencyOpen, setCurrencyOpen] = useState(false);
  const [hostOpen, setHostOpen] = useState(false);

  const toggleWishlist = (id: string) => {
    setWishlistedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const displayedListings = useMemo(() => {
    const items = [...section.listings];
    if (sort === "guest-favorite") {
      return items.filter((l) => l.isGuestFavorite);
    }
    if (sort === "price-asc") {
      return items.sort((a, b) => a.priceKes - b.priceKes);
    }
    if (sort === "price-desc") {
      return items.sort((a, b) => b.priceKes - a.priceKes);
    }
    if (sort === "rating") {
      return items.sort((a, b) => parseFloat(b.rating) - parseFloat(a.rating));
    }
    return items;
  }, [section.listings, sort]);

  const paginatedListings = useMemo(
    () => displayedListings.slice(0, visibleCount),
    [displayedListings, visibleCount]
  );

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#222222]">
      <header className="sticky top-0 z-40 bg-white border-b border-[#EBEBEB]">
        <div className="w-full px-6 min-[950px]:px-10 min-[1200px]:px-12 h-[80px] flex items-center justify-between gap-4">
          <Link href="/" aria-label="HavenUSA Stays homepage" className="text-[#FF385C] shrink-0">
            <AirbnbLogo className="w-[102px] h-[32px]" />
          </Link>

          <Link
            href="/"
            className="hidden md:inline-flex items-center h-[48px] bg-white border border-[#DDDDDD] rounded-full shadow-[0_1px_2px_rgba(0,0,0,0.08),0_4px_12px_rgba(0,0,0,0.05)] pl-2 pr-2"
          >
            <span className="flex items-center gap-2 pl-2 pr-4 text-[14px] font-medium text-[#222222]">
              <img
                src={COMPACT_SEARCH_ICON}
                alt=""
                className="w-7 h-7 object-contain scale-[1.45]"
              />
              {section.heading}
            </span>
            <span className="h-6 w-[1px] bg-[#DDDDDD]" />
            <span className="px-4 text-[14px] font-medium text-[#222222]">Anytime</span>
            <span className="w-8 h-8 rounded-full bg-[#FF385C] text-white flex items-center justify-center">
              <SearchIcon className="w-3 h-3" strokeWidth={5.3} />
            </span>
          </Link>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setHostOpen(true)}
              className="hidden lg:inline-flex items-center px-3.5 py-2 rounded-full text-[14px] font-medium hover:bg-[#F2F2F2] cursor-pointer"
            >
              Become a host
            </button>
            <button
              type="button"
              onClick={() => setAuthOpen(true)}
              aria-label="Log in or sign up"
              className="w-10 h-10 rounded-full bg-[#F2F2F2] hover:bg-[#EBEBEB] flex items-center justify-center cursor-pointer"
            >
              <ProfileIcon className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => setCurrencyOpen(true)}
              aria-label="Languages and currency"
              className="w-10 h-10 rounded-full bg-[#F2F2F2] hover:bg-[#EBEBEB] flex items-center justify-center cursor-pointer"
            >
              <HamburgerIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full px-6 min-[950px]:px-10 min-[1200px]:px-12 py-8">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#6A6A6A] hover:text-[#222222] mb-4"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Back to Explore</span>
        </Link>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <h1 className="text-[28px] font-semibold tracking-[-0.015em] text-[#222222]">
              {section.heading}
            </h1>
            <p className="text-[14px] text-[#6A6A6A] mt-1">
              {displayedListings.length} stay{displayedListings.length === 1 ? "" : "s"} available · Prices include all fees
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: "recommended", label: "Featured high-rate houses" },
                { id: "price-desc", label: "Rate: High to low" },
                { id: "rating", label: "Top rated" },
                { id: "guest-favorite", label: "Guest favorites" },
                { id: "price-asc", label: "Rate: Low to high" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSort(opt.id)}
                className={`px-4 py-2 rounded-full text-[13px] font-medium transition-colors cursor-pointer ${
                  sort === opt.id
                    ? "bg-[#222222] text-white"
                    : "border border-[#DDDDDD] text-[#222222] hover:border-[#222222]"
                }`}
              >
                {opt.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setShowMap((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[13px] font-medium transition-colors cursor-pointer ${
                showMap
                  ? "bg-[#FF385C] text-white"
                  : "border border-[#DDDDDD] text-[#222222] hover:border-[#222222]"
              }`}
            >
              <MapIcon className="w-3.5 h-3.5" />
              <span>{showMap ? "Hide map" : "Show map"}</span>
            </button>
          </div>
        </div>

        {showMap ? (
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_44%] gap-6 items-start">
            <div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-7">
                {paginatedListings.map((listing) => (
                  <div
                    key={listing.id}
                    onMouseEnter={() => setHoveredId(listing.id)}
                    onMouseLeave={() => setHoveredId(null)}
                  >
                    <ListingCard
                      listing={listing}
                      currency={currency}
                      isWishlisted={wishlistedIds.has(listing.id)}
                      onToggleWishlist={toggleWishlist}
                    />
                  </div>
                ))}
              </div>
              {visibleCount < displayedListings.length && (
                <div className="mt-8 flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((n) => n + 24)}
                    className="px-6 py-3 rounded-[10px] bg-[#222222] hover:bg-black text-white text-[14px] font-semibold cursor-pointer"
                  >
                    Show more ({displayedListings.length - visibleCount} remaining)
                  </button>
                  <button
                    type="button"
                    onClick={() => setVisibleCount(displayedListings.length)}
                    className="px-5 py-3 rounded-[10px] border border-[#222222] text-[#222222] hover:bg-[#F7F7F7] text-[14px] font-semibold cursor-pointer"
                  >
                    Show all {displayedListings.length}
                  </button>
                </div>
              )}
            </div>
            <div className="h-[400px] lg:h-[640px] lg:sticky lg:top-[104px] rounded-[16px] overflow-hidden border border-[#EBEBEB]">
              <AirbnbMap
                listings={paginatedListings}
                currency={currency}
                hoveredId={hoveredId}
                wishlistedIds={wishlistedIds}
                onToggleWishlist={toggleWishlist}
              />
            </div>
          </div>
        ) : (
          <div>
            <div className="grid grid-cols-2 min-[744px]:grid-cols-3 min-[950px]:grid-cols-4 min-[1280px]:grid-cols-5 gap-x-5 gap-y-8">
              {paginatedListings.map((listing) => (
                <ListingCard
                  key={listing.id}
                  listing={listing}
                  currency={currency}
                  isWishlisted={wishlistedIds.has(listing.id)}
                  onToggleWishlist={toggleWishlist}
                />
              ))}
            </div>
            {visibleCount < displayedListings.length && (
              <div className="mt-10 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setVisibleCount((n) => n + 30)}
                  className="px-6 py-3 rounded-[10px] bg-[#222222] hover:bg-black text-white text-[14px] font-semibold cursor-pointer"
                >
                  Show more ({displayedListings.length - visibleCount} remaining)
                </button>
                <button
                  type="button"
                  onClick={() => setVisibleCount(displayedListings.length)}
                  className="px-5 py-3 rounded-[10px] border border-[#222222] text-[#222222] hover:bg-[#F7F7F7] text-[14px] font-semibold cursor-pointer"
                >
                  Show all {displayedListings.length}
                </button>
              </div>
            )}
          </div>
        )}
      </main>

      <AirbnbFooter
        currency={currency}
        onOpenCurrency={() => setCurrencyOpen(true)}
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

"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRightIcon, ChevronLeftIcon, ChevronRightIcon } from "./icons";
import { ListingCard } from "./ListingCard";
import type { CurrencyOption, ListingSection } from "@/types/airbnb";

interface ListingCarouselProps {
  section: ListingSection;
  currency: CurrencyOption;
  wishlistedIds: Set<string>;
  onToggleWishlist: (id: string) => void;
}

export function ListingCarousel({
  section,
  currency,
  wishlistedIds,
  onToggleWishlist,
}: ListingCarouselProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  const updateScrollButtons = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft < el.scrollWidth - el.clientWidth - 4);
  }, []);

  useEffect(() => {
    updateScrollButtons();
    window.addEventListener("resize", updateScrollButtons);
    return () => window.removeEventListener("resize", updateScrollButtons);
  }, [updateScrollButtons, section.listings.length]);

  const scrollByPage = (dir: -1 | 1) => {
    const el = scrollRef.current;
    if (!el) return;
    const distance = Math.max(300, Math.round(el.clientWidth * 0.85));
    el.scrollBy({ left: dir * distance, behavior: "smooth" });
  };

  // Pick up to 3 preview photos for the fanned "See all" card
  const previewPhotos = section.listings.slice(0, 3).map((l) => l.image);
  const totalInSection = section.totalCount ?? section.listings.length;

  return (
    <section aria-label={section.heading} className="w-full">
      {/* Section Header Row */}
      <div className="flex items-center justify-between mb-3.5 px-6 min-[950px]:px-10 min-[1200px]:px-12">
        <Link
          href={`/s/${section.id}`}
          className="group inline-flex items-center gap-2 min-w-0 max-w-full"
        >
          <h2 className="text-[20px] font-semibold leading-[24px] tracking-[-0.015em] text-[#222222] truncate">
            {section.heading}
          </h2>
          {totalInSection > section.listings.length && (
            <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full bg-[#F7F7F7] border border-[#EBEBEB] text-[12px] font-medium text-[#6A6A6A] shrink-0">
              {totalInSection} homes
            </span>
          )}
          {/* Desktop inline arrow right next to heading */}
          <span className="hidden min-[744px]:inline-flex w-6 h-6 rounded-full bg-[#F2F2F2] group-hover:bg-[#E5E5E5] items-center justify-center text-[#222222] shrink-0 transition-colors">
            <ArrowRightIcon className="w-3 h-3" />
          </span>
        </Link>

        {/* Mobile right-aligned arrow button */}
        <Link
          href={`/s/${section.id}`}
          aria-label={`See all ${section.heading}`}
          className="min-[744px]:hidden inline-flex w-7 h-7 rounded-full bg-[#F2F2F2] items-center justify-center text-[#222222] shrink-0"
        >
          <ArrowRightIcon className="w-3 h-3" />
        </Link>

        {/* Desktop/Tablet Carousel Prev / Next Controls */}
        <div className="hidden min-[744px]:flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            disabled={!canPrev}
            onClick={() => scrollByPage(-1)}
            aria-label={`Previous in ${section.heading}`}
            className={`w-7 h-7 rounded-full border flex items-center justify-center transition-all ${
              canPrev
                ? "border-[#DDDDDD] bg-white text-[#222222] hover:bg-[#F7F7F7] hover:scale-105 cursor-pointer"
                : "border-[#EBEBEB] bg-[#F7F7F7] text-[#CCCCCC] cursor-not-allowed"
            }`}
          >
            <ChevronLeftIcon className="w-[11px] h-[11px]" />
          </button>
          <button
            type="button"
            disabled={!canNext}
            onClick={() => scrollByPage(1)}
            aria-label={`Next in ${section.heading}`}
            className={`w-7 h-7 rounded-full border flex items-center justify-center transition-all ${
              canNext
                ? "border-[#DDDDDD] bg-white text-[#222222] hover:bg-[#F7F7F7] hover:scale-105 cursor-pointer"
                : "border-[#EBEBEB] bg-[#F7F7F7] text-[#CCCCCC] cursor-not-allowed"
            }`}
          >
            <ChevronRightIcon className="w-[11px] h-[11px]" />
          </button>
        </div>
      </div>

      {/* Horizontal Scroll Track with exact per-breakpoint card counts */}
      <div className="min-[744px]:px-6 min-[950px]:px-10 min-[1200px]:px-12">
        <div
          ref={scrollRef}
          onScroll={updateScrollButtons}
          className="flex gap-[12px] overflow-x-auto no-scrollbar snap-x snap-mandatory scroll-px-6 min-[744px]:scroll-px-0 px-6 min-[744px]:px-0 pb-1"
        >
          {section.listings.map((listing) => (
            <div
              key={listing.id}
              className="snap-start shrink-0 w-[calc((100%-12px)/2.12)] min-[744px]:w-[calc((100%-36px)/4)] min-[950px]:w-[calc((100%-48px)/5)] min-[1200px]:w-[calc((100%-60px)/6)] min-[1400px]:w-[calc((100%-72px)/7)]"
            >
              <ListingCard
                listing={listing}
                currency={currency}
                isWishlisted={wishlistedIds.has(listing.id)}
                onToggleWishlist={onToggleWishlist}
              />
            </div>
          ))}

          {/* "See all" fanned photo card at end of carousel (matches live page-2 screenshot) */}
          <div className="snap-start shrink-0 w-[calc((100%-12px)/2.12)] min-[744px]:w-[calc((100%-36px)/4)] min-[950px]:w-[calc((100%-48px)/5)] min-[1200px]:w-[calc((100%-60px)/6)] min-[1400px]:w-[calc((100%-72px)/7)]">
            <Link
              href={`/s/${section.id}`}
              className="group flex flex-col items-center justify-center w-full aspect-[20/19] rounded-[20px] bg-white border border-[#EBEBEB] shadow-[0_2px_10px_rgba(0,0,0,0.05)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.1)] transition-shadow p-4"
            >
              <div className="relative w-[108px] h-[72px] mb-4">
                {previewPhotos[2] && (
                  <img
                    src={previewPhotos[2]}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="absolute right-0 top-1.5 w-[56px] h-[56px] rounded-[12px] object-cover border-2 border-white shadow-md rotate-[10deg] transition-transform duration-200 group-hover:rotate-[14deg]"
                  />
                )}
                {previewPhotos[1] && (
                  <img
                    src={previewPhotos[1]}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="absolute left-0 top-1.5 w-[56px] h-[56px] rounded-[12px] object-cover border-2 border-white shadow-md -rotate-[10deg] transition-transform duration-200 group-hover:-rotate-[14deg]"
                  />
                )}
                {previewPhotos[0] && (
                  <img
                    src={previewPhotos[0]}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="absolute left-1/2 -translate-x-1/2 top-0 w-[62px] h-[62px] rounded-[12px] object-cover border-2 border-white shadow-md z-10"
                  />
                )}
              </div>
              <span className="text-[14px] font-semibold text-[#222222]">
                See all {totalInSection}
              </span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

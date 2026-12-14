"use client";

import React from "react";
import Link from "next/link";
import { HeartIcon, StarIcon } from "./icons";
import { formatPrice } from "@/lib/airbnb/currency";
import type { CurrencyOption, ListingItem } from "@/types/airbnb";

interface ListingCardProps {
  listing: ListingItem;
  currency: CurrencyOption;
  isWishlisted: boolean;
  onToggleWishlist: (id: string) => void;
}

export function ListingCard({
  listing,
  currency,
  isWishlisted,
  onToggleWishlist,
}: ListingCardProps) {
  return (
    <article className="group relative flex flex-col">
      {/* Image Container: exact 20/19 aspect ratio + 20px border radius */}
      <div className="relative w-full aspect-[20/19] rounded-[20px] overflow-hidden bg-[#F2F2F2]">
        <Link
          href={`/rooms/${listing.id}`}
          className="block w-full h-full"
          aria-label={listing.title}
        >
          <img
            src={listing.image}
            alt={listing.title}
            loading="lazy"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        </Link>

        {/* Guest favorite frosted glass badge */}
        {listing.isGuestFavorite && (
          <div className="pointer-events-none absolute top-3 left-3 airbnb-guest-badge rounded-[14px] px-[9.5px] py-[4px] inline-flex items-center">
            <span className="text-[11px] font-semibold leading-[14px] text-[#222222] tracking-[-0.01em]">
              Guest favorite
            </span>
          </div>
        )}

        {/* Heart Wishlist Button */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onToggleWishlist(listing.id);
          }}
          aria-label={
            isWishlisted
              ? `Remove ${listing.title} from wishlist`
              : `Add to wishlist: ${listing.title}`
          }
          aria-pressed={isWishlisted}
          className="absolute top-3 right-3 p-0.5 cursor-pointer transition-transform duration-150 hover:scale-110 active:scale-95 focus:outline-none"
        >
          <HeartIcon filled={isWishlisted} className="w-[22px] h-[22px]" />
        </button>
      </div>

      {/* Text Metadata */}
      <Link
        href={`/rooms/${listing.id}`}
        className="mt-2 flex flex-col gap-[2px] px-[2px]"
      >
        <h3 className="text-[13px] font-medium leading-[17px] text-[#222222] line-clamp-2">
          {listing.title}
        </h3>
        <div className="flex flex-wrap items-center gap-x-1 text-[12px] leading-[16px] text-[#6C6C6C]">
          <span>
            {formatPrice(listing.priceKes, currency)} {listing.nights}
          </span>
          <span className="font-bold text-[#C1C1C1]" aria-hidden="true">
            ·
          </span>
          <span className="inline-flex items-center gap-[3px]">
            <StarIcon className="w-[8px] h-[8px] text-[#6C6C6C]" />
            <span>{listing.rating}</span>
          </span>
        </div>
      </Link>
    </article>
  );
}

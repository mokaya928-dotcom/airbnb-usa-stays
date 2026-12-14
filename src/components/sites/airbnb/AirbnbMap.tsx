"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { CloseIcon, HeartIcon, StarIcon } from "./icons";
import { formatPrice } from "@/lib/airbnb/currency";
import type { CurrencyOption, ListingItem } from "@/types/airbnb";
import type { MapBounds } from "@/lib/airbnb/listings";

interface AirbnbMapProps {
  listings: ListingItem[];
  currency: CurrencyOption;
  hoveredId?: string | null;
  wishlistedIds?: Set<string>;
  onToggleWishlist?: (id: string) => void;
  onSearchArea?: (bounds: MapBounds) => void;
  singleRoomPin?: { lat: number; lng: number; label: string };
  className?: string;
}

export function AirbnbMap({
  listings,
  currency,
  hoveredId = null,
  wishlistedIds,
  onToggleWishlist,
  onSearchArea,
  singleRoomPin,
  className = "w-full h-full",
}: AirbnbMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<import("leaflet").Map | null>(null);
  const markersLayerRef = useRef<import("leaflet").LayerGroup | null>(null);
  const leafletRef = useRef<typeof import("leaflet") | null>(null);
  const userMovedRef = useRef(false);

  const [selectedListing, setSelectedListing] = useState<ListingItem | null>(null);
  const [movedSignature, setMovedSignature] = useState<string | null>(null);
  const listingsSignature = listings.map((l) => l.id).join(",");
  const listingsSigRef = useRef(listingsSignature);
  const showSearchAreaBtn = movedSignature === listingsSignature;

  // Initialize Leaflet map once on client
  useEffect(() => {
    let cancelled = false;

    async function initMap() {
      if (!containerRef.current || mapRef.current) return;
      const L = await import("leaflet");
      if (cancelled || !containerRef.current) return;

      leafletRef.current = L;

      const initialCenter: [number, number] = singleRoomPin
        ? [singleRoomPin.lat, singleRoomPin.lng]
        : [39.5, -98.35];
      const initialZoom = singleRoomPin ? 12 : 4;

      const map = L.map(containerRef.current, {
        center: initialCenter,
        zoom: initialZoom,
        zoomControl: false,
        scrollWheelZoom: !singleRoomPin,
      });

      L.control.zoom({ position: "topright" }).addTo(map);

      // Free, keyless OpenStreetMap tiles (zero API-key watermarks)
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
        maxZoom: 19,
      }).addTo(map);

      markersLayerRef.current = L.layerGroup().addTo(map);
      mapRef.current = map;

      if (!singleRoomPin) {
        map.on("dragend zoomend", () => {
          if (userMovedRef.current && onSearchArea) {
            setMovedSignature(listingsSigRef.current);
          }
        });
        map.on("dragstart", () => {
          userMovedRef.current = true;
        });
        map.on("click", () => {
          setSelectedListing(null);
        });
      }

      // Trigger immediate marker render
      renderMarkers(L, map, markersLayerRef.current);
    }

    function renderMarkers(
      L: typeof import("leaflet"),
      map: import("leaflet").Map,
      layer: import("leaflet").LayerGroup
    ) {
      layer.clearLayers();

      if (singleRoomPin) {
        L.circle([singleRoomPin.lat, singleRoomPin.lng], {
          radius: 1600,
          color: "#FF385C",
          weight: 1,
          fillColor: "#FF385C",
          fillOpacity: 0.14,
        }).addTo(layer);

        const homeIcon = L.divIcon({
          className: "airbnb-map-home-wrapper",
          html: `<div class="airbnb-map-home-pin" title="${singleRoomPin.label}">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="white"><path d="M12 3 2 11h3v9h6v-6h2v6h6v-9h3L12 3z"/></svg>
          </div>`,
          iconSize: [48, 48],
          iconAnchor: [24, 24],
        });
        L.marker([singleRoomPin.lat, singleRoomPin.lng], { icon: homeIcon }).addTo(layer);
        map.setView([singleRoomPin.lat, singleRoomPin.lng], 12);
        return;
      }

      const valid = listings.filter(
        (l) => typeof l.lat === "number" && typeof l.lng === "number"
      );

      for (const item of valid) {
        const isActive =
          selectedListing?.id === item.id || hoveredId === item.id;
        const priceStr = formatPrice(item.priceKes, currency);

        const icon = L.divIcon({
          className: "airbnb-price-pin-wrapper",
          html: `<button type="button" class="airbnb-price-pin ${
            isActive ? "airbnb-price-pin-active" : ""
          }">${priceStr}</button>`,
          iconSize: [72, 28],
          iconAnchor: [36, 14],
        });

        const marker = L.marker([item.lat!, item.lng!], {
          icon,
          zIndexOffset: isActive ? 1000 : 0,
        });

        marker.on("click", (ev) => {
          L.DomEvent.stopPropagation(ev);
          setSelectedListing(item);
        });

        marker.addTo(layer);
      }

      // Fit bounds cleanly when listings set changes (if user hasn't manually dragged)
      if (!userMovedRef.current && valid.length > 0) {
        const allUs = valid.every((v) => v.lng! < -50);
        const mainlandUs = allUs ? valid.filter((v) => v.lng! > -130) : valid;
        const target =
          allUs && mainlandUs.length > 0 && valid.length > 20
            ? mainlandUs
            : valid;
        const bounds = L.latLngBounds(target.map((v) => [v.lat!, v.lng!]));
        map.fitBounds(bounds, { padding: [48, 48], maxZoom: 12 });
      }
    }

    void initMap();

    return () => {
      cancelled = true;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Re-render price pins whenever listings, currency, hoveredId, or selectedListing changes
  useEffect(() => {
    const L = leafletRef.current;
    const map = mapRef.current;
    const layer = markersLayerRef.current;
    if (!L || !map || !layer || singleRoomPin) return;

    layer.clearLayers();
    const valid = listings.filter(
      (l) => typeof l.lat === "number" && typeof l.lng === "number"
    );

    for (const item of valid) {
      const isActive =
        selectedListing?.id === item.id || hoveredId === item.id;
      const priceStr = formatPrice(item.priceKes, currency);

      const icon = L.divIcon({
        className: "airbnb-price-pin-wrapper",
        html: `<button type="button" class="airbnb-price-pin ${
          isActive ? "airbnb-price-pin-active" : ""
        }">${priceStr}</button>`,
        iconSize: [72, 28],
        iconAnchor: [36, 14],
      });

      const marker = L.marker([item.lat!, item.lng!], {
        icon,
        zIndexOffset: isActive ? 1000 : 0,
      });

      marker.on("click", (ev) => {
        L.DomEvent.stopPropagation(ev);
        setSelectedListing(item);
      });

      marker.addTo(layer);
    }
  }, [listings, currency, hoveredId, selectedListing, singleRoomPin]);

  // Refit map when filtered listings change significantly
  useEffect(() => {
    listingsSigRef.current = listingsSignature;
    const L = leafletRef.current;
    const map = mapRef.current;
    if (!L || !map || singleRoomPin) return;
    const valid = listings.filter(
      (l) => typeof l.lat === "number" && typeof l.lng === "number"
    );
    if (valid.length === 0) return;
    userMovedRef.current = false;
    const allUs = valid.every((v) => v.lng! < -50);
    const mainlandUs = allUs ? valid.filter((v) => v.lng! > -130) : valid;
    const target =
      allUs && mainlandUs.length > 0 && valid.length > 20
        ? mainlandUs
        : valid;
    const bounds = L.latLngBounds(target.map((v) => [v.lat!, v.lng!]));
    map.fitBounds(bounds, { padding: [48, 48], maxZoom: 12, animate: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listingsSignature, singleRoomPin]);

  const handleSearchThisArea = () => {
    const map = mapRef.current;
    if (!map || !onSearchArea) return;
    const b = map.getBounds();
    setMovedSignature(null);
    onSearchArea({
      north: Number(b.getNorth().toFixed(4)),
      south: Number(b.getSouth().toFixed(4)),
      east: Number(b.getEast().toFixed(4)),
      west: Number(b.getWest().toFixed(4)),
    });
  };

  return (
    <div className={`relative overflow-hidden bg-[#E6EFF4] ${className}`}>
      <div ref={containerRef} className="w-full h-full z-0" />

      {/* Floating "Search this area" button on pan/zoom */}
      {showSearchAreaBtn && onSearchArea && (
        <button
          type="button"
          onClick={handleSearchThisArea}
          className="absolute top-4 left-1/2 -translate-x-1/2 z-[450] px-4 py-2 rounded-full bg-white text-[#222222] text-[13px] font-semibold shadow-[0_4px_14px_rgba(0,0,0,0.18)] border border-[#EBEBEB] hover:bg-[#F7F7F7] cursor-pointer"
        >
          Search this area
        </button>
      )}

      {/* Airbnb Floating Preview Card when a price pin is clicked */}
      {selectedListing && !singleRoomPin && (
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 sm:left-5 sm:translate-x-0 z-[500] w-[300px] bg-white rounded-[16px] shadow-[0_8px_28px_rgba(0,0,0,0.22)] overflow-hidden border border-[#EBEBEB]">
          <div className="relative h-[180px] bg-[#F2F2F2]">
            <Link href={`/rooms/${selectedListing.id}`} className="block w-full h-full">
              <img
                src={selectedListing.image}
                alt={selectedListing.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </Link>
            {selectedListing.isGuestFavorite && (
              <span className="absolute top-3 left-3 airbnb-guest-badge rounded-[14px] px-2.5 py-1 text-[11px] font-semibold text-[#222222]">
                Guest favorite
              </span>
            )}
            <div className="absolute top-3 right-3 flex items-center gap-1.5">
              {onToggleWishlist && (
                <button
                  type="button"
                  onClick={() => onToggleWishlist(selectedListing.id)}
                  aria-label="Toggle wishlist"
                  className="w-8 h-8 rounded-full bg-black/35 hover:bg-black/50 flex items-center justify-center cursor-pointer"
                >
                  <HeartIcon
                    filled={wishlistedIds?.has(selectedListing.id) ?? false}
                    className="w-4 h-4"
                  />
                </button>
              )}
              <button
                type="button"
                onClick={() => setSelectedListing(null)}
                aria-label="Close preview"
                className="w-8 h-8 rounded-full bg-white/95 hover:bg-white text-[#222222] flex items-center justify-center shadow cursor-pointer"
              >
                <CloseIcon className="w-3 h-3" />
              </button>
            </div>
          </div>

          <Link
            href={`/rooms/${selectedListing.id}`}
            className="block p-3.5 hover:bg-[#FAFAFA] transition-colors"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="text-[14px] font-semibold text-[#222222] truncate">
                {selectedListing.title}
              </div>
              <span className="inline-flex items-center gap-1 text-[13px] font-medium text-[#222222] shrink-0">
                <StarIcon className="w-2.5 h-2.5" />
                {selectedListing.rating}
              </span>
            </div>
            {selectedListing.headline && (
              <p className="text-[13px] text-[#6A6A6A] truncate mt-0.5">
                {selectedListing.headline}
              </p>
            )}
            <div className="mt-1.5 text-[14px] text-[#222222]">
              <span className="font-semibold">
                {formatPrice(selectedListing.priceKes, currency)}
              </span>{" "}
              <span className="text-[#6A6A6A]">{selectedListing.nights}</span>
            </div>
          </Link>
        </div>
      )}
    </div>
  );
}

"use client";

import React, { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Heart, Share, Check } from "lucide-react";
import { CloseIcon } from "./icons";
import type { PhotoTourRoom } from "@/types/airbnb";

interface PhotoTourModalProps {
  open: boolean;
  initialPhotoUrl?: string | null;
  initialRoomId?: string | null;
  roomTitle: string;
  photos: string[];
  photoTour?: PhotoTourRoom[];
  saved: boolean;
  copied: boolean;
  onShare: () => void;
  onToggleSave: () => void;
  onClose: () => void;
}

export function PhotoTourModal({
  open,
  initialPhotoUrl = null,
  initialRoomId = null,
  roomTitle,
  photos,
  photoTour,
  saved,
  copied,
  onShare,
  onToggleSave,
  onClose,
}: PhotoTourModalProps) {
  const [zoomIndex, setZoomIndex] = useState<number | null>(null);

  // Build ordered rooms list (fallback to single "Property photos" group if roomTour wasn't provided)
  const rooms: PhotoTourRoom[] = useMemo(() => {
    if (photoTour && photoTour.length > 0) return photoTour;
    return [
      {
        id: "all-photos",
        name: "Property photos",
        items: photos.map((url) => ({ url })),
      },
    ];
  }, [photoTour, photos]);

  // Flat list of every photo across the tour for zoom lightbox navigation
  const flatItems = useMemo(() => {
    const seen = new Set<string>();
    const out: { url: string; roomName: string; caption?: string }[] = [];
    for (const r of rooms) {
      for (const it of r.items) {
        if (seen.has(it.url)) continue;
        seen.add(it.url);
        out.push({ url: it.url, roomName: r.name, caption: it.caption });
      }
    }
    for (const url of photos) {
      if (!seen.has(url)) {
        seen.add(url);
        out.push({ url, roomName: "Additional photos" });
      }
    }
    return out;
  }, [rooms, photos]);

  // Lock body scroll and handle Escape / arrow keys
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (zoomIndex !== null) setZoomIndex(null);
        else onClose();
      } else if (zoomIndex !== null && e.key === "ArrowRight") {
        setZoomIndex((i) => (i === null ? null : (i + 1) % flatItems.length));
      } else if (zoomIndex !== null && e.key === "ArrowLeft") {
        setZoomIndex((i) =>
          i === null ? null : (i - 1 + flatItems.length) % flatItems.length
        );
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, zoomIndex, flatItems.length, onClose]);

  // Scroll to initial room if requested (e.g. clicking "Bedroom 1" in Where you'll sleep)
  useEffect(() => {
    if (!open) return;
    if (initialRoomId) {
      const target = document.getElementById(`tour-section-${initialRoomId}`);
      if (target) {
        setTimeout(() => target.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
      }
    } else if (initialPhotoUrl) {
      const idx = flatItems.findIndex((x) => x.url === initialPhotoUrl);
      if (idx > 0) {
        const matchRoom = rooms.find((r) =>
          r.items.some((it) => it.url === initialPhotoUrl)
        );
        if (matchRoom) {
          const target = document.getElementById(`tour-section-${matchRoom.id}`);
          if (target) {
            setTimeout(
              () => target.scrollIntoView({ behavior: "smooth", block: "start" }),
              60
            );
          }
        }
      }
    }
  }, [open, initialRoomId, initialPhotoUrl, flatItems, rooms]);

  if (!open) return null;

  const openZoomForUrl = (url: string) => {
    const idx = flatItems.findIndex((x) => x.url === url);
    setZoomIndex(idx >= 0 ? idx : 0);
  };

  const scrollToRoom = (roomId: string) => {
    const el = document.getElementById(`tour-section-${roomId}`);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Photo tour of ${roomTitle}`}
      className="fixed inset-0 z-[650] bg-white overflow-y-auto"
    >
      {/* Authentic Airbnb Sticky Photo Tour Header */}
      <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-sm border-b border-[#EBEBEB]">
        <div className="max-w-[1180px] mx-auto px-5 sm:px-8 h-[64px] flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close photo tour"
            className="inline-flex items-center gap-2 -ml-2 px-3 py-2 rounded-full hover:bg-[#F7F7F7] text-[#222222] text-[14px] font-medium cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
            <span className="hidden sm:inline">Back to listing</span>
          </button>

          <span className="text-[13px] font-medium text-[#6A6A6A]">
            {flatItems.length} photo{flatItems.length === 1 ? "" : "s"}
            {rooms.length > 1 ? ` · ${rooms.length} areas` : ""}
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onShare}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] hover:bg-[#F7F7F7] text-[14px] font-medium underline text-[#222222] cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-[#008A05]" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Share className="w-4 h-4" />
                  <span>Share</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onToggleSave}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] hover:bg-[#F7F7F7] text-[14px] font-medium underline text-[#222222] cursor-pointer"
            >
              <Heart
                className={`w-4 h-4 ${
                  saved ? "fill-[#FF385C] text-[#FF385C]" : "text-[#222222]"
                }`}
              />
              <span>{saved ? "Saved" : "Save"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Photo Tour Overview Strip (matches Airbnb's exact "Photo tour" room thumbnails!) */}
      <div className="max-w-[1120px] mx-auto px-5 sm:px-8 pt-8 pb-20">
        <h2 className="text-[24px] font-semibold text-[#222222] mb-5">
          Photo tour
        </h2>

        {rooms.length > 1 && (
          <div className="flex gap-4 overflow-x-auto no-scrollbar pb-6 mb-10 border-b border-[#EBEBEB]">
            {rooms.map((room) => (
              <button
                key={room.id}
                type="button"
                onClick={() => scrollToRoom(room.id)}
                className="shrink-0 w-[136px] sm:w-[152px] text-left group cursor-pointer"
              >
                <div className="w-full aspect-[4/3] rounded-[10px] overflow-hidden bg-[#F2F2F2] mb-2 border border-transparent group-hover:border-[#222222] transition-colors">
                  <img
                    src={room.items[0].url}
                    alt={`${room.name} image 1`}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
                  />
                </div>
                <div className="text-[14px] font-medium text-[#222222] leading-[18px] truncate">
                  {room.name}
                </div>
                <div className="text-[12px] text-[#6A6A6A]">
                  {room.items.length} photo{room.items.length === 1 ? "" : "s"}
                </div>
              </button>
            ))}
          </div>
        )}

        {/* Room-by-Room Staggered Editorial Photo Sections */}
        <div className="space-y-14">
          {rooms.map((room) => (
            <section
              key={room.id}
              id={`tour-section-${room.id}`}
              className="scroll-mt-[88px] grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-6 lg:gap-10 items-start"
            >
              <div className="lg:sticky lg:top-[88px]">
                <h3 className="text-[22px] font-semibold text-[#222222]">
                  {room.name}
                </h3>
                <p className="text-[13px] text-[#6A6A6A] mt-1">
                  {room.items.length} photo{room.items.length === 1 ? "" : "s"}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {room.items.map((item, idx) => {
                  // Make every 3rd image (0, 3, 6...) full-width like Airbnb's editorial rhythm
                  const isWide = idx % 3 === 0 || room.items.length === 1;
                  return (
                    <figure
                      key={item.url}
                      className={isWide ? "sm:col-span-2" : "sm:col-span-1"}
                    >
                      <button
                        type="button"
                        onClick={() => openZoomForUrl(item.url)}
                        className="w-full overflow-hidden rounded-[10px] bg-[#F2F2F2] cursor-pointer group block"
                      >
                        <img
                          src={item.url}
                          alt={
                            item.caption ||
                            `${room.name} image ${idx + 1}`
                          }
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className={`w-full object-cover group-hover:scale-[1.015] transition-transform duration-300 ${
                            isWide
                              ? "max-h-[540px] aspect-[16/10]"
                              : "aspect-[4/3]"
                          }`}
                        />
                      </button>
                      {item.caption && (
                        <figcaption className="mt-2 text-[13px] text-[#6A6A6A] leading-[18px]">
                          {item.caption}
                        </figcaption>
                      )}
                    </figure>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </div>

      {/* Fullscreen Single-Photo Zoom Lightbox */}
      {zoomIndex !== null && flatItems[zoomIndex] && (
        <div className="fixed inset-0 z-[700] bg-black/95 flex flex-col">
          <div className="flex items-center justify-between px-6 py-4 text-white">
            <button
              type="button"
              onClick={() => setZoomIndex(null)}
              className="inline-flex items-center gap-2 text-[14px] font-medium hover:underline cursor-pointer"
            >
              <CloseIcon className="w-4 h-4" />
              <span>Close</span>
            </button>
            <div className="text-center">
              <div className="text-[14px] font-medium">
                {zoomIndex + 1} / {flatItems.length}
              </div>
              <div className="text-[12px] text-white/75">
                {flatItems[zoomIndex].roomName}
              </div>
            </div>
            <span className="w-16" />
          </div>

          <div className="flex-1 flex flex-col items-center justify-center relative px-12 pb-8">
            <button
              type="button"
              onClick={() =>
                setZoomIndex(
                  (zoomIndex - 1 + flatItems.length) % flatItems.length
                )
              }
              aria-label="Previous photo"
              className="absolute left-4 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <img
              src={flatItems[zoomIndex].url}
              alt={
                flatItems[zoomIndex].caption ||
                `${flatItems[zoomIndex].roomName} photo`
              }
              referrerPolicy="no-referrer"
              className="max-h-[76vh] max-w-full rounded-[10px] object-contain"
            />
            {flatItems[zoomIndex].caption && (
              <p className="mt-4 max-w-[680px] text-center text-[14px] text-white/85">
                {flatItems[zoomIndex].caption}
              </p>
            )}
            <button
              type="button"
              onClick={() =>
                setZoomIndex((zoomIndex + 1) % flatItems.length)
              }
              aria-label="Next photo"
              className="absolute right-4 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

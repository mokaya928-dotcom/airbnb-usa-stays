"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Check,
  ChevronDown,
  DoorOpen,
  Grid,
  Heart,
  MapPin,
  MessageSquare,
  Share,
  Sparkles,
  Wifi,
  Utensils,
  Laptop,
  Car,
  Tv,
  Wind,
  Sun,
  Droplets,
  KeyRound,
  Flag,
  ChevronLeft,
  ChevronRight,
  Award,
  Lock,
  PhoneCall,
  ShieldCheck,
  UserCheck,
  Zap,
} from "lucide-react";
import {
  AcceptedPaymentStrip,
  PAYMENT_METHODS,
  PaymentMethodIcon,
  PaymentMethodsPicker,
} from "./PaymentMethodsPicker";
import { CONTACT_CHANNELS, QuoteCallbackModal } from "./QuoteCallbackModal";
import {
  AirbnbLogo,
  CloseIcon,
  GlobeIcon,
  HamburgerIcon,
  HelpCircleIcon,
  ProfileIcon,
  SearchIcon,
  StarIcon,
} from "./icons";
import { ListingCard } from "./ListingCard";
import { AirbnbMap } from "./AirbnbMap";
import { AirbnbFooter } from "./AirbnbFooter";
import { PhotoTourModal } from "./PhotoTourModal";
import {
  AuthModal,
  BecomeHostModal,
  LanguageCurrencyModal,
} from "./AirbnbModals";
import {
  COMPACT_SEARCH_ICON,
  HOST_FIGURINE_ICON,
} from "@/data/airbnb/catalog";
import { formatPrice } from "@/lib/airbnb/currency";
import {
  addDaysIso,
  diffNightsIso,
  doesRangeOverlapBlocked,
  formatReadableIso,
  formatShortIso,
  getDefaultStayDates,
  getMonthGrid,
  isIsoDateInRanges,
} from "@/lib/airbnb/dates";
import { useAirbnbStore, type LocalUser, type SavedTrip } from "./AirbnbStoreProvider";
import type {
  ListingItem,
  RoomDetail,
} from "@/types/airbnb";

interface RoomDetailPageProps {
  room: RoomDetail;
  relatedListings: ListingItem[];
}

const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];

function AmenityIcon({ label }: { label: string }) {
  const lower = label.toLowerCase();
  const cls = "w-6 h-6 text-[#222222] stroke-[1.6] shrink-0";
  if (lower.includes("wifi")) return <Wifi className={cls} />;
  if (lower.includes("kitchen")) return <Utensils className={cls} />;
  if (lower.includes("workspace")) return <Laptop className={cls} />;
  if (lower.includes("parking")) return <Car className={cls} />;
  if (lower.includes("tv")) return <Tv className={cls} />;
  if (lower.includes("air")) return <Wind className={cls} />;
  if (lower.includes("patio") || lower.includes("balcony")) return <Sun className={cls} />;
  if (lower.includes("water") || lower.includes("washer")) return <Droplets className={cls} />;
  if (lower.includes("check-in")) return <KeyRound className={cls} />;
  return <Sparkles className={cls} />;
}

function LaurelIcon({ flip = false }: { flip?: boolean }) {
  return (
    <svg
      viewBox="0 0 28 48"
      fill="none"
      className={`w-6 h-10 text-[#222222] shrink-0 ${flip ? "-scale-x-100" : ""}`}
      aria-hidden="true"
    >
      <path
        d="M20 42C12 36 8 27 8 18C8 11 11 6 15 3"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <ellipse cx="14" cy="11" rx="3.5" ry="2" transform="rotate(-35 14 11)" fill="currentColor" />
      <ellipse cx="6" cy="14" rx="3.5" ry="2" transform="rotate(25 6 14)" fill="currentColor" />
      <ellipse cx="13" cy="20" rx="3.8" ry="2.1" transform="rotate(-30 13 20)" fill="currentColor" />
      <ellipse cx="5.5" cy="24" rx="3.8" ry="2.1" transform="rotate(20 5.5 24)" fill="currentColor" />
      <ellipse cx="14.5" cy="29.5" rx="3.8" ry="2.1" transform="rotate(-25 14.5 29.5)" fill="currentColor" />
      <ellipse cx="8" cy="34" rx="3.6" ry="2" transform="rotate(15 8 34)" fill="currentColor" />
      <ellipse cx="17.5" cy="38" rx="3.5" ry="1.9" transform="rotate(-15 17.5 38)" fill="currentColor" />
    </svg>
  );
}

export function RoomDetailPage({ room, relatedListings }: RoomDetailPageProps) {
  const { currency, setCurrency, wishlistedIds, toggleWishlist, addTrip, user } =
    useAirbnbStore();
  const saved = wishlistedIds.has(room.id);
  const [shareCopied, setShareCopied] = useState(false);

  // Live dynamic calendar dates, blocked ranges & guests synced with reservation card
  const initialDates = getDefaultStayDates();
  const [todayIso] = useState<string>(initialDates.todayIso);
  const [checkIn, setCheckIn] = useState<string>(initialDates.checkInIso);
  const [checkOut, setCheckOut] = useState<string | null>(initialDates.checkOutIso);
  const [calendarMonthOffset, setCalendarMonthOffset] = useState<number>(0);
  const [blockedRanges, setBlockedRanges] = useState<
    Array<{ checkInIso: string; checkOutIso: string }>
  >([]);
  const [calendarNotice, setCalendarNotice] = useState<string | null>(null);
  const [livePriceUsdOverride, setLivePriceUsdOverride] = useState<number | null>(null);
  const [stripeConfigured, setStripeConfigured] = useState(false);
  const [stripeRedirecting, setStripeRedirecting] = useState(false);
  const [stripeError, setStripeError] = useState<string | null>(null);
  const [guestsOpen, setGuestsOpen] = useState(false);
  const [adults, setAdults] = useState(1);
  const [children, setChildren] = useState(0);
  const [infants, setInfants] = useState(0);

  // Fast-booking deposit, promo & checkout state
  const [depositPercent, setDepositPercent] = useState<80 | 100>(80);
  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [quoteModalOpen, setQuoteModalOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHODS[0].value);
  const [checkoutName, setCheckoutName] = useState("");
  const [checkoutEmail, setCheckoutEmail] = useState("");
  const [checkoutPhone, setCheckoutPhone] = useState("");
  const [checkoutLocation, setCheckoutLocation] = useState("");
  const [preferredContact, setPreferredContact] = useState<string>("Text / SMS");
  const [guestNotes, setGuestNotes] = useState("");
  const [contactAttempted, setContactAttempted] = useState(false);
  const [authReason, setAuthReason] = useState<string | undefined>(undefined);
  const [pendingCheckoutAfterAuth, setPendingCheckoutAfterAuth] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const abandonedSentRef = useRef(false);
  const checkoutConfirmedRef = useRef(false);
  const contactSectionRef = useRef<HTMLDivElement>(null);

  // Modals & UI state
  const [showStickyNav, setShowStickyNav] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [tourInitialRoomId, setTourInitialRoomId] = useState<string | null>(null);
  const [amenitiesModalOpen, setAmenitiesModalOpen] = useState(false);
  const [bookingConfirmed, setBookingConfirmed] = useState<SavedTrip | null>(null);
  const [reserving, setReserving] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [currencyOpen, setCurrencyOpen] = useState(false);
  const [hostOpen, setHostOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowStickyNav(window.scrollY > 560);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Load live availability (booked dates), admin price overrides & Stripe status
  useEffect(() => {
    let active = true;
    fetch(`/api/availability?roomId=${encodeURIComponent(room.id)}`, {
      cache: "no-store",
    })
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            blockedRanges?: Array<{ checkInIso: string; checkOutIso: string }>;
            override?: { priceUsd?: number } | null;
            stripeConfigured?: boolean;
          } | null
        ) => {
          if (!active || !data) return;
          if (Array.isArray(data.blockedRanges)) {
            setBlockedRanges(data.blockedRanges);
          }
          if (typeof data.override?.priceUsd === "number" && data.override.priceUsd > 0) {
            setLivePriceUsdOverride(data.override.priceUsd);
          }
          setStripeConfigured(Boolean(data.stripeConfigured));
        }
      )
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [room.id]);

  const effectiveCheckOut = checkOut ?? addDaysIso(checkIn, 2);
  const nights = diffNightsIso(checkIn, effectiveCheckOut);
  const nightlyKes =
    livePriceUsdOverride !== null
      ? Math.round(livePriceUsdOverride * 129)
      : Math.round(room.priceKes / 2);
  const subtotalKes = nightlyKes * nights;
  const lengthDiscountRate = nights >= 28 ? 0.2 : nights >= 7 ? 0.1 : 0;
  const promoDiscountRate = appliedPromo ? 0.1 : 0;
  const totalDiscountRate = Math.min(0.3, lengthDiscountRate + promoDiscountRate);
  const discountKes = Math.round(subtotalKes * totalDiscountRate);
  const totalKes = Math.max(nightlyKes, subtotalKes - discountKes);
  const depositKes = Math.round((totalKes * depositPercent) / 100);
  const balanceKes = Math.max(0, totalKes - depositKes);
  const totalGuests = adults + children;

  const handleApplyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    if (["WELCOME10", "USA10", "SAVE10", "FASTBOOK"].includes(code)) {
      setAppliedPromo(code);
      setPromoError(null);
    } else {
      setAppliedPromo(null);
      setPromoError("Try WELCOME10 for an instant 10% off.");
    }
  };

  const openCheckoutForUser = useCallback(
    (activeUser: LocalUser) => {
      abandonedSentRef.current = false;
      checkoutConfirmedRef.current = false;
      setContactAttempted(false);
      setBookingError(null);
      setCheckoutName((prev) => prev || activeUser.name || "");
      setCheckoutEmail(
        (prev) =>
          prev ||
          activeUser.email ||
          (activeUser.contact?.includes("@") ? activeUser.contact : "") ||
          ""
      );
      setCheckoutPhone((prev) => prev || activeUser.phone || "");
      setCheckoutOpen(true);
    },
    []
  );

  const sendAbandonedCheckoutLead = useCallback(
    (useBeacon = false) => {
      if (abandonedSentRef.current || checkoutConfirmedRef.current) return;
      const finalName = (checkoutName || user?.name || "").trim();
      const finalEmail = (
        checkoutEmail ||
        user?.email ||
        (user?.contact?.includes("@") ? user.contact : "") ||
        ""
      ).trim();
      const finalPhone = (checkoutPhone || user?.phone || "").trim();
      if (!finalEmail && finalPhone.length < 7) return;

      abandonedSentRef.current = true;
      const totalUsd = Math.max(1, Math.round(totalKes / 129));
      const payload = JSON.stringify({
        kind: "abandoned_checkout",
        guestName: finalName || "Website Guest",
        guestEmail: finalEmail,
        guestPhone: finalPhone || undefined,
        guestLocation: checkoutLocation.trim() || undefined,
        preferredContact,
        notes: guestNotes.trim() || undefined,
        roomId: room.id,
        roomTitle: room.fullTitle,
        city: `${room.city}, ${room.country}`,
        checkInLabel: formatReadableIso(checkIn),
        checkOutLabel: formatReadableIso(effectiveCheckOut),
        nights,
        guests: totalGuests,
        totalUsd,
        depositPercent,
        depositUsd: Math.round((totalUsd * depositPercent) / 100),
        paymentMethod,
        sourcePage:
          typeof window !== "undefined"
            ? window.location.pathname
            : `/rooms/${room.id}`,
      });

      if (useBeacon && typeof navigator !== "undefined" && navigator.sendBeacon) {
        const blob = new Blob([payload], { type: "application/json" });
        navigator.sendBeacon("/api/leads", blob);
        return;
      }

      fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload,
        keepalive: true,
      }).catch(() => {});
    },
    [
      checkIn,
      effectiveCheckOut,
      checkoutEmail,
      checkoutLocation,
      checkoutName,
      checkoutPhone,
      depositPercent,
      guestNotes,
      nights,
      paymentMethod,
      preferredContact,
      room.city,
      room.country,
      room.fullTitle,
      room.id,
      totalGuests,
      totalKes,
      user,
    ]
  );

  const handleCloseCheckout = useCallback(() => {
    sendAbandonedCheckoutLead(false);
    setCheckoutOpen(false);
  }, [sendAbandonedCheckoutLead]);

  // Capture partial booking if guest closes or navigates away while checkout is open
  useEffect(() => {
    if (!checkoutOpen) return;
    const onPageHide = () => sendAbandonedCheckoutLead(true);
    window.addEventListener("pagehide", onPageHide);
    return () => window.removeEventListener("pagehide", onPageHide);
  }, [checkoutOpen, sendAbandonedCheckoutLead]);

  const startReserveFlow = () => {
    setBookingError(null);
    if (!user) {
      setAuthReason(
        `Create a free account (or log in) to confirm "${room.fullTitle}" with an 80% deposit.`
      );
      setPendingCheckoutAfterAuth(true);
      setAuthOpen(true);
      return;
    }
    openCheckoutForUser(user);
  };

  const handleAuthenticated = (signedInUser: LocalUser) => {
    if (pendingCheckoutAfterAuth && signedInUser) {
      setPendingCheckoutAfterAuth(false);
      setAuthReason(undefined);
      openCheckoutForUser(signedInUser);
    }
  };

  const handleDaySelect = (iso: string) => {
    if (iso < todayIso || isIsoDateInRanges(iso, blockedRanges)) return;
    setCalendarNotice(null);
    if (!checkOut || iso <= checkIn) {
      setCheckIn(iso);
      setCheckOut(null);
    } else {
      if (doesRangeOverlapBlocked(checkIn, iso, blockedRanges)) {
        setCalendarNotice(
          "Your selected range overlaps already-booked dates. Please choose open dates."
        );
        setCheckIn(iso);
        setCheckOut(null);
        return;
      }
      setCheckOut(iso);
    }
  };

  const handlePayWithStripe = async (confirmationCode: string) => {
    setStripeRedirecting(true);
    setStripeError(null);
    try {
      const res = await fetch("/api/payments/stripe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirmationCode }),
      });
      const data = (await res.json()) as { ok?: boolean; url?: string; error?: string };
      if (!res.ok || !data.url) {
        setStripeError(
          data.error || "Could not open Stripe Checkout. Chat with your Property Manager instead."
        );
        return;
      }
      window.location.href = data.url;
    } catch {
      setStripeError("Network error connecting to Stripe Checkout.");
    } finally {
      setStripeRedirecting(false);
    }
  };

  const handleShare = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
    setShareCopied(true);
    setTimeout(() => setShareCopied(false), 2200);
  };

  const toggleRelatedWishlist = (id: string) => {
    const found = relatedListings.find((l) => l.id === id);
    if (found) toggleWishlist(found);
  };

  const isNameValid = checkoutName.trim().length >= 2;
  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(checkoutEmail.trim());
  const isPhoneValid = checkoutPhone.replace(/\D/g, "").length >= 7;
  const isLocationValid = checkoutLocation.trim().length >= 2;
  const isPersonalInfoComplete =
    isNameValid && isEmailValid && isPhoneValid && isLocationValid;

  const handleConfirmDepositBooking = async () => {
    if (!user) {
      setCheckoutOpen(false);
      startReserveFlow();
      return;
    }

    const missing: string[] = [];
    if (!isNameValid) missing.push("Full Name");
    if (!isPhoneValid) missing.push("Phone / WhatsApp");
    if (!isEmailValid) missing.push("Email Address");
    if (!isLocationValid) missing.push("Home City & State");

    if (missing.length > 0) {
      setContactAttempted(true);
      setBookingError(
        `Personal information is required to reserve. Please complete: ${missing.join(", ")}.`
      );
      contactSectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
      return;
    }

    setReserving(true);
    setBookingError(null);
    try {
      const totalUsd = Math.max(1, Math.round(totalKes / 129));
      const discountUsd = Math.round(discountKes / 129);
      const guestName = checkoutName.trim();
      const guestEmail = checkoutEmail.trim();
      const guestPhone = checkoutPhone.trim();
      const guestLocation = checkoutLocation.trim();
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roomId: room.id,
          roomTitle: room.fullTitle,
          roomImage: room.photos[0],
          city: `${room.city}, ${room.country}`,
          checkInIso: checkIn,
          checkOutIso: effectiveCheckOut,
          checkInLabel: formatReadableIso(checkIn),
          checkOutLabel: formatReadableIso(effectiveCheckOut),
          nights,
          guests: totalGuests,
          totalUsd,
          depositPercent,
          discountUsd,
          promoCode: appliedPromo ?? undefined,
          paymentMethod,
          guestName,
          guestEmail,
          guestPhone,
          guestLocation,
          preferredContact,
          guestNotes: guestNotes.trim() || undefined,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          booking: SavedTrip;
          stripeConfigured?: boolean;
        };
        checkoutConfirmedRef.current = true;
        if (typeof data.stripeConfigured === "boolean") {
          setStripeConfigured(data.stripeConfigured);
        }
        setBlockedRanges((prev) => [
          ...prev,
          { checkInIso: checkIn, checkOutIso: effectiveCheckOut },
        ]);
        addTrip(data.booking);
        setCheckoutOpen(false);
        setBookingConfirmed(data.booking);
        // Notify live Customer Support inbox immediately of confirmed booking
        if (typeof window !== "undefined") {
          const tawk = (
            window as Window & {
              Tawk_API?: {
                addEvent?: (
                  name: string,
                  meta?: Record<string, string>,
                  cb?: () => void
                ) => void;
              };
            }
          ).Tawk_API;
          tawk?.addEvent?.(
            "booking-confirmed",
            {
              code: data.booking.confirmationCode,
              listing: room.fullTitle.slice(0, 100),
              deposit: `${depositPercent}% ($${data.booking.depositUsd ?? totalUsd})`,
              guest: `${user.name} (${guestEmail})`,
            },
            () => {}
          );
        }
      } else {
        const err = (await res.json()) as { error?: string };
        setBookingError(err.error || "Could not complete reservation.");
      }
    } catch {
      setBookingError("Network error while confirming reservation.");
    } finally {
      setReserving(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#222222] pb-20 lg:pb-0">
      {/* Compact Desktop Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-[#EBEBEB]">
        <div className="max-w-[1120px] mx-auto px-6 h-[72px] sm:h-[80px] flex items-center justify-between gap-4">
          {/* Logo back to local home */}
          <Link
            href="/"
            aria-label="HavenUSA Stays homepage"
            className="text-[#FF385C] flex items-center shrink-0"
          >
            <AirbnbLogo className="w-[102px] h-[32px]" />
          </Link>

          {/* Compact Search Pill linking back to Explore */}
          <Link
            href="/"
            className="hidden md:inline-flex items-center h-[48px] bg-white border border-[#DDDDDD] rounded-full shadow-[0_1px_2px_rgba(0,0,0,0.08),0_4px_12px_rgba(0,0,0,0.05)] hover:shadow-[0_2px_4px_rgba(0,0,0,0.12),0_4px_12px_rgba(0,0,0,0.08)] transition-shadow pl-2 pr-2"
          >
            <span className="flex items-center gap-2 pl-2 pr-4 text-[14px] font-medium text-[#222222]">
              <img
                src={COMPACT_SEARCH_ICON}
                alt=""
                className="w-7 h-7 object-contain scale-[1.45]"
              />
              Anywhere
            </span>
            <span className="h-6 w-[1px] bg-[#DDDDDD]" />
            <span className="px-4 text-[14px] font-medium text-[#222222]">Anytime</span>
            <span className="h-6 w-[1px] bg-[#DDDDDD]" />
            <span className="pl-4 pr-3 text-[14px] text-[#6A6A6A]">Add guests</span>
            <span className="w-8 h-8 rounded-full bg-[#FF385C] text-white flex items-center justify-center">
              <SearchIcon className="w-3 h-3" strokeWidth={5.3} />
            </span>
          </Link>

          {/* Right Actions */}
          <div className="relative flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setHostOpen(true)}
              className="hidden lg:inline-flex items-center px-3.5 py-2 rounded-full text-[14px] font-medium text-[#222222] hover:bg-[#F2F2F2] cursor-pointer"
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
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Main navigation menu"
              className="w-10 h-10 rounded-full bg-[#F2F2F2] hover:bg-[#EBEBEB] flex items-center justify-center cursor-pointer"
            >
              <HamburgerIcon className="w-4 h-4" />
            </button>

            {menuOpen && (
              <div
                role="menu"
                className="absolute right-0 top-[52px] w-[264px] bg-white rounded-[16px] shadow-[0_6px_24px_rgba(0,0,0,0.12),0_0_0_1px_rgba(0,0,0,0.06)] py-2.5 z-50"
              >
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    setCurrencyOpen(true);
                  }}
                  className="w-full flex items-center gap-3 px-5 py-2.5 text-[14px] hover:bg-[#F7F7F7] text-left cursor-pointer"
                >
                  <GlobeIcon className="w-4 h-4" />
                  <span>Languages &amp; currency</span>
                </button>
                <Link
                  href="/info/help-center"
                  onClick={() => setMenuOpen(false)}
                  className="w-full flex items-center gap-3 px-5 py-2.5 text-[14px] hover:bg-[#F7F7F7]"
                >
                  <HelpCircleIcon className="w-4 h-4" />
                  <span>Help Center</span>
                </Link>
                <div className="my-2 border-t border-[#EBEBEB]" />
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    setHostOpen(true);
                  }}
                  className="w-full flex items-center justify-between gap-3 px-5 py-2.5 hover:bg-[#F7F7F7] text-left cursor-pointer"
                >
                  <div>
                    <div className="text-[14px] font-semibold">Become a host</div>
                    <div className="text-[12px] text-[#6A6A6A]">
                      It&apos;s easy to start hosting and earn extra income.
                    </div>
                  </div>
                  <img src={HOST_FIGURINE_ICON} alt="" className="w-10 h-10 object-contain" />
                </button>
                <div className="my-2 border-t border-[#EBEBEB]" />
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    setAuthOpen(true);
                  }}
                  className="w-full text-left px-5 py-2.5 text-[14px] hover:bg-[#F7F7F7] cursor-pointer"
                >
                  Log in or sign up
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Sticky Section Anchor Bar when scrolled past photos */}
        {showStickyNav && (
          <div className="hidden md:block border-t border-[#EBEBEB] bg-white">
            <div className="max-w-[1120px] mx-auto px-6 h-[56px] flex items-center justify-between">
              <nav className="flex items-center gap-6 text-[14px] font-medium text-[#222222]">
                <a href="#photos" className="hover:underline">Photos</a>
                <a href="#amenities" className="hover:underline">Amenities</a>
                <a href="#reviews" className="hover:underline">Reviews</a>
                <a href="#location" className="hover:underline">Location</a>
              </nav>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <div className="text-[15px] font-semibold leading-tight">
                    {formatPrice(totalKes, currency)}{" "}
                    <span className="font-normal text-[13px] text-[#6A6A6A]">
                      for {nights} nights
                    </span>
                  </div>
                  <div className="text-[12px] text-[#222222] inline-flex items-center gap-1">
                    <StarIcon className="w-2.5 h-2.5" />
                    <span className="font-medium">{room.rating}</span>
                    <span className="text-[#6A6A6A]">· {room.reviewCount} reviews</span>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={reserving}
                  onClick={startReserveFlow}
                  className="px-6 py-2.5 rounded-full bg-gradient-to-r from-[#E61E4D] via-[#E31C5F] to-[#D70466] text-white text-[14px] font-semibold cursor-pointer disabled:opacity-60"
                >
                  {user ? `Reserve (${depositPercent}%)` : "Sign up & Reserve"}
                </button>
              </div>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1 w-full max-w-[1120px] mx-auto px-6 pt-6">
        {/* Back Breadcrumb */}
        <div className="mb-3">
          <Link
            href={`/s/${room.sectionId}`}
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#6A6A6A] hover:text-[#222222] transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>{room.sectionHeading}</span>
          </Link>
        </div>

        {/* Title Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <h1 className="text-[24px] sm:text-[26px] font-semibold leading-[30px] tracking-[-0.015em] text-[#222222]">
            {room.fullTitle}
          </h1>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-[8px] hover:bg-[#F7F7F7] text-[14px] font-medium underline cursor-pointer"
            >
              {shareCopied ? (
                <>
                  <Check className="w-4 h-4 text-[#008A05]" />
                  <span>Link copied</span>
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
              onClick={() => toggleWishlist(room)}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-[8px] hover:bg-[#F7F7F7] text-[14px] font-medium underline cursor-pointer"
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

        {/* Same-Property HD Photo Gallery */}
        <section id="photos" className="relative rounded-[16px] overflow-hidden mb-8">
          {room.photos.length >= 5 ? (
            <div className="grid grid-cols-1 md:grid-cols-4 md:grid-rows-2 gap-2 h-[300px] sm:h-[400px] md:h-[440px]">
              <button
                type="button"
                onClick={() => setLightboxIndex(0)}
                className="md:col-span-2 md:row-span-2 relative overflow-hidden bg-[#F2F2F2] cursor-pointer group"
              >
                <img
                  src={room.photos[0]}
                  alt={room.fullTitle}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                />
              </button>
              {room.photos.slice(1, 5).map((photo, idx) => (
                <button
                  key={photo}
                  type="button"
                  onClick={() => setLightboxIndex(idx + 1)}
                  className="hidden md:block relative overflow-hidden bg-[#F2F2F2] cursor-pointer group"
                >
                  <img
                    src={photo}
                    alt={`${room.fullTitle} photo ${idx + 2}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </button>
              ))}
            </div>
          ) : room.photos.length >= 3 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 md:grid-rows-2 gap-2 h-[300px] sm:h-[400px] md:h-[440px]">
              <button
                type="button"
                onClick={() => setLightboxIndex(0)}
                className="md:col-span-2 md:row-span-2 relative overflow-hidden bg-[#F2F2F2] cursor-pointer group"
              >
                <img
                  src={room.photos[0]}
                  alt={room.fullTitle}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                />
              </button>
              {room.photos.slice(1, 3).map((photo, idx) => (
                <button
                  key={photo}
                  type="button"
                  onClick={() => setLightboxIndex(idx + 1)}
                  className="hidden md:block relative overflow-hidden bg-[#F2F2F2] cursor-pointer group"
                >
                  <img
                    src={photo}
                    alt={`${room.fullTitle} photo ${idx + 2}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </button>
              ))}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setLightboxIndex(0)}
              className="w-full h-[300px] sm:h-[400px] md:h-[440px] relative overflow-hidden bg-[#F2F2F2] cursor-pointer group block"
            >
              <img
                src={room.photos[0]}
                alt={room.fullTitle}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
              />
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setTourInitialRoomId(null);
              setLightboxIndex(0);
            }}
            className="absolute bottom-4 right-4 inline-flex items-center gap-2 px-4 py-2 rounded-[8px] bg-white border border-[#222222] text-[14px] font-medium text-[#222222] shadow-sm hover:bg-[#F7F7F7] cursor-pointer"
          >
            <Grid className="w-4 h-4" />
            <span>Show all {room.photos.length} photos</span>
          </button>
        </section>

        {/* Inline Room-by-Room Photo Tour Quick Jump Strip */}
        {room.photoTour && room.photoTour.length > 1 && (
          <section className="mb-8">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-[16px] font-semibold text-[#222222]">
                Photo tour ({room.photos.length} photos · {room.photoTour.length} spaces)
              </h2>
              <button
                type="button"
                onClick={() => {
                  setTourInitialRoomId(null);
                  setLightboxIndex(0);
                }}
                className="text-[13px] font-semibold underline text-[#222222] cursor-pointer"
              >
                Open full tour
              </button>
            </div>
            <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
              {room.photoTour.map((space) => (
                <button
                  key={space.id}
                  type="button"
                  onClick={() => {
                    setTourInitialRoomId(space.id);
                    setLightboxIndex(0);
                  }}
                  className="shrink-0 w-[124px] text-left group cursor-pointer"
                >
                  <div className="w-full aspect-[4/3] rounded-[10px] overflow-hidden bg-[#F2F2F2] mb-1.5 border border-transparent group-hover:border-[#222222] transition-colors">
                    <img
                      src={space.items[0].url}
                      alt={`${space.name} image 1`}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-200"
                    />
                  </div>
                  <div className="text-[13px] font-medium text-[#222222] truncate">
                    {space.name}
                  </div>
                  <div className="text-[11.5px] text-[#6A6A6A]">
                    {space.items.length} photo{space.items.length === 1 ? "" : "s"}
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Two-Column Main Content + Sticky Reservation Card */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_372px] gap-12 lg:gap-16 items-start">
          {/* LEFT COLUMN */}
          <div>
            {/* Subtitle & Property Specs */}
            <div className="pb-6">
              <h2 className="text-[22px] font-semibold leading-[26px] text-[#222222]">
                {room.locationLabel}
              </h2>
              <p className="text-[16px] leading-[22px] text-[#222222] mt-1">
                {room.guests} guests · {room.bedrooms} bedroom{room.bedrooms > 1 ? "s" : ""} ·{" "}
                {room.beds} bed{room.beds > 1 ? "s" : ""} · {room.baths} bath
                {room.baths > 1 ? "s" : ""}
              </p>
            </div>

            {/* Guest Favorite Laurel Card */}
            {room.isGuestFavorite && (
              <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-4 px-6 py-5 mb-6 rounded-[12px] border border-[#DDDDDD]">
                <div className="flex items-center gap-2">
                  <LaurelIcon />
                  <div className="text-center leading-[18px] text-[15px] font-semibold text-[#222222]">
                    <div>Guest</div>
                    <div>favorite</div>
                  </div>
                  <LaurelIcon flip />
                </div>

                <p className="text-[15px] font-medium leading-[20px] text-[#222222] max-w-[260px]">
                  One of the most loved homes on HavenUSA Stays, according to guests
                </p>

                <div className="flex items-center gap-6 shrink-0">
                  <div className="text-center">
                    <div className="text-[22px] font-semibold leading-tight text-[#222222]">
                      {room.rating}
                    </div>
                    <div className="flex items-center justify-center gap-0.5 mt-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <StarIcon key={i} className="w-2.5 h-2.5 text-[#222222]" />
                      ))}
                    </div>
                  </div>
                  <span className="h-9 w-[1px] bg-[#DDDDDD]" />
                  <a href="#reviews" className="text-center hover:underline">
                    <div className="text-[22px] font-semibold leading-tight text-[#222222]">
                      {room.reviewCount}
                    </div>
                    <div className="text-[12px] font-medium text-[#222222]">Reviews</div>
                  </a>
                </div>
              </div>
            )}

            {/* Host Row */}
            <div className="flex flex-wrap items-center justify-between gap-4 py-6 border-b border-[#EBEBEB]">
              <div className="flex items-center gap-4">
                <div
                  className="relative w-11 h-11 rounded-full text-white font-semibold text-[18px] flex items-center justify-center shrink-0 overflow-visible"
                  style={{ backgroundColor: room.hostColor }}
                >
                  {room.hostAvatar ? (
                    <img
                      src={room.hostAvatar}
                      alt={room.hostName}
                      referrerPolicy="no-referrer"
                      className="w-11 h-11 rounded-full object-cover"
                    />
                  ) : (
                    room.hostInitials
                  )}
                  {room.isSuperhost && (
                    <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#FF385C] border-2 border-white flex items-center justify-center">
                      <Award className="w-2.5 h-2.5 text-white" />
                    </span>
                  )}
                </div>
                <div>
                  <div className="text-[16px] font-semibold text-[#222222]">
                    Hosted by {room.hostName}
                  </div>
                  <div className="text-[14px] text-[#6A6A6A]">
                    {room.isSuperhost ? "Superhost · " : ""}
                    {room.hostYears} years hosting
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  window.openAirbnbLiveChat?.(
                    `Hi! I'm interested in booking "${room.fullTitle}" (${formatReadableIso(checkIn)} – ${formatReadableIso(effectiveCheckOut)}, ${totalGuests} guest${totalGuests > 1 ? "s" : ""}).`
                  )
                }
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#222222] text-[13px] font-semibold text-[#222222] hover:bg-[#F7F7F7] transition-colors cursor-pointer"
              >
                <span className="w-2 h-2 rounded-full bg-[#22C55E]" />
                <span>Message host</span>
              </button>
            </div>

            {/* Listing Highlights */}
            <div className="py-7 border-b border-[#EBEBEB] space-y-5">
              {room.highlights.map((h) => (
                <div key={h.title} className="flex items-start gap-5">
                  <div className="mt-0.5 text-[#222222] shrink-0">
                    {h.icon === "location" && <MapPin className="w-6 h-6 stroke-[1.6]" />}
                    {h.icon === "key" && <DoorOpen className="w-6 h-6 stroke-[1.6]" />}
                    {h.icon === "chat" && <MessageSquare className="w-6 h-6 stroke-[1.6]" />}
                    {h.icon === "sparkle" && <Sparkles className="w-6 h-6 stroke-[1.6]" />}
                  </div>
                  <div>
                    <div className="text-[16px] font-medium text-[#222222]">{h.title}</div>
                    <div className="text-[14px] text-[#6A6A6A] mt-0.5">{h.subtitle}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Description */}
            <div className="py-8 border-b border-[#EBEBEB] space-y-4 text-[16px] leading-[24px] text-[#222222]">
              {room.description.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>

            {/* Where you'll sleep */}
            {room.sleepingRooms && room.sleepingRooms.length > 0 && (
              <section className="py-8 border-b border-[#EBEBEB]">
                <h2 className="text-[22px] font-semibold text-[#222222] mb-5">
                  Where you&apos;ll sleep
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {room.sleepingRooms.map((bedRoom) => {
                    const matchingTour = room.photoTour?.find(
                      (t) =>
                        t.name.toLowerCase() === bedRoom.name.toLowerCase()
                    );
                    return (
                      <button
                        key={bedRoom.name}
                        type="button"
                        onClick={() => {
                          setTourInitialRoomId(matchingTour?.id ?? null);
                          setLightboxIndex(0);
                        }}
                        className="text-left group cursor-pointer"
                      >
                        <div className="w-full aspect-[4/3] rounded-[12px] overflow-hidden bg-[#F2F2F2] mb-2.5">
                          <img
                            src={bedRoom.image}
                            alt={bedRoom.name}
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
                          />
                        </div>
                        <div className="text-[15px] font-semibold text-[#222222]">
                          {bedRoom.name}
                        </div>
                        {bedRoom.subtitle && (
                          <div className="text-[13px] text-[#6A6A6A] line-clamp-1 mt-0.5">
                            {bedRoom.subtitle}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </section>
            )}

            {/* What this place offers (Amenities) */}
            <section id="amenities" className="py-8 border-b border-[#EBEBEB]">
              <h2 className="text-[22px] font-semibold text-[#222222] mb-6">
                What this place offers
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-8">
                {room.amenities.slice(0, 8).map((amenity) => (
                  <div key={amenity} className="flex items-center gap-4 text-[16px] text-[#222222]">
                    <AmenityIcon label={amenity} />
                    <span>{amenity}</span>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setAmenitiesModalOpen(true)}
                className="mt-7 px-6 py-3 rounded-[8px] border border-[#222222] text-[15px] font-medium text-[#222222] hover:bg-[#F7F7F7] transition-colors cursor-pointer"
              >
                Show all {room.amenities.length} amenities
              </button>
            </section>

            {/* Live Dynamic Multi-Month Stay Calendar */}
            <section className="py-8 border-b border-[#EBEBEB]">
              <div className="flex items-start justify-between gap-4 mb-5">
                <div>
                  <h2 className="text-[22px] font-semibold text-[#222222]">
                    {nights} night{nights > 1 ? "s" : ""} in {room.city}
                  </h2>
                  <p className="text-[14px] text-[#6A6A6A] mt-1">
                    {formatReadableIso(checkIn)} – {formatReadableIso(effectiveCheckOut)}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    disabled={calendarMonthOffset <= 0}
                    onClick={() =>
                      setCalendarMonthOffset((prev) => Math.max(0, prev - 1))
                    }
                    aria-label="Previous month"
                    className="w-8 h-8 rounded-full border border-[#DDDDDD] hover:border-[#222222] disabled:opacity-30 flex items-center justify-center cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={calendarMonthOffset >= 10}
                    onClick={() =>
                      setCalendarMonthOffset((prev) => Math.min(10, prev + 1))
                    }
                    aria-label="Next month"
                    className="w-8 h-8 rounded-full border border-[#DDDDDD] hover:border-[#222222] disabled:opacity-30 flex items-center justify-center cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {calendarNotice && (
                <div className="mb-4 rounded-[10px] bg-amber-50 border border-amber-200 px-3.5 py-2 text-[13px] text-amber-900">
                  {calendarNotice}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-10">
                {[0, 1].map((offset) => {
                  const base = new Date();
                  const monthDate = new Date(
                    base.getFullYear(),
                    base.getMonth() + calendarMonthOffset + offset,
                    1
                  );
                  const grid = getMonthGrid(
                    monthDate.getFullYear(),
                    monthDate.getMonth()
                  );
                  return (
                    <div key={grid.title}>
                      <h3 className="text-[16px] font-semibold text-center mb-3">
                        {grid.title}
                      </h3>
                      <div className="grid grid-cols-7 text-center text-[12px] font-medium text-[#6A6A6A] mb-1">
                        {WEEKDAYS.map((d, i) => (
                          <span key={i} className="py-1">
                            {d}
                          </span>
                        ))}
                      </div>
                      <div className="grid grid-cols-7 gap-y-1 text-center text-[14px]">
                        {Array.from({ length: grid.leadingBlanks }).map((_, i) => (
                          <span key={`b-${i}`} />
                        ))}
                        {grid.days.map(({ day, iso }) => {
                          const isPast = iso < todayIso;
                          const isBooked = isIsoDateInRanges(iso, blockedRanges);
                          const disabled = isPast || isBooked;
                          const selected =
                            iso === checkIn || iso === effectiveCheckOut;
                          const inRange =
                            checkOut !== null && iso > checkIn && iso < checkOut;
                          return (
                            <button
                              key={iso}
                              type="button"
                              disabled={disabled}
                              title={
                                isBooked
                                  ? "Already booked / held"
                                  : isPast
                                    ? "Past date"
                                    : formatReadableIso(iso)
                              }
                              onClick={() => handleDaySelect(iso)}
                              className={`h-9 w-9 mx-auto rounded-full font-medium transition-colors ${
                                disabled
                                  ? "text-[#CCCCCC] line-through cursor-default"
                                  : selected
                                    ? "bg-[#222222] text-white cursor-pointer"
                                    : inRange
                                      ? "bg-[#F2F2F2] text-[#222222] cursor-pointer"
                                      : "text-[#222222] hover:border hover:border-[#222222] cursor-pointer"
                              }`}
                            >
                              {day}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 flex items-center justify-between text-[12.5px] text-[#6A6A6A]">
                <span>Live availability · Booked dates automatically blocked</span>
                <button
                  type="button"
                  onClick={() => {
                    const fresh = getDefaultStayDates();
                    setCalendarMonthOffset(0);
                    setCalendarNotice(null);
                    setCheckIn(fresh.checkInIso);
                    setCheckOut(fresh.checkOutIso);
                  }}
                  className="text-[14px] font-medium underline text-[#222222] cursor-pointer"
                >
                  Reset dates
                </button>
              </div>
            </section>
          </div>

          {/* RIGHT COLUMN: Sticky Reservation Card */}
          <aside className="hidden lg:block sticky top-[148px]">
            {/* "80% deposit locks dates" pill banner */}
            <div className="flex items-center justify-center gap-2.5 py-3 px-4 mb-4 rounded-[12px] bg-white border border-[#EBEBEB] shadow-[0_6px_16px_rgba(0,0,0,0.08)]">
              <Zap className="w-4 h-4 text-[#FF385C] fill-[#FF385C]/20 shrink-0" />
              <span className="text-[13.5px] font-medium text-[#222222]">
                Instant confirm with <strong>80% deposit</strong> · All fees included
              </span>
            </div>

            {/* Booking Widget */}
            <div className="rounded-[16px] border border-[#DDDDDD] bg-white shadow-[0_8px_24px_rgba(0,0,0,0.12)] p-6">
              <div className="flex items-baseline justify-between gap-2 mb-3">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-[22px] font-semibold underline decoration-[1.5px] underline-offset-4 text-[#222222]">
                    {formatPrice(totalKes, currency)}
                  </span>
                  <span className="text-[14.5px] text-[#6A6A6A]">
                    for {nights} night{nights > 1 ? "s" : ""}
                  </span>
                </div>
                {discountKes > 0 && (
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#E6F4EA] text-[#137333]">
                    -{Math.round(totalDiscountRate * 100)}% OFF
                  </span>
                )}
              </div>

              {/* 1-Click Fast Stay Presets */}
              <div className="flex items-center gap-1.5 mb-3.5">
                {[
                  { label: "2 nights", n: 2 },
                  { label: "3 nights", n: 3 },
                  { label: "7 nights (-10%)", n: 7 },
                ].map((preset) => {
                  const active = nights === preset.n;
                  return (
                    <button
                      key={preset.n}
                      type="button"
                      onClick={() => {
                        const targetEnd = addDaysIso(checkIn, preset.n);
                        if (doesRangeOverlapBlocked(checkIn, targetEnd, blockedRanges)) {
                          setCalendarNotice(
                            "Some dates in that preset are already booked. Choose open dates on the calendar."
                          );
                          return;
                        }
                        setCalendarNotice(null);
                        setCheckOut(targetEnd);
                      }}
                      className={`flex-1 py-1.5 px-2 rounded-[8px] text-[11.5px] font-semibold border transition-colors cursor-pointer ${
                        active
                          ? "bg-[#222222] text-white border-[#222222]"
                          : "bg-[#FAFAFA] text-[#222222] border-[#E5E5E5] hover:border-[#222222]"
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>

              {/* Check-in / Checkout / Guests Grid */}
              <div className="rounded-[10px] border border-[#B0B0B0] mb-3.5">
                <div className="grid grid-cols-2 border-b border-[#B0B0B0]">
                  <div className="p-3 border-r border-[#B0B0B0]">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#222222]">
                      Check-in
                    </div>
                    <div className="text-[14px] text-[#222222] mt-0.5">
                      {formatShortIso(checkIn)}
                    </div>
                  </div>
                  <div className="p-3">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#222222]">
                      Checkout
                    </div>
                    <div className="text-[14px] text-[#222222] mt-0.5">
                      {formatShortIso(effectiveCheckOut)}
                    </div>
                  </div>
                </div>

                {/* Guests Picker */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setGuestsOpen((v) => !v)}
                    className="w-full p-3 flex items-center justify-between text-left cursor-pointer"
                  >
                    <div>
                      <div className="text-[10px] font-bold uppercase tracking-wider text-[#222222]">
                        Guests
                      </div>
                      <div className="text-[14px] text-[#222222] mt-0.5">
                        {totalGuests} guest{totalGuests > 1 ? "s" : ""}
                        {infants > 0 ? `, ${infants} infant${infants > 1 ? "s" : ""}` : ""}
                      </div>
                    </div>
                    <ChevronDown
                      className={`w-5 h-5 text-[#222222] transition-transform ${
                        guestsOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {guestsOpen && (
                    <div className="absolute left-0 right-0 top-full mt-1 bg-white rounded-[12px] border border-[#DDDDDD] shadow-xl p-4 z-30 space-y-4">
                      {[
                        { label: "Adults", sub: "Age 13+", val: adults, min: 1, max: room.guests, set: setAdults },
                        { label: "Children", sub: "Ages 2–12", val: children, min: 0, max: Math.max(0, room.guests - adults), set: setChildren },
                        { label: "Infants", sub: "Under 2", val: infants, min: 0, max: 4, set: setInfants },
                      ].map((row) => (
                        <div key={row.label} className="flex items-center justify-between">
                          <div>
                            <div className="text-[14px] font-semibold">{row.label}</div>
                            <div className="text-[12px] text-[#6A6A6A]">{row.sub}</div>
                          </div>
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              disabled={row.val <= row.min}
                              onClick={() => row.set(Math.max(row.min, row.val - 1))}
                              className="w-7 h-7 rounded-full border border-[#B0B0B0] disabled:opacity-30 flex items-center justify-center cursor-pointer"
                            >
                              −
                            </button>
                            <span className="w-4 text-center text-[14px]">{row.val}</span>
                            <button
                              type="button"
                              disabled={row.val >= row.max}
                              onClick={() => row.set(Math.min(row.max, row.val + 1))}
                              className="w-7 h-7 rounded-full border border-[#B0B0B0] disabled:opacity-30 flex items-center justify-center cursor-pointer"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      ))}
                      <div className="flex justify-end pt-1">
                        <button
                          type="button"
                          onClick={() => setGuestsOpen(false)}
                          className="text-[14px] font-semibold underline cursor-pointer"
                        >
                          Close
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* 80% Deposit Payment Plan Selector */}
              <div className="rounded-[12px] border border-[#EBEBEB] bg-[#FAFAFA] p-2.5 mb-3.5 space-y-1.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#6A6A6A] px-1">
                  Payment Schedule
                </div>
                <button
                  type="button"
                  onClick={() => setDepositPercent(80)}
                  className={`w-full text-left px-3 py-2 rounded-[10px] border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                    depositPercent === 80
                      ? "bg-white border-[#222222] shadow-xs"
                      : "bg-transparent border-transparent hover:bg-white/70"
                  }`}
                >
                  <div>
                    <div className="text-[13px] font-semibold text-[#222222] flex items-center gap-1.5">
                      <span>80% Deposit to Confirm</span>
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-[#FFF0F3] text-[#D70466]">
                        Fastest
                      </span>
                    </div>
                    <div className="text-[11.5px] text-[#6A6A6A]">
                      20% ({formatPrice(Math.round(totalKes * 0.2), currency)}) due at check-in
                    </div>
                  </div>
                  <span className="text-[13.5px] font-bold text-[#222222]">
                    {formatPrice(Math.round(totalKes * 0.8), currency)}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setDepositPercent(100)}
                  className={`w-full text-left px-3 py-2 rounded-[10px] border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                    depositPercent === 100
                      ? "bg-white border-[#222222] shadow-xs"
                      : "bg-transparent border-transparent hover:bg-white/70"
                  }`}
                >
                  <div>
                    <div className="text-[13px] font-semibold text-[#222222]">
                      Pay 100% in Full
                    </div>
                    <div className="text-[11.5px] text-[#6A6A6A]">
                      Nothing due at check-in
                    </div>
                  </div>
                  <span className="text-[13.5px] font-bold text-[#222222]">
                    {formatPrice(totalKes, currency)}
                  </span>
                </button>
              </div>

              {/* Promo Code Box */}
              <div className="mb-3.5">
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Promo code (try WELCOME10)"
                    className="flex-1 h-9 px-3 rounded-[8px] border border-[#DDDDDD] text-[12.5px] text-[#222222] placeholder:text-[#8A8A8A] focus:outline-none focus:border-[#222222]"
                  />
                  <button
                    type="button"
                    onClick={handleApplyPromo}
                    className="px-3.5 h-9 rounded-[8px] bg-[#222222] hover:bg-black text-white text-[12px] font-semibold cursor-pointer"
                  >
                    Apply
                  </button>
                </div>
                {appliedPromo && (
                  <div className="text-[11.5px] text-[#137333] font-medium mt-1">
                    Code <strong>{appliedPromo}</strong> applied — 10% instant savings!
                  </div>
                )}
                {promoError && (
                  <div className="text-[11.5px] text-[#C13515] mt-1">
                    {promoError}
                  </div>
                )}
              </div>

              {/* Account Status Banner */}
              <div
                className={`mb-3 px-3 py-2 rounded-[10px] text-[12px] flex items-center gap-2 ${
                  user
                    ? "bg-[#ECFDF5] text-[#166534] border border-[#BBF7D0]"
                    : "bg-[#FFF7ED] text-[#9A3412] border border-[#FED7AA]"
                }`}
              >
                {user ? (
                  <>
                    <UserCheck className="w-4 h-4 shrink-0" />
                    <span className="truncate">
                      Signed in as <strong>{user.name}</strong> · Ready to book
                    </span>
                  </>
                ) : (
                  <>
                    <Lock className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      Free account required before reserving (takes 15s)
                    </span>
                  </>
                )}
              </div>

              {/* Pink Gradient Reserve Button */}
              <button
                type="button"
                disabled={reserving}
                onClick={startReserveFlow}
                className="w-full h-[50px] rounded-full bg-gradient-to-r from-[#E61E4D] via-[#E31C5F] to-[#D70466] hover:opacity-95 text-white text-[15px] font-semibold transition-opacity cursor-pointer disabled:opacity-60 shadow-sm"
              >
                {user
                  ? `Hold Dates Free · ${depositPercent}% Deposit (${formatPrice(depositKes, currency)})`
                  : `Sign Up & Hold Dates Free (${depositPercent}% Deposit)`}
              </button>

              <button
                type="button"
                onClick={() =>
                  window.openAirbnbLiveChat?.(
                    `Hi! I have a question before paying the ${depositPercent}% deposit for "${room.fullTitle}" (${formatReadableIso(checkIn)} – ${formatReadableIso(effectiveCheckOut)}).`
                  )
                }
                className="w-full mt-2.5 h-[42px] rounded-full border border-[#DDDDDD] hover:border-[#222222] text-[#222222] text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span className="w-2 h-2 rounded-full bg-[#22C55E]" />
                <span>Chat with Customer Support before booking</span>
              </button>

              <button
                type="button"
                onClick={() => setQuoteModalOpen(true)}
                className="w-full mt-2 h-[40px] rounded-full bg-[#F7F7F7] hover:bg-[#EFEFEF] border border-[#E5E5E5] text-[#222222] text-[13px] font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <PhoneCall className="w-3.5 h-3.5 text-[#FF385C]" />
                <span>Email me this quote / Request callback</span>
              </button>

              {/* Trust Badges */}
              <div className="mt-3.5 flex items-center justify-center gap-3 text-[11.5px] text-[#6A6A6A]">
                <span className="inline-flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#22C55E]" />
                  HavenShield Protection
                </span>
                <span>·</span>
                <span>48h free cancel</span>
                <span>·</span>
                <span>Instant code</span>
              </div>

              {/* Clickable Bank & Card Payment Method Icons */}
              <AcceptedPaymentStrip
                selectedValue={paymentMethod}
                onPickMethod={(methodValue) => {
                  setPaymentMethod(methodValue);
                  startReserveFlow();
                }}
              />

              {/* Price & 80% Deposit Breakdown */}
              <div className="mt-4 pt-4 border-t border-[#EBEBEB] space-y-2 text-[13.5px]">
                <div className="flex justify-between">
                  <span className="underline text-[#222222]">
                    {formatPrice(nightlyKes, currency)} × {nights} nights
                  </span>
                  <span>{formatPrice(subtotalKes, currency)}</span>
                </div>
                {discountKes > 0 && (
                  <div className="flex justify-between text-[#137333] font-medium">
                    <span>
                      Savings ({appliedPromo ? `${appliedPromo} + ` : ""}
                      {nights >= 7 ? "Long-stay" : "Promo"})
                    </span>
                    <span>−{formatPrice(discountKes, currency)}</span>
                  </div>
                )}
                <div className="flex justify-between font-semibold text-[14.5px] pt-2.5 border-t border-[#EBEBEB]">
                  <span>Total (all fees included)</span>
                  <span>{formatPrice(totalKes, currency)}</span>
                </div>
                <div className="flex justify-between font-bold text-[14.5px] text-[#D70466]">
                  <span>Due today ({depositPercent}% deposit)</span>
                  <span>{formatPrice(depositKes, currency)}</span>
                </div>
                {balanceKes > 0 && (
                  <div className="flex justify-between text-[12.5px] text-[#6A6A6A]">
                    <span>Remaining 20% due at check-in</span>
                    <span>{formatPrice(balanceKes, currency)}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-5 text-center">
              <button
                type="button"
                onClick={() => setAuthOpen(true)}
                className="inline-flex items-center gap-2 text-[14px] font-medium text-[#6A6A6A] underline hover:text-[#222222] cursor-pointer"
              >
                <Flag className="w-4 h-4" />
                <span>Report this listing</span>
              </button>
            </div>
          </aside>
        </div>

        {/* REVIEWS SECTION (Real 6-Category Ratings + Real Guest Review Insights) */}
        <section id="reviews" className="py-10 border-b border-[#EBEBEB]">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div className="flex items-center gap-2 text-[22px] font-semibold text-[#222222]">
              <StarIcon className="w-5 h-5" />
              <span>
                {room.rating} · {room.reviewCount} reviews
              </span>
            </div>
            {room.qualityBadge && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F7F7F7] border border-[#DDDDDD] text-[13px] font-semibold text-[#222222]">
                <Award className="w-3.5 h-3.5 text-[#FF385C]" />
                {room.qualityBadge}
              </span>
            )}
          </div>

          {/* 6-Category Ratings Breakdown (Cleanliness, Accuracy, Check-in, Communication, Location, Value) */}
          {room.categoryRatings && room.categoryRatings.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 pb-8 mb-8 border-b border-[#EBEBEB]">
              {room.categoryRatings.map((cat) => (
                <div
                  key={cat.label}
                  className="p-3.5 rounded-[12px] border border-[#EBEBEB] bg-[#FAFAFA]"
                >
                  <div className="text-[13px] font-medium text-[#6A6A6A]">
                    {cat.label}
                  </div>
                  <div className="text-[20px] font-semibold text-[#222222] mt-1">
                    {cat.rating}
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-[#E5E5E5] mt-2 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#222222]"
                      style={{ width: `${Math.round(cat.percentage * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Real Guest Review Highlights (from actual verified stays at this property) */}
          {room.reviewTags && room.reviewTags.length > 0 ? (
            <div>
              <h3 className="text-[16px] font-semibold text-[#222222] mb-4">
                What guests loved most about this home
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {room.reviewTags.slice(0, 8).map((tag) => (
                  <div
                    key={tag.name}
                    className="p-4 rounded-[14px] border border-[#EBEBEB] bg-white space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[15px] font-semibold text-[#222222]">
                        {tag.name}
                      </span>
                      {tag.count > 0 && (
                        <span className="text-[12px] font-medium px-2.5 py-0.5 rounded-full bg-[#F7F7F7] text-[#6A6A6A]">
                          {tag.count} guest mentions
                        </span>
                      )}
                    </div>
                    <p className="text-[14.5px] leading-[21px] text-[#222222]">
                      &ldquo;{tag.summary}&rdquo;
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-8">
              {room.reviews.map((rev) => (
                <div key={rev.id} className="space-y-2.5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#222222] text-white font-semibold flex items-center justify-center text-[15px]">
                      {rev.author.slice(0, 1)}
                    </div>
                    <div>
                      <div className="text-[15px] font-semibold text-[#222222]">
                        {rev.author}
                      </div>
                      <div className="text-[13px] text-[#6A6A6A]">
                        {rev.location}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 text-[13px] text-[#222222]">
                    <span className="inline-flex gap-0.5">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <StarIcon key={i} className="w-2.5 h-2.5" />
                      ))}
                    </span>
                    <span>·</span>
                    <span className="font-medium">{rev.date}</span>
                  </div>
                  <p className="text-[15px] leading-[22px] text-[#222222]">
                    {rev.comment}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* LOCATION MAP + REAL NEIGHBORHOOD SUMMARY */}
        <section id="location" className="py-10 border-b border-[#EBEBEB]">
          <h2 className="text-[22px] font-semibold text-[#222222] mb-1">
            Where you&apos;ll be
          </h2>
          <p className="text-[15px] text-[#6A6A6A] mb-5">
            {room.locationName || `${room.city}, ${room.country}`}
          </p>
          <div className="w-full h-[360px] sm:h-[420px] rounded-[16px] overflow-hidden border border-[#EBEBEB]">
            <AirbnbMap
              listings={[room]}
              currency={currency}
              singleRoomPin={{
                lat: room.lat ?? 34.0736,
                lng: room.lng ?? -118.4004,
                label: room.fullTitle,
              }}
            />
          </div>
          {room.locationSummary ? (
            <p className="text-[15px] leading-[22px] text-[#222222] mt-5 max-w-[780px]">
              {room.locationSummary}
            </p>
          ) : (
            <p className="text-[13px] text-[#6A6A6A] mt-3">
              Exact location provided after booking.
            </p>
          )}
        </section>

        {/* MEET YOUR HOST (Real Host Profile, Bio, Response Rate & Stats) */}
        {room.hostProfile && (
          <section className="py-10 border-b border-[#EBEBEB]">
            <h2 className="text-[22px] font-semibold text-[#222222] mb-6">
              Meet your host
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-8 items-start">
              {/* Host Passport Card */}
              <div className="rounded-[20px] border border-[#EBEBEB] bg-white shadow-[0_6px_20px_rgba(0,0,0,0.08)] p-6 flex items-center justify-between gap-6">
                <div className="flex flex-col items-center text-center flex-1">
                  <div
                    className="relative w-20 h-20 rounded-full text-white font-bold text-[28px] flex items-center justify-center shrink-0"
                    style={{ backgroundColor: room.hostColor }}
                  >
                    {room.hostProfile.avatar ? (
                      <img
                        src={room.hostProfile.avatar}
                        alt={room.hostProfile.name}
                        referrerPolicy="no-referrer"
                        className="w-20 h-20 rounded-full object-cover"
                      />
                    ) : (
                      room.hostInitials
                    )}
                    {room.hostProfile.isSuperhost && (
                      <span className="absolute -bottom-0.5 -right-0.5 w-6 h-6 rounded-full bg-[#FF385C] border-2 border-white flex items-center justify-center">
                        <Award className="w-3.5 h-3.5 text-white" />
                      </span>
                    )}
                  </div>
                  <div className="text-[22px] font-bold text-[#222222] mt-3">
                    {room.hostProfile.name}
                  </div>
                  <div className="text-[13px] font-medium text-[#6A6A6A]">
                    {room.hostProfile.isSuperhost ? "Superhost" : "Verified Host"}
                  </div>
                </div>

                <div className="flex flex-col divide-y divide-[#EBEBEB] w-[108px] shrink-0">
                  {typeof room.hostProfile.reviewCount === "number" && (
                    <div className="pb-2.5">
                      <div className="text-[18px] font-bold text-[#222222]">
                        {room.hostProfile.reviewCount}
                      </div>
                      <div className="text-[11px] font-medium text-[#6A6A6A]">
                        Reviews
                      </div>
                    </div>
                  )}
                  {typeof room.hostProfile.ratingAverage === "number" && (
                    <div className="py-2.5">
                      <div className="text-[18px] font-bold text-[#222222] inline-flex items-center gap-1">
                        {room.hostProfile.ratingAverage.toFixed(2)}
                        <StarIcon className="w-3 h-3" />
                      </div>
                      <div className="text-[11px] font-medium text-[#6A6A6A]">
                        Rating
                      </div>
                    </div>
                  )}
                  <div className="pt-2.5">
                    <div className="text-[18px] font-bold text-[#222222]">
                      {room.hostProfile.yearsHosting}
                    </div>
                    <div className="text-[11px] font-medium text-[#6A6A6A]">
                      Years hosting
                    </div>
                  </div>
                </div>
              </div>

              {/* Host Bio, Highlights & Response Stats */}
              <div className="space-y-4">
                {room.hostProfile.isSuperhost && (
                  <div>
                    <h3 className="text-[17px] font-semibold text-[#222222]">
                      {room.hostProfile.name} is a Superhost
                    </h3>
                    <p className="text-[14px] text-[#6A6A6A] mt-1">
                      Superhosts are experienced, highly rated hosts committed to providing great stays for guests.
                    </p>
                  </div>
                )}

                {room.hostProfile.about && (
                  <p className="text-[15px] leading-[23px] text-[#222222] whitespace-pre-line">
                    {room.hostProfile.about}
                  </p>
                )}

                {room.hostProfile.highlights && room.hostProfile.highlights.length > 0 && (
                  <ul className="space-y-1.5 text-[14px] text-[#222222]">
                    {room.hostProfile.highlights.slice(0, 4).map((hl) => (
                      <li key={hl} className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-[#222222] mt-0.5 shrink-0" />
                        <span>{hl}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {(room.hostProfile.responseRateText || room.hostProfile.responseTimeText) && (
                  <div className="pt-2 text-[14px] text-[#6A6A6A] space-y-0.5">
                    {room.hostProfile.responseRateText && (
                      <div>{room.hostProfile.responseRateText}</div>
                    )}
                    {room.hostProfile.responseTimeText && (
                      <div>{room.hostProfile.responseTimeText}</div>
                    )}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() =>
                    window.openAirbnbLiveChat?.(
                      `Hi! I have a question for ${room.hostProfile?.name ?? room.hostName} about "${room.fullTitle}".`
                    )
                  }
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[10px] bg-[#222222] hover:bg-black text-white text-[14px] font-semibold cursor-pointer"
                >
                  Message host
                </button>
              </div>
            </div>
          </section>
        )}

        {/* THINGS TO KNOW (Real House Rules, Safety & Property, Cancellation Policy) */}
        {((room.houseRules && room.houseRules.length > 0) ||
          (room.safetyItems && room.safetyItems.length > 0)) && (
          <section className="py-10 border-b border-[#EBEBEB]">
            <h2 className="text-[22px] font-semibold text-[#222222] mb-6">
              Things to know
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div>
                <h3 className="text-[16px] font-semibold text-[#222222] mb-3">
                  House rules
                </h3>
                <ul className="space-y-2.5 text-[14.5px] text-[#222222]">
                  {(room.houseRules ?? []).slice(0, 8).map((rule) => (
                    <li key={rule.title}>
                      <div className="font-medium">{rule.title}</div>
                      {rule.description && (
                        <div className="text-[13px] text-[#6A6A6A] mt-0.5">
                          {rule.description}
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-[16px] font-semibold text-[#222222] mb-3">
                  Safety &amp; property
                </h3>
                <ul className="space-y-2.5 text-[14.5px] text-[#222222]">
                  {(room.safetyItems ?? []).slice(0, 8).map((item) => (
                    <li key={item.title}>
                      <div className="font-medium">{item.title}</div>
                      {item.description && (
                        <div className="text-[13px] text-[#6A6A6A] mt-0.5">
                          {item.description}
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-[16px] font-semibold text-[#222222] mb-3">
                  Cancellation &amp; hold policy
                </h3>
                <ul className="space-y-2.5 text-[14.5px] text-[#222222]">
                  <li>Free 24-hour date hold with $0.00 charged on the site.</li>
                  <li>Free cancellation up to 48 hours before check-in.</li>
                  <li>HavenShield Protection included on every verified stay.</li>
                </ul>
              </div>
            </div>
          </section>
        )}

        <section className="py-10">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-[22px] font-semibold text-[#222222]">
              More places to stay in {room.city}
            </h2>
            <Link
              href={`/s/${room.sectionId}`}
              className="text-[14px] font-semibold underline text-[#222222]"
            >
              See all
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {relatedListings.map((item) => (
                <ListingCard
                  key={item.id}
                  listing={item}
                  currency={currency}
                  isWishlisted={wishlistedIds.has(item.id)}
                  onToggleWishlist={toggleRelatedWishlist}
                />
            ))}
          </div>
        </section>
      </main>

      {/* Mobile Sticky Reserve Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-[#EBEBEB] px-5 py-3 flex items-center justify-between gap-3">
        <div>
          <div className="text-[15px] font-bold text-[#222222]">
            {formatPrice(depositKes, currency)}{" "}
            <span className="text-[12px] font-medium text-[#D70466]">
              ({depositPercent}% deposit)
            </span>
          </div>
          <div className="text-[12px] text-[#6A6A6A]">
            {formatReadableIso(checkIn)} – {formatReadableIso(effectiveCheckOut)} · Total {formatPrice(totalKes, currency)}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setQuoteModalOpen(true)}
            className="px-3.5 py-3 rounded-full border border-[#DDDDDD] bg-[#F7F7F7] text-[#222222] text-[13px] font-semibold cursor-pointer"
          >
            Quote
          </button>
          <button
            type="button"
            disabled={reserving}
            onClick={startReserveFlow}
            className="px-5 py-3 rounded-full bg-gradient-to-r from-[#E61E4D] via-[#E31C5F] to-[#D70466] text-white text-[14px] font-semibold cursor-pointer disabled:opacity-60"
          >
            {user ? "Reserve" : "Sign up & Book"}
          </button>
        </div>
      </div>

      <AirbnbFooter
        currency={currency}
        onOpenCurrency={() => setCurrencyOpen(true)}
      />

      {/* Authentic Airbnb Room-by-Room Photo Tour Modal */}
      <PhotoTourModal
        open={lightboxIndex !== null}
        initialPhotoUrl={
          lightboxIndex !== null ? (room.photos[lightboxIndex] ?? null) : null
        }
        initialRoomId={tourInitialRoomId}
        roomTitle={room.fullTitle}
        photos={room.photos}
        photoTour={room.photoTour}
        saved={saved}
        copied={shareCopied}
        onShare={handleShare}
        onToggleSave={() => toggleWishlist(room)}
        onClose={() => {
          setLightboxIndex(null);
          setTourInitialRoomId(null);
        }}
      />

      {/* Amenities Modal */}
      {amenitiesModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setAmenitiesModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[640px] max-h-[82vh] overflow-y-auto bg-white rounded-[16px] shadow-2xl p-6"
          >
            <div className="flex items-center justify-between pb-4 border-b border-[#EBEBEB]">
              <h3 className="text-[20px] font-semibold">What this place offers</h3>
              <button
                type="button"
                onClick={() => setAmenitiesModalOpen(false)}
                className="w-8 h-8 rounded-full hover:bg-[#F7F7F7] flex items-center justify-center cursor-pointer"
              >
                <CloseIcon className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="mt-4 space-y-6">
              {room.amenityGroups && room.amenityGroups.length > 0 ? (
                room.amenityGroups.map((grp) => (
                  <div key={grp.title}>
                    <h4 className="text-[16px] font-semibold text-[#222222] mb-2">
                      {grp.title}
                    </h4>
                    <div className="divide-y divide-[#EBEBEB]">
                      {grp.items.map((item) => (
                        <div
                          key={`${grp.title}-${item.title}`}
                          className="flex items-start gap-4 py-3.5 text-[15px]"
                        >
                          <div className={item.available ? "text-[#222222] mt-0.5" : "text-[#B0B0B0] mt-0.5"}>
                            <AmenityIcon label={item.title} />
                          </div>
                          <div>
                            <div
                              className={
                                item.available
                                  ? "text-[#222222]"
                                  : "text-[#8A8A8A] line-through"
                              }
                            >
                              {item.title}
                            </div>
                            {item.subtitle && (
                              <div className="text-[13px] text-[#6A6A6A] mt-0.5">
                                {item.subtitle}
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              ) : (
                <div className="divide-y divide-[#EBEBEB]">
                  {room.amenities.map((amenity) => (
                    <div key={amenity} className="flex items-center gap-4 py-4 text-[16px]">
                      <AmenityIcon label={amenity} />
                      <span>{amenity}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Concierge 24-Hour Free Hold & Verified Property Manager Checkout Modal */}
      {checkoutOpen && user && (
        <div
          className="fixed inset-0 z-[700] bg-black/55 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={handleCloseCheckout}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Hold dates free and arrange deposit with Property Manager"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[600px] max-h-[90vh] overflow-y-auto bg-white rounded-[20px] shadow-2xl p-6"
          >
            <div className="flex items-center justify-between pb-4 border-b border-[#EBEBEB]">
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/sites/airbnb/email/business-avatar.png"
                  alt="USA Stays Concierge"
                  className="w-10 h-10 rounded-full shrink-0"
                />
                <div>
                  <div className="flex items-center gap-1.5">
                    <h3 className="text-[18px] font-semibold text-[#222222]">
                      Hold Dates Free (24h)
                    </h3>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/sites/airbnb/email/verified-badge.png"
                      alt="Verified Business"
                      className="w-4 h-4 shrink-0"
                    />
                  </div>
                  <p className="text-[12.5px] text-[#6A6A6A] mt-0.5">
                    Guest: {user.name} · No payment taken on this screen
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleCloseCheckout}
                className="w-8 h-8 rounded-full hover:bg-[#F7F7F7] flex items-center justify-center cursor-pointer"
              >
                <CloseIcon className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* 3-Step Verified Concierge Trust Strip */}
            <div className="grid grid-cols-3 gap-2 py-3.5 border-b border-[#EBEBEB] text-center">
              {[
                { step: "1", label: "Lock Dates Free", sub: "24-hr written hold" },
                { step: "2", label: "Chat w/ Manager", sub: "Verified invoice" },
                { step: "3", label: `${depositPercent}% Deposit`, sub: "Keys & receipt" },
              ].map((item) => (
                <div
                  key={item.step}
                  className="rounded-[12px] bg-[#F7F8FA] border border-[#EBEBEB] px-2 py-2"
                >
                  <div className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#222222] text-white text-[11px] font-bold mb-1">
                    {item.step}
                  </div>
                  <div className="text-[12px] font-semibold text-[#222222]">
                    {item.label}
                  </div>
                  <div className="text-[10.5px] text-[#6A6A6A]">{item.sub}</div>
                </div>
              ))}
            </div>

            {/* Listing Summary */}
            <div className="flex items-center gap-3.5 py-4 border-b border-[#EBEBEB]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={room.photos[0]}
                alt={room.fullTitle}
                className="w-20 h-20 rounded-[12px] object-cover shrink-0"
              />
              <div className="min-w-0">
                <div className="text-[14.5px] font-semibold text-[#222222] line-clamp-2">
                  {room.fullTitle}
                </div>
                <div className="text-[12.5px] text-[#6A6A6A] mt-0.5">
                  {formatReadableIso(checkIn)} – {formatReadableIso(effectiveCheckOut)} · {totalGuests} guest{totalGuests > 1 ? "s" : ""}
                </div>
                <div className="inline-flex items-center gap-1 text-[12.5px] font-medium mt-1">
                  <StarIcon className="w-2.5 h-2.5" />
                  <span>{room.rating}</span>
                  <span className="text-[#6A6A6A]">({room.reviewCount} reviews)</span>
                </div>
              </div>
            </div>

            {/* Mandatory Guest Personal & Contact Information */}
            <div
              ref={contactSectionRef}
              className="py-4 border-b border-[#EBEBEB] space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13.5px] font-semibold text-[#222222]">
                  Personal &amp; Contact Information{" "}
                  <span className="text-[#D70466]">*</span>
                </span>
                <span
                  className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border shrink-0 ${
                    isPersonalInfoComplete
                      ? "bg-[#ECFDF5] text-[#137333] border-[#BBF7D0]"
                      : "bg-[#FFF0F3] text-[#D70466] border-[#FFD4DD]"
                  }`}
                >
                  {isPersonalInfoComplete
                    ? "✓ Ready to reserve"
                    : "Required to reserve"}
                </span>
              </div>
              <p className="text-[11.5px] text-[#6A6A6A] -mt-1">
                Required so your Property Manager can verify your hold, send your invoice, and reach you with check-in keys.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-[#484848] mb-1">
                    Full Legal Name <span className="text-[#D70466]">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={checkoutName}
                    onChange={(e) => {
                      setCheckoutName(e.target.value);
                      if (bookingError) setBookingError(null);
                    }}
                    placeholder="Alex Johnson"
                    className={`w-full h-9 px-3 rounded-[9px] border text-[13px] text-[#222222] focus:outline-none ${
                      contactAttempted && !isNameValid
                        ? "border-[#DC2626] bg-[#FEF2F2]"
                        : "border-[#D4D4D4] focus:border-[#222222]"
                    }`}
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#484848] mb-1">
                    Phone / SMS / WhatsApp <span className="text-[#D70466]">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    value={checkoutPhone}
                    onChange={(e) => {
                      setCheckoutPhone(e.target.value);
                      if (bookingError) setBookingError(null);
                    }}
                    placeholder="+1 (555) 234-5678"
                    className={`w-full h-9 px-3 rounded-[9px] border text-[13px] text-[#222222] focus:outline-none ${
                      contactAttempted && !isPhoneValid
                        ? "border-[#DC2626] bg-[#FEF2F2]"
                        : "border-[#D4D4D4] focus:border-[#222222]"
                    }`}
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-[#484848] mb-1">
                    Email Address <span className="text-[#D70466]">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={checkoutEmail}
                    onChange={(e) => {
                      setCheckoutEmail(e.target.value);
                      if (bookingError) setBookingError(null);
                    }}
                    placeholder="you@example.com"
                    className={`w-full h-9 px-3 rounded-[9px] border text-[13px] text-[#222222] focus:outline-none ${
                      contactAttempted && !isEmailValid
                        ? "border-[#DC2626] bg-[#FEF2F2]"
                        : "border-[#D4D4D4] focus:border-[#222222]"
                    }`}
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#484848] mb-1">
                    Home City &amp; State / Country <span className="text-[#D70466]">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={checkoutLocation}
                    onChange={(e) => {
                      setCheckoutLocation(e.target.value);
                      if (bookingError) setBookingError(null);
                    }}
                    placeholder="e.g. Dallas, TX"
                    className={`w-full h-9 px-3 rounded-[9px] border text-[13px] text-[#222222] focus:outline-none ${
                      contactAttempted && !isLocationValid
                        ? "border-[#DC2626] bg-[#FEF2F2]"
                        : "border-[#D4D4D4] focus:border-[#222222]"
                    }`}
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#484848] mb-1">
                  Arrival Time / Special Request (optional)
                </label>
                <input
                  type="text"
                  value={guestNotes}
                  onChange={(e) => setGuestNotes(e.target.value)}
                  placeholder="e.g. Arriving ~4 PM, need parking or early check-in"
                  className="w-full h-9 px-3 rounded-[9px] border border-[#D4D4D4] text-[13px] text-[#222222] focus:outline-none focus:border-[#222222]"
                />
              </div>
              <div>
                <div className="text-[11px] font-semibold text-[#484848] mb-1.5">
                  Preferred way to reach you <span className="text-[#D70466]">*</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {CONTACT_CHANNELS.map((channel) => (
                    <button
                      key={channel}
                      type="button"
                      onClick={() => setPreferredContact(channel)}
                      className={`px-2.5 py-1 rounded-full text-[11.5px] font-semibold border transition-colors cursor-pointer ${
                        preferredContact === channel
                          ? "bg-[#222222] text-white border-[#222222]"
                          : "bg-white text-[#484848] border-[#DDDDDD] hover:border-[#222222]"
                      }`}
                    >
                      {channel}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* All US Bank, Card & Wallet Deposit Payment Methods */}
            <div className="py-4 border-b border-[#EBEBEB]">
              <PaymentMethodsPicker
                selectedValue={paymentMethod}
                onSelect={setPaymentMethod}
                depositPercent={depositPercent}
              />
            </div>

            {/* Deposit Schedule Summary */}
            <div className="py-4 space-y-2 text-[14px]">
              <div className="flex justify-between">
                <span className="text-[#6A6A6A]">
                  {formatPrice(nightlyKes, currency)} × {nights} nights
                </span>
                <span>{formatPrice(subtotalKes, currency)}</span>
              </div>
              {discountKes > 0 && (
                <div className="flex justify-between text-[#137333] font-medium">
                  <span>Discount applied</span>
                  <span>−{formatPrice(discountKes, currency)}</span>
                </div>
              )}
              <div className="flex justify-between font-semibold pt-2 border-t border-[#EBEBEB]">
                <span>Total Trip Price</span>
                <span>{formatPrice(totalKes, currency)}</span>
              </div>
              <div className="flex justify-between items-center rounded-[12px] bg-[#F2FBF4] border border-[#B7E4C7] px-3.5 py-2.5 mt-2">
                <div>
                  <div className="text-[14px] font-bold text-[#137333]">
                    Charged Today on Website: $0.00
                  </div>
                  <div className="text-[11.5px] text-[#1B4332]">
                    {depositPercent}% deposit ({formatPrice(depositKes, currency)}) is verified directly with your Property Manager
                  </div>
                </div>
                <span className="text-[15px] font-bold text-[#137333] shrink-0">
                  24h Free Hold
                </span>
              </div>
              {balanceKes > 0 && (
                <div className="flex justify-between text-[13px] text-[#6A6A6A] px-1">
                  <span>Remaining 20% balance (due at check-in)</span>
                  <span className="font-semibold text-[#222222]">
                    {formatPrice(balanceKes, currency)}
                  </span>
                </div>
              )}
            </div>

            {bookingError && (
              <div className="mb-3 rounded-[10px] bg-[#FEF2F2] border border-[#FECACA] px-3.5 py-2.5 text-[13px] text-[#B91C1C]">
                {bookingError}
              </div>
            )}

            <button
              type="button"
              disabled={reserving}
              onClick={() => void handleConfirmDepositBooking()}
              className={`w-full h-[50px] rounded-full text-white text-[15px] font-semibold cursor-pointer disabled:opacity-60 transition-all ${
                isPersonalInfoComplete
                  ? "bg-gradient-to-r from-[#E61E4D] via-[#E31C5F] to-[#D70466] hover:opacity-95"
                  : "bg-[#6A6A6A] hover:bg-[#525252]"
              }`}
            >
              {reserving
                ? "Locking your 24-hour hold..."
                : isPersonalInfoComplete
                  ? "Hold Dates Free & Connect with Property Manager"
                  : "Fill Required Personal Info Above to Reserve"}
            </button>

            <p className="text-center text-[11.5px] text-[#6A6A6A] mt-3">
              No card stored on site · Official written invoice emailed instantly · Free cancellation up to 48h before check-in
            </p>
          </div>
        </div>
      )}

      {/* 24-Hour Reservation Hold Confirmation Modal + 1-Click Live Manager Chat */}
      {bookingConfirmed && (
        <div
          className="fixed inset-0 z-[700] bg-black/50 flex items-center justify-center p-4"
          onClick={() => setBookingConfirmed(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[510px] max-h-[90vh] overflow-y-auto bg-white rounded-[20px] shadow-2xl p-6"
          >
            <div className="flex items-center justify-between pb-4 border-b border-[#EBEBEB]">
              <div>
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-900 text-[11px] font-bold mb-1">
                  {bookingConfirmed.status}
                </span>
                <h3 className="text-[18px] font-semibold text-[#222222]">
                  Dates Held for 24 Hours ({bookingConfirmed.confirmationCode})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setBookingConfirmed(null)}
                className="w-8 h-8 rounded-full hover:bg-[#F7F7F7] flex items-center justify-center cursor-pointer"
              >
                <CloseIcon className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex items-center gap-4 py-4 border-b border-[#EBEBEB]">
              <img
                src={room.photos[0]}
                alt={room.fullTitle}
                className="w-20 h-20 rounded-[12px] object-cover shrink-0"
              />
              <div className="min-w-0">
                <div className="text-[15px] font-semibold text-[#222222] line-clamp-2">
                  {room.fullTitle}
                </div>
                <div className="text-[13px] text-[#6A6A6A] mt-0.5">{room.locationLabel}</div>
                <div className="inline-flex items-center gap-1 text-[13px] font-medium mt-1">
                  <StarIcon className="w-2.5 h-2.5" />
                  <span>{room.rating}</span>
                  <span className="text-[#6A6A6A]">({room.reviewCount})</span>
                </div>
              </div>
            </div>

            <div className="py-4 space-y-2 text-[14px]">
              <div className="flex justify-between">
                <span className="text-[#6A6A6A]">Reserved for</span>
                <span className="font-medium">
                  {bookingConfirmed.guestName ?? user?.name}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6A6A6A]">Dates</span>
                <span className="font-medium">
                  {bookingConfirmed.checkInLabel} – {bookingConfirmed.checkOutLabel}
                </span>
              </div>
              <div className="flex justify-between items-center gap-2">
                <span className="text-[#6A6A6A]">Preferred Payment</span>
                <span className="inline-flex items-center gap-2 font-medium">
                  <PaymentMethodIcon
                    id={
                      PAYMENT_METHODS.find(
                        (m) =>
                          m.value ===
                          (bookingConfirmed.paymentMethod ?? paymentMethod)
                      )?.id ?? "zelle"
                    }
                    className="w-7 h-5 rounded-[4px]"
                  />
                  <span>{bookingConfirmed.paymentMethod ?? paymentMethod}</span>
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#EBEBEB] font-semibold text-[#9F1239]">
                <span>
                  {bookingConfirmed.depositPercent ?? 80}% Deposit (via Property Manager)
                </span>
                <span>{formatPrice(depositKes, currency)}</span>
              </div>
              {balanceKes > 0 && (
                <div className="flex justify-between text-[13px] text-[#6A6A6A]">
                  <span>Remaining 20% due at check-in</span>
                  <span className="font-semibold text-[#222222]">
                    {formatPrice(balanceKes, currency)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-[15px] font-semibold pt-1">
                <span>Total Stay</span>
                <span>{formatPrice(totalKes, currency)}</span>
              </div>
            </div>

            <div className="rounded-[12px] bg-[#F2FBF4] border border-[#B7E4C7] px-4 py-3 text-[12.5px] text-[#1B4332] mb-4 space-y-1">
              <p className="font-semibold">
                Next Step: Chat directly with your Property Manager to finalize your {bookingConfirmed.depositPercent ?? 80}% deposit.
              </p>
              <p>
                Your written hold summary & code <strong>{bookingConfirmed.confirmationCode}</strong> have been emailed to you and saved in Trips. Nothing has been charged yet.
              </p>
            </div>

            {stripeError && (
              <div className="mb-3 rounded-[10px] bg-[#FEF2F2] border border-[#FECACA] px-3.5 py-2 text-[12.5px] text-[#B91C1C]">
                {stripeError}
              </div>
            )}

            {stripeConfigured && (
              <button
                type="button"
                disabled={stripeRedirecting}
                onClick={() =>
                  void handlePayWithStripe(bookingConfirmed.confirmationCode)
                }
                className="w-full h-[46px] mb-2.5 px-4 rounded-full bg-[#635BFF] hover:bg-[#5249F5] text-white text-[14px] font-semibold flex items-center justify-center cursor-pointer disabled:opacity-60"
              >
                {stripeRedirecting
                  ? "Opening secure Stripe Checkout..."
                  : `Pay ${bookingConfirmed.depositPercent ?? 80}% Deposit Now via Stripe ($${(bookingConfirmed.depositUsd ?? bookingConfirmed.totalUsd).toLocaleString()} USD)`}
              </button>
            )}

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  const code = bookingConfirmed.confirmationCode;
                  const method = bookingConfirmed.paymentMethod ?? paymentMethod;
                  const depositAmt =
                    bookingConfirmed.depositUsd ?? bookingConfirmed.totalUsd;
                  const balanceAmt = bookingConfirmed.balanceDueUsd ?? 0;
                  setBookingConfirmed(null);
                  window.openAirbnbLiveChat?.(
                    `Hi Property Manager! I placed a 24-hour reservation hold (${code}) for "${room.fullTitle}" (${bookingConfirmed.checkInLabel} – ${bookingConfirmed.checkOutLabel}, ${bookingConfirmed.guests} guest${bookingConfirmed.guests > 1 ? "s" : ""}). Preferred payment: ${method}. ${depositPercent}% Deposit: $${depositAmt.toLocaleString()} USD${balanceAmt > 0 ? ` (20% balance $${balanceAmt.toLocaleString()} at check-in)` : ""}. Please share my verified payment instructions!`
                  );
                }}
                className="flex-1 h-[46px] px-4 rounded-full bg-gradient-to-r from-[#E61E4D] via-[#E31C5F] to-[#D70466] text-white text-[14px] font-semibold flex items-center justify-center hover:opacity-95 cursor-pointer"
              >
                Chat with Property Manager Now
              </button>
              <Link
                href="/trips"
                className="px-5 h-[46px] rounded-full border border-[#222222] text-[#222222] text-[13.5px] font-semibold hover:bg-[#F7F7F7] flex items-center justify-center"
              >
                View Trips
              </Link>
            </div>
          </div>
        </div>
      )}

      <AuthModal
        open={authOpen}
        reason={authReason}
        onAuthenticated={handleAuthenticated}
        onClose={() => {
          setAuthOpen(false);
          setAuthReason(undefined);
          setPendingCheckoutAfterAuth(false);
        }}
      />
      <LanguageCurrencyModal
        open={currencyOpen}
        currency={currency}
        onSelectCurrency={setCurrency}
        onClose={() => setCurrencyOpen(false)}
      />
      <QuoteCallbackModal
        open={quoteModalOpen}
        onClose={() => setQuoteModalOpen(false)}
        user={user}
        roomId={room.id}
        roomTitle={room.fullTitle}
        roomImage={room.photos[0]}
        rating={room.rating}
        reviewCount={room.reviewCount}
        city={`${room.city}, ${room.country}`}
        checkInLabel={formatReadableIso(checkIn)}
        checkOutLabel={formatReadableIso(effectiveCheckOut)}
        nights={nights}
        guests={totalGuests}
        totalUsd={Math.max(1, Math.round(totalKes / 129))}
        totalFormatted={formatPrice(totalKes, currency)}
        depositPercent={depositPercent}
        depositFormatted={formatPrice(depositKes, currency)}
        paymentMethod={paymentMethod}
      />
      <BecomeHostModal open={hostOpen} onClose={() => setHostOpen(false)} />
    </div>
  );
}

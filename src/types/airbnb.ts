export type NavCategoryId =
  | "all"
  | "homes"
  | "hotels"
  | "experiences"
  | "services";

export interface NavCategory {
  id: NavCategoryId;
  label: string;
  icon: string;
  activeIcon?: string;
}

export interface ListingItem {
  id: string;
  title: string;
  headline?: string;
  priceUsd?: number;
  priceKes: number;
  nights: string;
  rating: string;
  reviewCount?: number;
  isGuestFavorite: boolean;
  bedrooms?: number;
  beds?: number;
  baths?: number;
  image: string;
  photos?: string[];
  href: string;
  city?: string;
  state?: string;
  stateFull?: string;
  region?: string;
  country?: string;
  lat?: number;
  lng?: number;
}

export interface ListingSection {
  id: string;
  heading: string;
  href: string;
  categories: NavCategoryId[];
  city?: string;
  state?: string;
  stateFull?: string;
  region?: string;
  country?: string;
  lat?: number;
  lng?: number;
  totalCount?: number;
  listings: ListingItem[];
}

export interface LocationSuggestion {
  id: string;
  name: string;
  subtitle: string;
  query: string;
  kind: "city" | "state" | "region" | "neighborhood";
  count: number;
  lat: number;
  lng: number;
  icon: string;
}

export interface SuggestedDestination {
  id: string;
  name: string;
  subtitle: string;
  icon: string;
  query: string;
}

export interface InspirationLink {
  title: string;
  subtitle: string;
  href: string;
}

export interface InspirationTab {
  id: string;
  label: string;
  items: InspirationLink[];
}

export interface FooterColumn {
  heading: string;
  links: { label: string; href: string }[];
}

export interface CurrencyOption {
  code: "KES" | "USD" | "AUD" | "EUR" | "GBP";
  name: string;
  symbol: string;
  rateFromKes: number;
}

export interface RoomReview {
  id: string;
  author: string;
  location: string;
  date: string;
  rating: number;
  comment: string;
}

export interface RoomHighlight {
  icon: "location" | "key" | "chat" | "sparkle";
  title: string;
  subtitle: string;
}

export interface PhotoTourItem {
  url: string;
  caption?: string;
}

export interface PhotoTourRoom {
  id: string;
  name: string;
  items: PhotoTourItem[];
}

export interface SleepingRoomCard {
  name: string;
  image: string;
  subtitle?: string;
}

export interface CategoryRatingItem {
  label: string;
  rating: string;
  percentage: number;
}

export interface ReviewTagSummary {
  name: string;
  count: number;
  summary: string;
}

export interface AmenityGroup {
  title: string;
  items: { title: string; subtitle?: string; available: boolean }[];
}

export interface PropertyRuleItem {
  title: string;
  description?: string;
}

export interface HostProfileDetails {
  name: string;
  avatar?: string;
  isSuperhost: boolean;
  isVerified: boolean;
  yearsHosting: number;
  reviewCount?: number;
  ratingAverage?: number;
  responseRateText?: string;
  responseTimeText?: string;
  about?: string;
  highlights?: string[];
}

export interface RoomDetail extends ListingItem {
  sectionId: string;
  sectionHeading: string;
  fullTitle: string;
  locationLabel: string;
  locationName?: string;
  locationSummary?: string;
  city: string;
  country: string;
  propertyType: string;
  guests: number;
  bedrooms: number;
  beds: number;
  baths: number;
  reviewCount: number;
  hostName: string;
  hostInitials: string;
  hostColor: string;
  hostAvatar?: string;
  hostYears: number;
  hostProfile?: HostProfileDetails;
  isSuperhost: boolean;
  photos: string[];
  photoTour?: PhotoTourRoom[];
  sleepingRooms?: SleepingRoomCard[];
  categoryRatings?: CategoryRatingItem[];
  reviewTags?: ReviewTagSummary[];
  qualityBadge?: string;
  amenityGroups?: AmenityGroup[];
  houseRules?: PropertyRuleItem[];
  safetyItems?: PropertyRuleItem[];
  highlights: RoomHighlight[];
  description: string[];
  amenities: string[];
  reviews: RoomReview[];
}

# Session History & Resume Guide (`haven-usa-stays`)

## 1. Project Links
- **Brand Name:** HavenUSA Stays (`haven-usa-stays`)
- **Live Website:** https://haven-usa-stays.vercel.app
- **GitHub Repository:** https://github.com/mokaya928-dotcom/haven-usa-stays (branch: `master`)
- **Vercel Project:** `mokaya2/haven-usa-stays`
- **Local Project Path:** `C:\Users\MY PC\Documents\ai-website-cloner`

## 2. Everything Built & Deployed
- **Original HavenUSA Stays Brand (`4 Countries` · `83 States & Regions` · `9,691 Complete Listings`):**
  - 100% original HavenUSA house emblem & wordmark, favicon, metadata, HavenShield Protection, and internal routes (zero external third-party brand marks)
  - **Automatic Visitor Geo-Location Routing (`src/app/page.tsx` + `src/lib/airbnb/geo.ts` + `GET /api/geo`):** Automatically opens **United States** listings for US visitors (`x-vercel-ip-country: US` / `cf-ipcountry` / timezone fallback), **Australia** listings for AU visitors, **United Kingdom** listings for UK visitors, and **Germany** listings for DE visitors — plus auto-matches local currency (`USD`, `AUD`, `GBP`, `EUR`) with a 1-click country switcher (`All destinations` | `United States` | `Australia` | `United Kingdom` | `Germany`).
  - **100+ Real Server-Fetched Homes Minimum Per State (`9,595` homes + `96` Hotels, Experiences & Concierge Services = `9,691` listings, `57,539` same-property HD photos, avg `6.0` photos/home — ZERO cross-house photo mixing):**
    - **USA (`src/data/airbnb/countries/us.json`):** ALL 50 US States + DC (51 states × 108–124 homes = **5,890 homes** + 24 verticals)
    - **Australia (`src/data/airbnb/countries/au.json`):** ALL 8 States & Territories — NSW, VIC, QLD, WA, SA, TAS, ACT, NT (**926 homes** + 24 verticals)
    - **United Kingdom (`src/data/airbnb/countries/uk.json`):** ALL 8 Regions across England, Scotland, Wales & Northern Ireland (**933 homes** + 24 verticals)
    - **Germany (`src/data/airbnb/countries/de.json`):** ALL 16 Federal States (**1,846 homes** + 24 verticals)
  - **ISR On-Demand Room Pages (`/rooms/[id]` with `dynamicParams = true`, `revalidate = 3600`)** + Full Live Server-Side PDP Hydration (`src/lib/airbnb/roomTour.ts`, `PhotoTourModal.tsx`, `RoomDetailPage.tsx`): room-by-room Photo Tour (20–60+ same-property photos organized by space), exact bedroom bed-type cards (`Where you'll sleep`), 6-category ratings bar (`Cleanliness`, `Accuracy`, `Check-in`, `Communication`, `Location`, `Value`) & quality tier badge, real guest review highlights (`reviewTags`), full `Meet your host` passport card & bio (avatar, exact years hosting, host reviews/rating, response rate/time, highlights), 3-column `Things to know` (`House rules`, `Safety & property`, Cancellation/24-hour hold), categorized Amenities Modal (with `Not included` items), and real neighborhood/location guide — plus high-rate house ranking (`computeHighRateRankScore`), Paginated State Collection Pages (`/s/[sectionId]`), Interactive Leaflet Multi-Country Map, and 4-country live autocomplete (`/api/locations` with `countrycodes=us,au,gb,de`)
- **Verified Accounts + 1-Click Continue with Google:**
  - `POST /api/auth/send-code`, `POST /api/auth/signup`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
  - `GET /api/auth/google` + `GET /api/auth/google/callback` (standard OAuth 2.0 flow)
  - Branded transactional emails with inline business profile avatar & verified blue checkmark badge (sanitized Reply-To, Resend API + SMTP support, zero personal email leaks)
- **24-Hour Free Hold + Verified Property Manager Direct Deposit Flow (`/rooms/[id]`, `/api/bookings`, `/trips`):**
  - `$0.00` charged on the website; guests place a free 24-hour hold with an official hold code (`HM...`) and click **Chat with Property Manager Now** (pre-filled with full booking details & preferred payment method) to finalize the 80% deposit directly.
- **Multi-Channel Property Manager & Concierge Hub (`TawkChat.tsx` + `/api/chat`):**
  - 3-tab hub (`Home`, `Chat`, `Email` → Verified Property Manager Desk) with AI Concierge + 1-click Tawk.to live agent handoff.

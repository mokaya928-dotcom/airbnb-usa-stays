# Session History & Resume Guide (`haven-usa-stays`)

## 1. Project Links
- **Brand Name:** HavenUSA Stays (`haven-usa-stays`)
- **Live Website:** https://haven-usa-stays.vercel.app
- **GitHub Repository:** https://github.com/mokaya928-dotcom/haven-usa-stays (branch: `master`)
- **Vercel Project:** `mokaya2/haven-usa-stays`
- **Local Project Path:** `C:\Users\MY PC\Documents\ai-website-cloner`

## 2. Everything Built & Deployed
- **Original HavenUSA Stays Brand (`4 Countries` · `68 Cities` · `639 Complete Listings`):**
  - 100% original HavenUSA house emblem & wordmark, favicon, metadata, HavenShield Protection, and internal routes (zero external third-party brand marks)
  - **Automatic Visitor Geo-Location Routing (`src/app/page.tsx` + `src/lib/airbnb/geo.ts` + `GET /api/geo`):** Automatically opens **United States** listings for US visitors (`x-vercel-ip-country: US` / `cf-ipcountry` / timezone fallback), **Australia** listings for AU visitors, **United Kingdom** listings for UK visitors, and **Germany** listings for DE visitors — plus auto-matches local currency (`USD`, `AUD`, `GBP`, `EUR`) with a 1-click country switcher (`All destinations` | `United States` | `Australia` | `United Kingdom` | `Germany`).
  - **Complete 4-Country Catalog (`543` Superhost homes + `96` Hotels, Experiences & Concierge Services = `639` full listings):**
    - **USA:** 28 major cities (224 homes + 24 verticals)
    - **Australia:** 16 cities including all AirDNA Top 12 markets (127 homes + 24 verticals)
    - **United Kingdom:** 12 iconic cities & regions (96 homes + 24 verticals)
    - **Germany:** 12 major cities & alpine/forest regions (96 homes + 24 verticals)
  - **Interactive Leaflet Multi-Country Map** (`Show map` / `Show list`, smart per-country bounds fitting, clickable price pins, `"Search this area"`) + live 4-country autocomplete (`/api/locations` with `countrycodes=us,au,gb,de`)
  - **Complete Catalog Inventory:** `docs/COMPLETE_CATALOG_INVENTORY.md`
- **Verified Accounts + 1-Click Continue with Google:**
  - `POST /api/auth/send-code`, `POST /api/auth/signup`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
  - `GET /api/auth/google` + `GET /api/auth/google/callback` (standard OAuth 2.0 flow)
  - Branded transactional emails with inline business profile avatar & verified blue checkmark badge (sanitized Reply-To, Resend API + SMTP support, zero personal email leaks)
- **24-Hour Free Hold + Verified Property Manager Direct Deposit Flow (`/rooms/[id]`, `/api/bookings`, `/trips`):**
  - `$0.00` charged on the website; guests place a free 24-hour hold with an official hold code (`HM...`) and click **Chat with Property Manager Now** (pre-filled with full booking details & preferred payment method) to finalize the 80% deposit directly.
- **Multi-Channel Property Manager & Concierge Hub (`TawkChat.tsx` + `/api/chat`):**
  - 3-tab hub (`Home`, `Chat`, `Email` → Verified Property Manager Desk) with AI Concierge + 1-click Tawk.to live agent handoff.

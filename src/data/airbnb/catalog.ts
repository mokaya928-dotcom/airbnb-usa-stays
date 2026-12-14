import type {
  FooterColumn,
  InspirationTab,
  NavCategory,
  SuggestedDestination,
} from "@/types/airbnb";

export const COMPACT_SEARCH_ICON = "/sites/airbnb/icons/nav-icon-4.webp";
export const HOST_FIGURINE_ICON = "/sites/airbnb/icons/host-figurine.webp";

export const NAV_CATEGORIES: NavCategory[] = [
  {
    "id": "all",
    "label": "All",
    "icon": "/sites/airbnb/icons/nav-icon-1.webp"
  },
  {
    "id": "homes",
    "label": "Homes",
    "icon": "/sites/airbnb/icons/nav-icon-0.webp",
    "activeIcon": "/sites/airbnb/icons/nav-icon-4.webp"
  },
  {
    "id": "hotels",
    "label": "Hotels",
    "icon": "/sites/airbnb/icons/orthographic-icon.webp"
  },
  {
    "id": "experiences",
    "label": "Experiences",
    "icon": "/sites/airbnb/icons/nav-icon-3.webp"
  },
  {
    "id": "services",
    "label": "Services",
    "icon": "/sites/airbnb/icons/nav-icon-2.webp"
  }
];

export const SUGGESTED_DESTINATIONS: SuggestedDestination[] = [
  {
    "id": "nearby",
    "name": "Nearby",
    "subtitle": "Find what's around you",
    "icon": "/sites/airbnb/icons/dest-nearby.webp",
    "query": ""
  },
  {
    "id": "los-angeles",
    "name": "Los Angeles, California",
    "subtitle": "For iconic beaches & Hollywood",
    "icon": "/sites/airbnb/icons/dest-nairobi.webp",
    "query": "Los Angeles"
  },
  {
    "id": "new-york",
    "name": "New York, New York",
    "subtitle": "For sights like Central Park",
    "icon": "/sites/airbnb/icons/dest-dar.webp",
    "query": "New York"
  },
  {
    "id": "miami-beach",
    "name": "Miami Beach, Florida",
    "subtitle": "For its seaside allure",
    "icon": "/sites/airbnb/icons/dest-mombasa.webp",
    "query": "Miami Beach"
  },
  {
    "id": "lake-tahoe",
    "name": "Lake Tahoe, California",
    "subtitle": "Known for its alpine lakes",
    "icon": "/sites/airbnb/icons/dest-nakuru.webp",
    "query": "Lake Tahoe"
  },
  {
    "id": "austin",
    "name": "Austin, Texas",
    "subtitle": "For live music & food",
    "icon": "/sites/airbnb/icons/dest-capetown.webp",
    "query": "Austin"
  },
  {
    "id": "aspen",
    "name": "Aspen, Colorado",
    "subtitle": "For mountain getaways",
    "icon": "/sites/airbnb/icons/dest-palmbeach.webp",
    "query": "Aspen"
  },
  {
    "id": "sydney",
    "name": "Sydney, Australia",
    "subtitle": "For iconic harbour & Bondi Beach",
    "icon": "/sites/airbnb/icons/dest-mombasa.webp",
    "query": "Sydney"
  },
  {
    "id": "melbourne",
    "name": "Melbourne, Australia",
    "subtitle": "For laneway coffee & coastal drives",
    "icon": "/sites/airbnb/icons/dest-dar.webp",
    "query": "Melbourne"
  },
  {
    "id": "byron-bay",
    "name": "Byron Bay, Australia",
    "subtitle": "For surf beaches & rainforest retreats",
    "icon": "/sites/airbnb/icons/dest-palmbeach.webp",
    "query": "Byron Bay"
  },
  {
    "id": "gold-coast",
    "name": "Gold Coast, Australia",
    "subtitle": "For golden beaches & oceanfront villas",
    "icon": "/sites/airbnb/icons/dest-capetown.webp",
    "query": "Gold Coast"
  },
  {
    "id": "london",
    "name": "London, United Kingdom",
    "subtitle": "For historic charm & iconic neighborhoods",
    "icon": "/sites/airbnb/icons/dest-dar.webp",
    "query": "London"
  },
  {
    "id": "edinburgh",
    "name": "Edinburgh, United Kingdom",
    "subtitle": "For castle views & cobblestone streets",
    "icon": "/sites/airbnb/icons/dest-nakuru.webp",
    "query": "Edinburgh"
  },
  {
    "id": "berlin",
    "name": "Berlin, Germany",
    "subtitle": "For vibrant culture, design & history",
    "icon": "/sites/airbnb/icons/dest-nairobi.webp",
    "query": "Berlin"
  },
  {
    "id": "munich",
    "name": "Munich, Germany",
    "subtitle": "For Bavarian charm & alpine gateways",
    "icon": "/sites/airbnb/icons/dest-palmbeach.webp",
    "query": "Munich"
  }
];

export const INSPIRATION_TABS: InspirationTab[] = [
  {
    "id": "popular",
    "label": "Popular",
    "items": [
      {
        "title": "Kauai",
        "subtitle": "Cottage rentals",
        "href": "/destinations/kauai-cottage"
      },
      {
        "title": "Whistler",
        "subtitle": "Monthly Rentals",
        "href": "/destinations/whistler-monthly"
      },
      {
        "title": "Charlotte",
        "subtitle": "Villa rentals",
        "href": "/destinations/charlotte-villa"
      },
      {
        "title": "Dallas",
        "subtitle": "Villa rentals",
        "href": "/destinations/dallas-villa"
      },
      {
        "title": "Galveston",
        "subtitle": "Monthly Rentals",
        "href": "/destinations/galveston-monthly"
      },
      {
        "title": "Daytona Beach",
        "subtitle": "Apartment rentals",
        "href": "/destinations/daytona-beach-apartment"
      },
      {
        "title": "Sacramento",
        "subtitle": "Monthly Rentals",
        "href": "/destinations/sacramento-monthly"
      },
      {
        "title": "Jersey City",
        "subtitle": "Condo rentals",
        "href": "/destinations/jersey-city-condo"
      },
      {
        "title": "Oahu",
        "subtitle": "Apartment rentals",
        "href": "/destinations/oahu-apartment"
      },
      {
        "title": "Washington",
        "subtitle": "House rentals",
        "href": "/destinations/washington-house"
      },
      {
        "title": "Athens",
        "subtitle": "Condo rentals",
        "href": "/destinations/athens-condo"
      },
      {
        "title": "Honolulu",
        "subtitle": "House rentals",
        "href": "/destinations/honolulu-house"
      },
      {
        "title": "Dubai",
        "subtitle": "Villa rentals",
        "href": "/destinations/dubai-villa"
      },
      {
        "title": "San Jose",
        "subtitle": "Condo rentals",
        "href": "/destinations/san-jose-condo"
      },
      {
        "title": "Savannah",
        "subtitle": "House rentals",
        "href": "/destinations/savannah-house"
      },
      {
        "title": "Manhattan",
        "subtitle": "Apartment rentals",
        "href": "/destinations/manhattan-apartment"
      },
      {
        "title": "Kansas City",
        "subtitle": "Vacation rentals",
        "href": "/destinations/kansas-city-vacation"
      },
      {
        "title": "San Diego",
        "subtitle": "House rentals",
        "href": "/destinations/san-diego-house"
      },
      {
        "title": "Richmond",
        "subtitle": "Apartment rentals",
        "href": "/destinations/richmond-apartment"
      },
      {
        "title": "Memphis",
        "subtitle": "House rentals",
        "href": "/destinations/memphis-house"
      },
      {
        "title": "Wilmington",
        "subtitle": "Vacation rentals",
        "href": "/destinations/wilmington-vacation"
      },
      {
        "title": "Key West",
        "subtitle": "Condo rentals",
        "href": "/destinations/key-west-condo"
      },
      {
        "title": "Kyoto",
        "subtitle": "Condo rentals",
        "href": "/destinations/kyoto-condo"
      },
      {
        "title": "Charleston",
        "subtitle": "House rentals",
        "href": "/destinations/charleston-house"
      },
      {
        "title": "Destin",
        "subtitle": "Cottage rentals",
        "href": "/destinations/destin-cottage"
      },
      {
        "title": "Pittsburgh",
        "subtitle": "Monthly Rentals",
        "href": "/destinations/pittsburgh-monthly"
      },
      {
        "title": "St. Petersburg",
        "subtitle": "House rentals",
        "href": "/destinations/st-petersburg-house"
      },
      {
        "title": "Tokyo",
        "subtitle": "Apartment rentals",
        "href": "/destinations/tokyo-apartment"
      },
      {
        "title": "Cleveland",
        "subtitle": "Condo rentals",
        "href": "/destinations/cleveland-condo"
      },
      {
        "title": "Cincinnati",
        "subtitle": "Apartment rentals",
        "href": "/destinations/cincinnati-apartment"
      }
    ]
  },
  {
    "id": "arts-culture",
    "label": "Arts & culture",
    "items": [
      {
        "title": "Phoenix",
        "subtitle": "Villa rentals",
        "href": "/destinations/phoenix-villa"
      },
      {
        "title": "Hot Springs",
        "subtitle": "Lakehouse rentals",
        "href": "/destinations/hot-springs-lakehouse"
      },
      {
        "title": "Los Angeles",
        "subtitle": "Beachfront rentals",
        "href": "/destinations/los-angeles-beachfront"
      },
      {
        "title": "San Diego",
        "subtitle": "Monthly Rentals",
        "href": "/destinations/san-diego-monthly"
      },
      {
        "title": "San Francisco",
        "subtitle": "Vacation rentals",
        "href": "/destinations/san-francisco-vacation"
      },
      {
        "title": "Barcelona",
        "subtitle": "Vacation rentals",
        "href": "/destinations/barcelona-vacation"
      },
      {
        "title": "Prague",
        "subtitle": "Vacation rentals",
        "href": "/destinations/prague-vacation"
      },
      {
        "title": "Washington",
        "subtitle": "Pet-friendly rentals",
        "href": "/destinations/washington-pet-friendly"
      },
      {
        "title": "Keswick",
        "subtitle": "Cottage rentals",
        "href": "/destinations/keswick-cottage"
      },
      {
        "title": "London",
        "subtitle": "Villa rentals",
        "href": "/destinations/london-villa"
      },
      {
        "title": "Scarborough",
        "subtitle": "Vacation rentals",
        "href": "/destinations/scarborough-vacation"
      },
      {
        "title": "Sherwood Forest",
        "subtitle": "Cabin rentals",
        "href": "/destinations/sherwood-forest-cabin"
      },
      {
        "title": "York",
        "subtitle": "House rentals",
        "href": "/destinations/york-house"
      },
      {
        "title": "Paris",
        "subtitle": "Apartment rentals",
        "href": "/destinations/paris-apartment"
      },
      {
        "title": "Rhodes",
        "subtitle": "Cottage rentals",
        "href": "/destinations/rhodes-cottage"
      },
      {
        "title": "Nashville",
        "subtitle": "Vacation rentals",
        "href": "/destinations/nashville-vacation"
      },
      {
        "title": "Dublin",
        "subtitle": "House rentals",
        "href": "/destinations/dublin-house"
      },
      {
        "title": "Florence",
        "subtitle": "Apartment rentals",
        "href": "/destinations/florence-apartment"
      },
      {
        "title": "Venice",
        "subtitle": "Apartment rentals",
        "href": "/destinations/venice-apartment"
      },
      {
        "title": "Lisbon",
        "subtitle": "Condo rentals",
        "href": "/destinations/lisbon-condo"
      }
    ]
  },
  {
    "id": "beach",
    "label": "Beach",
    "items": [
      {
        "title": "Dauphin Island",
        "subtitle": "Beach house rentals",
        "href": "/destinations/dauphin-island-beach"
      },
      {
        "title": "Fort Morgan",
        "subtitle": "Vacation rentals",
        "href": "/destinations/fort-morgan-vacation"
      },
      {
        "title": "Gulf Shores",
        "subtitle": "Vacation rentals",
        "href": "/destinations/gulf-shores-vacation"
      },
      {
        "title": "Bruny Island",
        "subtitle": "Vacation rentals",
        "href": "/destinations/bruny-island-vacation"
      },
      {
        "title": "Crescent Head",
        "subtitle": "Beach house rentals",
        "href": "/destinations/crescent-head-beach"
      },
      {
        "title": "Gerringong",
        "subtitle": "Vacation rentals",
        "href": "/destinations/gerringong-vacation"
      },
      {
        "title": "Hamilton Island",
        "subtitle": "House rentals",
        "href": "/destinations/hamilton-island-house"
      },
      {
        "title": "Lancelin",
        "subtitle": "Vacation rentals",
        "href": "/destinations/lancelin-vacation"
      },
      {
        "title": "Melbourne Beach",
        "subtitle": "Beachfront rentals",
        "href": "/destinations/melbourne-beach-beachfront"
      },
      {
        "title": "Moonta Bay",
        "subtitle": "Beachfront rentals",
        "href": "/destinations/moonta-bay-beachfront"
      },
      {
        "title": "Ocean Grove",
        "subtitle": "Pet-friendly rentals",
        "href": "/destinations/ocean-grove-pet-friendly"
      },
      {
        "title": "Majorca",
        "subtitle": "Bungalow rentals",
        "href": "/destinations/majorca-bungalow"
      },
      {
        "title": "Big Sur",
        "subtitle": "Cabin rentals",
        "href": "/destinations/big-sur-cabin"
      },
      {
        "title": "Bodega Bay",
        "subtitle": "Vacation rentals",
        "href": "/destinations/bodega-bay-vacation"
      },
      {
        "title": "Cambria",
        "subtitle": "Beachfront rentals",
        "href": "/destinations/cambria-beachfront"
      },
      {
        "title": "Cayucos",
        "subtitle": "Vacation rentals",
        "href": "/destinations/cayucos-vacation"
      },
      {
        "title": "Huntington Beach",
        "subtitle": "Condo rentals",
        "href": "/destinations/huntington-beach-condo"
      },
      {
        "title": "La Jolla Shores",
        "subtitle": "Vacation rentals",
        "href": "/destinations/la-jolla-shores-vacation"
      }
    ]
  },
  {
    "id": "mountains",
    "label": "Mountains",
    "items": [
      {
        "title": "Mentone",
        "subtitle": "Cottage rentals",
        "href": "/destinations/mentone-cottage"
      },
      {
        "title": "Sedona",
        "subtitle": "Villa rentals",
        "href": "/destinations/sedona-villa"
      },
      {
        "title": "Helen",
        "subtitle": "Cabin rentals",
        "href": "/destinations/helen-cabin"
      },
      {
        "title": "Pine Mountain",
        "subtitle": "Vacation rentals",
        "href": "/destinations/pine-mountain-vacation"
      },
      {
        "title": "Stone Mountain",
        "subtitle": "Cabin rentals",
        "href": "/destinations/stone-mountain-cabin"
      },
      {
        "title": "Island Park",
        "subtitle": "House rentals",
        "href": "/destinations/island-park-house"
      },
      {
        "title": "Blue Mountains",
        "subtitle": "Chalet rentals",
        "href": "/destinations/blue-mountains-chalet"
      },
      {
        "title": "Asheville",
        "subtitle": "Cabin rentals",
        "href": "/destinations/asheville-cabin"
      },
      {
        "title": "Blowing Rock",
        "subtitle": "Cabin rentals",
        "href": "/destinations/blowing-rock-cabin"
      },
      {
        "title": "Boone",
        "subtitle": "Vacation rentals",
        "href": "/destinations/boone-vacation"
      },
      {
        "title": "Hochatown",
        "subtitle": "Vacation rentals",
        "href": "/destinations/hochatown-vacation"
      },
      {
        "title": "Pigeon Forge",
        "subtitle": "Vacation rentals",
        "href": "/destinations/pigeon-forge-vacation"
      },
      {
        "title": "Townsend",
        "subtitle": "Vacation rentals",
        "href": "/destinations/townsend-vacation"
      },
      {
        "title": "Wears Valley",
        "subtitle": "Vacation rentals",
        "href": "/destinations/wears-valley-vacation"
      },
      {
        "title": "Cabins",
        "subtitle": "Vacation rentals",
        "href": "/destinations/cabins-vacation"
      },
      {
        "title": "Aspen",
        "subtitle": "Chalet rentals",
        "href": "/destinations/aspen-chalet"
      },
      {
        "title": "Breckenridge",
        "subtitle": "Ski-in/ski-out",
        "href": "/destinations/breckenridge-ski-in-ski-out"
      },
      {
        "title": "Lake Tahoe",
        "subtitle": "Cabin rentals",
        "href": "/destinations/lake-tahoe-cabin"
      }
    ]
  },
  {
    "id": "outdoors",
    "label": "Outdoors",
    "items": [
      {
        "title": "Lake Martin",
        "subtitle": "Pet-friendly rentals",
        "href": "/destinations/lake-martin-pet-friendly"
      },
      {
        "title": "Banff",
        "subtitle": "Chalet rentals",
        "href": "/destinations/banff-chalet"
      },
      {
        "title": "Nerja",
        "subtitle": "House rentals",
        "href": "/destinations/nerja-house"
      },
      {
        "title": "Greer",
        "subtitle": "Cabin rentals",
        "href": "/destinations/greer-cabin"
      },
      {
        "title": "Lake Havasu City",
        "subtitle": "Condo rentals",
        "href": "/destinations/lake-havasu-city-condo"
      },
      {
        "title": "Lake Powell",
        "subtitle": "Vacation rentals",
        "href": "/destinations/lake-powell-vacation"
      },
      {
        "title": "North Rim",
        "subtitle": "Vacation rentals",
        "href": "/destinations/north-rim-vacation"
      },
      {
        "title": "Payson",
        "subtitle": "Vacation rentals",
        "href": "/destinations/payson-vacation"
      },
      {
        "title": "Pinetop-Lakeside",
        "subtitle": "Cabin rentals",
        "href": "/destinations/pinetop-lakeside-cabin"
      },
      {
        "title": "Red Rock",
        "subtitle": "Cabin rentals",
        "href": "/destinations/red-rock-cabin"
      },
      {
        "title": "Dinner Plain",
        "subtitle": "Pet-friendly rentals",
        "href": "/destinations/dinner-plain-pet-friendly"
      },
      {
        "title": "Streaky Bay",
        "subtitle": "Vacation rentals",
        "href": "/destinations/streaky-bay-vacation"
      },
      {
        "title": "Emerald Lake",
        "subtitle": "Cabin rentals",
        "href": "/destinations/emerald-lake-cabin"
      },
      {
        "title": "Vancouver Island",
        "subtitle": "Cabin rentals",
        "href": "/destinations/vancouver-island-cabin"
      },
      {
        "title": "Victoria",
        "subtitle": "Beachfront rentals",
        "href": "/destinations/victoria-beachfront"
      },
      {
        "title": "Idyllwild-Pine Cove",
        "subtitle": "Cabin rentals",
        "href": "/destinations/idyllwild-pine-cove-cabin"
      },
      {
        "title": "Mammoth Lakes",
        "subtitle": "Vacation rentals",
        "href": "/destinations/mammoth-lakes-vacation"
      },
      {
        "title": "Palm Desert",
        "subtitle": "Villa rentals",
        "href": "/destinations/palm-desert-villa"
      }
    ]
  },
  {
    "id": "things-to-do",
    "label": "Things to do",
    "items": [
      {
        "title": "London",
        "subtitle": "England",
        "href": "/destinations/london-england"
      },
      {
        "title": "Paris",
        "subtitle": "Île-de-France",
        "href": "/destinations/paris-le-de-france"
      },
      {
        "title": "New York",
        "subtitle": "New York",
        "href": "/destinations/new-york-new"
      },
      {
        "title": "Barcelona",
        "subtitle": "Catalonia",
        "href": "/destinations/barcelona-catalonia"
      },
      {
        "title": "Istanbul",
        "subtitle": "Istanbul",
        "href": "/destinations/istanbul-istanbul"
      },
      {
        "title": "Bali",
        "subtitle": "Indonesia",
        "href": "/destinations/bali-indonesia"
      },
      {
        "title": "Amsterdam",
        "subtitle": "North Holland",
        "href": "/destinations/amsterdam-north"
      },
      {
        "title": "Miami",
        "subtitle": "Florida",
        "href": "/destinations/miami-florida"
      },
      {
        "title": "Madrid",
        "subtitle": "Community of Madrid",
        "href": "/destinations/madrid-community"
      },
      {
        "title": "Los Angeles",
        "subtitle": "California",
        "href": "/destinations/los-angeles-california"
      },
      {
        "title": "Rome",
        "subtitle": "Lazio",
        "href": "/destinations/rome-lazio"
      },
      {
        "title": "Lisbon",
        "subtitle": "Lisbon",
        "href": "/destinations/lisbon-lisbon"
      },
      {
        "title": "Tokyo",
        "subtitle": "Tokyo",
        "href": "/destinations/tokyo-tokyo"
      },
      {
        "title": "Vienna",
        "subtitle": "Vienna",
        "href": "/destinations/vienna-vienna"
      },
      {
        "title": "Athens",
        "subtitle": "Greece",
        "href": "/destinations/athens-greece"
      },
      {
        "title": "Prague",
        "subtitle": "Czechia",
        "href": "/destinations/prague-czechia"
      },
      {
        "title": "Orlando",
        "subtitle": "Florida",
        "href": "/destinations/orlando-florida"
      },
      {
        "title": "Cancún",
        "subtitle": "Quintana Roo",
        "href": "/destinations/canc-n-quintana"
      }
    ]
  },
  {
    "id": "travel-tips",
    "label": "Travel tips & inspiration",
    "items": [
      {
        "title": "Family travel hub",
        "subtitle": "Tips and inspiration",
        "href": "/destinations/family-travel-hub-tips"
      },
      {
        "title": "Family budget travel",
        "subtitle": "Get there for less",
        "href": "/destinations/family-budget-travel-get"
      },
      {
        "title": "Vacation ideas for any budget",
        "subtitle": "Make it special without making it spendy",
        "href": "/destinations/vacation-ideas-for-any-budget-make"
      },
      {
        "title": "Travel Europe on a budget",
        "subtitle": "How to take the kids to Europe for less",
        "href": "/destinations/travel-europe-on-a-budget-how"
      },
      {
        "title": "Outdoor adventure",
        "subtitle": "Explore nature with the family",
        "href": "/destinations/outdoor-adventure-explore"
      },
      {
        "title": "Bucket list national parks",
        "subtitle": "Must-see parks for family travel",
        "href": "/destinations/bucket-list-national-parks-must-see"
      },
      {
        "title": "Kid-friendly state parks",
        "subtitle": "Check out these family-friendly hikes",
        "href": "/destinations/kid-friendly-state-parks-check"
      }
    ]
  },
  {
    "id": "airbnb-friendly",
    "label": "Long-stay apartments",
    "items": [
      {
        "title": "Atlanta Metro",
        "subtitle": "Georgia",
        "href": "/destinations/atlanta-metro-georgia"
      },
      {
        "title": "Augusta",
        "subtitle": "Georgia",
        "href": "/destinations/augusta-georgia"
      },
      {
        "title": "Austin Metro",
        "subtitle": "Texas",
        "href": "/destinations/austin-metro-texas"
      },
      {
        "title": "Baton Rouge",
        "subtitle": "Louisiana",
        "href": "/destinations/baton-rouge-louisiana"
      },
      {
        "title": "Birmingham",
        "subtitle": "Alabama",
        "href": "/destinations/birmingham-alabama"
      },
      {
        "title": "Boise",
        "subtitle": "Idaho",
        "href": "/destinations/boise-idaho"
      },
      {
        "title": "Boston Metro",
        "subtitle": "Massachusetts",
        "href": "/destinations/boston-metro-massachusetts"
      },
      {
        "title": "Boulder",
        "subtitle": "Colorado",
        "href": "/destinations/boulder-colorado"
      },
      {
        "title": "Charlotte",
        "subtitle": "North Carolina",
        "href": "/destinations/charlotte-north"
      },
      {
        "title": "Chicago Metro",
        "subtitle": "Illinois",
        "href": "/destinations/chicago-metro-illinois"
      },
      {
        "title": "Cincinnati",
        "subtitle": "Ohio",
        "href": "/destinations/cincinnati-ohio"
      },
      {
        "title": "Columbus",
        "subtitle": "Ohio",
        "href": "/destinations/columbus-ohio"
      },
      {
        "title": "Dallas",
        "subtitle": "Texas",
        "href": "/destinations/dallas-texas"
      },
      {
        "title": "Denver",
        "subtitle": "Colorado",
        "href": "/destinations/denver-colorado"
      },
      {
        "title": "Gainesville",
        "subtitle": "Florida",
        "href": "/destinations/gainesville-florida"
      },
      {
        "title": "Houston Metro",
        "subtitle": "Texas",
        "href": "/destinations/houston-metro-texas"
      },
      {
        "title": "Indianapolis",
        "subtitle": "Indiana",
        "href": "/destinations/indianapolis-indiana"
      },
      {
        "title": "Jacksonville",
        "subtitle": "Florida",
        "href": "/destinations/jacksonville-florida"
      }
    ]
  }
];

export const FOOTER_COLUMNS: FooterColumn[] = [
  {
    "heading": "Support",
    "links": [
      {
        "label": "Help Center",
        "href": "/info/help-center"
      },
      {
        "label": "Get help with a safety issue",
        "href": "/info/get-help-with-a-safety-issue"
      },
      {
        "label": "HavenShield Protection",
        "href": "/info/aircover"
      },
      {
        "label": "Travel insurance",
        "href": "/info/travel-insurance"
      },
      {
        "label": "Anti-discrimination",
        "href": "/info/anti-discrimination"
      },
      {
        "label": "Disability support",
        "href": "/info/disability-support"
      },
      {
        "label": "Cancellation options",
        "href": "/info/cancellation-options"
      },
      {
        "label": "Report neighborhood concern",
        "href": "/info/report-neighborhood-concern"
      }
    ]
  },
  {
    "heading": "Hosting",
    "links": [
      {
        "label": "List your home",
        "href": "/info/airbnb-your-home"
      },
      {
        "label": "List your hotel",
        "href": "/info/airbnb-your-hotel"
      },
      {
        "label": "Host an experience",
        "href": "/info/airbnb-your-experience"
      },
      {
        "label": "Offer a guest service",
        "href": "/info/airbnb-your-service"
      },
      {
        "label": "HavenShield for Hosts",
        "href": "/info/aircover-for-hosts"
      },
      {
        "label": "Earnings Protection",
        "href": "/info/earnings-protection"
      },
      {
        "label": "Hosting resources",
        "href": "/info/hosting-resources"
      },
      {
        "label": "Community Center",
        "href": "/info/community-center"
      },
      {
        "label": "Hosting responsibly",
        "href": "/info/hosting-responsibly"
      },
      {
        "label": "Long-stay apartments",
        "href": "/info/airbnb-friendly-apartments"
      },
      {
        "label": "Join a free hosting class",
        "href": "/info/join-a-free-hosting-class"
      },
      {
        "label": "Find a co‑host",
        "href": "/info/find-a-co-host"
      },
      {
        "label": "Refer a host",
        "href": "/info/refer-a-host"
      }
    ]
  },
  {
    "heading": "HavenUSA Stays",
    "links": [
      {
        "label": "2026 Summer Release",
        "href": "/info/2026-summer-release"
      },
      {
        "label": "Newsroom",
        "href": "/info/newsroom"
      },
      {
        "label": "Careers",
        "href": "/info/careers"
      },
      {
        "label": "Investors",
        "href": "/info/investors"
      },
      {
        "label": "Gift cards",
        "href": "/info/gift-cards"
      },
      {
        "label": "Refer a friend to try experiences",
        "href": "/info/refer-a-friend-to-try-experiences"
      },
      {
        "label": "Refer a friend to try services",
        "href": "/info/refer-a-friend-to-try-services"
      },
      {
        "label": "HavenUSA community relief stays",
        "href": "/info/airbnb-org-emergency-stays"
      }
    ]
  }
];

import type { Metadata } from "next";
import { AirbnbStoreProvider } from "@/components/sites/airbnb/AirbnbStoreProvider";
import { TawkChat } from "@/components/sites/airbnb/TawkChat";
import "./globals.css";

export const metadata: Metadata = {
  title:
    "HavenUSA Stays | Verified Vacation Homes across USA, Australia, UK & Germany",
  description:
    "Discover 500+ verified Superhost vacation homes across 64 major cities in the USA, Australia, United Kingdom, and Germany with automatic local matching, interactive map search, and 24-hour free date holds.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-white text-[#222222] font-sans selection:bg-[#FF385C]/15 selection:text-[#222222]">
        <AirbnbStoreProvider>
          {children}
          <TawkChat />
        </AirbnbStoreProvider>
      </body>
    </html>
  );
}

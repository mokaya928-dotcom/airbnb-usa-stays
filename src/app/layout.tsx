import type { Metadata } from "next";
import { AirbnbStoreProvider } from "@/components/sites/airbnb/AirbnbStoreProvider";
import { TawkChat } from "@/components/sites/airbnb/TawkChat";
import "./globals.css";

export const metadata: Metadata = {
  title:
    "HavenUSA Stays | 9,500+ Verified Vacation Homes across USA, Australia, UK & Germany",
  description:
    "Discover 9,595+ real vacation homes across all 50 US states + DC, all 8 Australian states & territories, the UK, and all 16 German federal states with authentic multi-photo galleries, automatic visitor location routing, interactive map search, and 24-hour free date holds.",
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

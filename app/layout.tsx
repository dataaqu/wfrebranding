import type { Metadata } from "next";
import "./globals.css";
import QuickContact from "@/components/sections/QuickContact";
// import HomeDock from "@/components/sections/HomeDock";
// metadataBase: absolute URLs for canonical links (each page sets its own canonical path)
export const metadata: Metadata = { metadataBase: new URL("https://weforward.ge"), title: "WEFORWARD - You deal. We deliver.", description: "Air, sea, rail and road freight plus customs brokerage from Georgia to the world." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return (
    <html lang="en" data-scroll-behavior="smooth">{/* smooth in-page jumps only; page navigations stay instant */}
      <head>
        {/* the two weights used above the fold start downloading before CSS is parsed */}
        <link rel="preload" href="/assets/fonts/loos-wide-bold.woff2" as="font" type="font/woff2" crossOrigin="" />
        <link rel="preload" href="/assets/fonts/loos-wide-medium.woff2" as="font" type="font/woff2" crossOrigin="" />
      </head>
      <body>{children}<QuickContact />{/* <HomeDock /> temporarily hidden */}</body>
    </html>
  ); }

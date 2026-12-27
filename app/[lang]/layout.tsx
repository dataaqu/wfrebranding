import type { Metadata } from "next";
import "../globals.css";
import { notFound } from "next/navigation";
import { LANGS, isLang } from "@/lib/i18n";
import { LangProvider } from "@/lib/i18n-client";
import { SITE_URL } from "@/lib/site";
import QuickContact from "@/components/sections/QuickContact";
import HomeDock from "@/components/sections/HomeDock";
import ReloadScript from "@/components/ReloadScript";
// metadataBase: absolute URLs for canonical links (each page sets its own canonical path)
export const metadata: Metadata = { metadataBase: new URL(SITE_URL), title: "WEFORWARD - You deal. We deliver.", description: "Air, sea, rail and road freight plus customs brokerage from Georgia to the world." };
// every page exists in English (plain URLs, rewritten to /en by proxy.ts) and Georgian (/ka)
export const dynamicParams = false;
export function generateStaticParams() { return LANGS.map((lang) => ({ lang })); }

export default async function RootLayout({ children, params }: Readonly<{ children: React.ReactNode; params: Promise<{ lang: string }> }>) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return (
    <html lang={lang} data-scroll-behavior="smooth" suppressHydrationWarning>{/* the reload script below adds a class before hydration */}{/* smooth in-page jumps only; page navigations stay instant */}
      <head>
        {/* the two weights used above the fold start downloading before CSS is parsed */}
        <link rel="preload" href="/assets/fonts/loos-wide-bold.woff2" as="font" type="font/woff2" crossOrigin="" />
        <link rel="preload" href="/assets/fonts/loos-wide-medium.woff2" as="font" type="font/woff2" crossOrigin="" />
        {/* page reload: skip the intro loader and start at the top (the browser would otherwise restore the old scroll
            position, under the loader). Runs before first paint so the loader never flashes. */}
        <ReloadScript />
      </head>
      <body><LangProvider lang={lang}>{children}<QuickContact /><HomeDock /></LangProvider></body>
    </html>
  ); }

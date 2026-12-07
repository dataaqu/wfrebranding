import type { Metadata } from "next";
import "./globals.css";
import QuickContact from "@/components/sections/QuickContact";
import HomeDock from "@/components/sections/HomeDock";
// metadataBase: absolute URLs for canonical links (each page sets its own canonical path)
export const metadata: Metadata = { metadataBase: new URL("https://weforward.ge"), title: "WEFORWARD - You deal. We deliver.", description: "Air, sea, rail and road freight plus customs brokerage from Georgia to the world." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>{/* the reload script below adds a class before hydration */}{/* smooth in-page jumps only; page navigations stay instant */}
      <head>
        {/* the two weights used above the fold start downloading before CSS is parsed */}
        <link rel="preload" href="/assets/fonts/loos-wide-bold.woff2" as="font" type="font/woff2" crossOrigin="" />
        <link rel="preload" href="/assets/fonts/loos-wide-medium.woff2" as="font" type="font/woff2" crossOrigin="" />
        {/* page reload: skip the intro loader and start at the top (the browser would otherwise restore the old scroll
            position, under the loader). Runs before first paint so the loader never flashes. */}
        <script dangerouslySetInnerHTML={{ __html: `try{var n=performance.getEntriesByType("navigation")[0];if(n&&n.type==="reload"){document.documentElement.classList.add("wf-reload");if("scrollRestoration" in history)history.scrollRestoration="manual";var u=0,k=0,t=function(){u||scrollTo({top:0,left:0,behavior:"instant"})},f=function(){scrollY&&t();++k<60&&requestAnimationFrame(f)};["wheel","touchstart","keydown"].forEach(function(e){addEventListener(e,function(){u=1},{once:!0,passive:!0})});requestAnimationFrame(f);addEventListener("load",t)}}catch(e){}` }} />
      </head>
      <body>{children}<QuickContact /><HomeDock /></body>
    </html>
  ); }

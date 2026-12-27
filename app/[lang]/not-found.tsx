"use client";

import EmptyState from "@/components/sections/EmptyState";
import Header from "@/components/sections/Header";
import Footer from "@/components/sections/Footer";
import { BrandFonts } from "@/components/brand/design-system";
import { useLang } from "@/lib/i18n-client";

export default function NotFound() {
  const ka = useLang() === "ka";
  return (
    <main id="main" className="bg-white font-sans text-[#04042b] antialiased">
      <BrandFonts /><Header solid /><div aria-hidden="true" className="h-28 md:h-36" />
      <EmptyState title={ka ? "გვერდი ვერ მოიძებნა" : "Page not found"} text={ka ? "შესაძლოა, ბმული შეიცვალა ან გვერდი წაიშალა." : "The link may have changed or the page was removed."} cta={{ label: ka ? "მთავარი" : "Home", href: "/" }} />
      <Footer />
    </main>
  );
}

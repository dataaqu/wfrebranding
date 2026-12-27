import type { Metadata } from "next";
import "../globals.css";
import { BrandFonts } from "@/components/brand/design-system";

export const metadata: Metadata = { title: "ადმინი - WEFORWARD", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

// The admin is its own document (Georgian only), apart from the public site in app/[lang]
export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return <html lang="ka"><body className="bg-[#f8f7ff] font-sans text-[#04042b] antialiased"><BrandFonts />{children}</body></html>;
}

import type { Metadata } from "next";
import { BrandFonts, LogoHorizontal, WMark } from "@/components/brand/design-system";
import { EMAIL } from "@/lib/contact";
import SoonTruck from "@/components/sections/SoonTruck";

// Temporary holding page while the new site is finished. Not indexed.
export const metadata: Metadata = {
  title: "WEFORWARD - Under construction",
  description: "New website loading. Shipments moving. While we rebuild our online presence, our teams keep your freight moving across every mode, on schedule.",
  robots: { index: false, follow: false },
};

const PHONE = "+995 568 33 33 92", PHONE_HREF = "tel:+995568333392";

export default function ComingSoon() {
  return (
    <main className="relative isolate flex min-h-[100dvh] flex-col overflow-hidden bg-ink-950 font-sans text-white antialiased">
      <BrandFonts />
      <style>{`
@keyframes cs-up { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: none; } }
@keyframes cs-mark { from { opacity: 0; transform: translateY(24px) scale(.96); } to { opacity: 1; transform: none; } }
@media (prefers-reduced-motion: no-preference) {
  .cs-up { opacity: 0; animation: cs-up .7s cubic-bezier(.16,1,.3,1) forwards; }
  .cs-mark { opacity: 0; animation: cs-mark 1.1s cubic-bezier(.16,1,.3,1) .1s forwards; }
}`}</style>

      {/* backdrop: one huge, barely-there W mark, bleeding off the right edge */}
      <div className="pointer-events-none absolute -right-[12vh] top-1/2 -z-10 -translate-y-1/2 opacity-[0.06]" aria-hidden>
        <WMark className="cs-mark h-[125vh] w-auto" />
      </div>

      <SoonTruck />

      <header className="mx-auto flex w-full max-w-[1400px] justify-end px-5 pt-6 md:px-10 md:pt-8">
        <LogoHorizontal size="sm" />
      </header>

      <section className="mx-auto grid w-full max-w-[1400px] flex-1 items-center gap-10 px-5 pb-28 pt-10 md:px-10 md:pb-40">
        <div>
          <p className="cs-up wf-sub text-[11px] text-volt-500" style={{ animationDelay: "80ms" }}>Rebranding in progress</p>
          <h1 className="cs-up wf-head mt-5 text-4xl sm:text-5xl lg:text-7xl xl:text-[5.25rem]" style={{ animationDelay: "160ms" }}>
            Under construction
          </h1>
          <p className="cs-up mt-7 max-w-[46ch] text-base leading-relaxed text-white/70 md:text-lg" style={{ animationDelay: "260ms" }}>
            <span className="font-medium text-white">New website loading. Shipments moving.</span><br />
            While we rebuild our online presence, our teams keep your freight moving across every mode, on schedule.
          </p>
          <div className="cs-up mt-9 flex flex-wrap gap-3" style={{ animationDelay: "360ms" }}>
            <a href={`mailto:${EMAIL}`} className="wf-sub inline-flex min-h-12 items-center justify-center bg-volt-500 px-6 text-[13px] font-bold text-ink-950 transition-colors hover:bg-volt-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-volt-500 active:scale-[0.98]" style={{ clipPath: "polygon(0 0, 100% 0, 100% calc(100% - 14px), calc(100% - 14px) 100%, 0 100%)" }}>
              {EMAIL}
            </a>
            <a href={PHONE_HREF} className="wf-sub inline-flex min-h-12 items-center justify-center border border-white/40 px-6 text-[13px] font-bold text-white transition-colors hover:border-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-volt-500 active:scale-[0.98]">
              {PHONE}
            </a>
          </div>
        </div>

      </section>

    </main>
  );
}

"use client";

import { useRef, useEffect } from "react";
import { motion, useReducedMotion } from "motion/react";
import Header from "./Header";
import { useIntroDone } from "@/lib/intro";
import { Link, useLang, useT } from "@/lib/i18n-client";
import { chamfer } from "@/components/brand/design-system";

const EASE = [0.16, 1, 0.3, 1] as const;
// Glass button under the headline; on hover it fills solid brand lime with navy text.
const HERO_CTA = "wf-sub inline-flex min-h-11 items-center justify-center gap-3 border border-white/25 bg-white/10 px-5 text-xs font-bold text-white backdrop-blur transition-colors hover:border-volt-500 hover:bg-volt-500 hover:text-ink-950";

const T = {
  en: { h1: "You deal. We deliver. Freight forwarding in Georgia.", lines: ["You deal.", "We deliver."], pre: "From the first quote to the final delivery, ", brand: "WEFORWARD", post: " coordinates your cargo across air, sea, rail and road. We bring freight forwarding, customs brokerage and logistics support together under one roof, helping businesses move goods from China, Europe and beyond to destinations across Georgia.", cta: "Track Your Cargo" },
  ka: { h1: "შენ უკვეთავ. ჩვენ ჩამოგვაქვს. სატვირთო გადაზიდვები საქართველოში.", lines: ["შენ უკვეთავ.", "ჩვენ ჩამოგვაქვს."], pre: "პირველი შეთავაზებიდან - საბოლოო მიწოდებამდე, ", brand: "ვიფორვარდი", post: " კოორდინაციას უწევს თქვენი ტვირთის გადაადგილებას საჰაერო, საზღვაო, სარკინიგზო და საავტომობილო გზებით. ჩვენ ერთ სივრცეში ვაერთიანებთ სატვირთო გადაზიდვების ორგანიზებას, საბაჟო მომსახურებას და ლოგისტიკურ მხარდაჭერას, რითიც ვუმარტივებთ ბიზნესებს ტვირთის გადაზიდვას ჩინეთიდან, ევროპიდან და სხვა ქვეყნებიდან საქართველოს მიმართულებით.", cta: "ტვირთის თრექინგი" },
};

export default function Hero() {
  const reduce = useReducedMotion();
  const t = useT(T);
  const ka = useLang() === "ka";
  const introDone = useIntroDone(); // entrances start when the loader reveals the page
  const videoDesktop = useRef<HTMLVideoElement>(null);
  const videoMobile = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    // only the layout's visible video downloads and plays; the hidden twin stays at preload="none"
    [videoDesktop.current, videoMobile.current].forEach((v) => {
      if (!v) return;
      v.muted = true;
      const shown = v.offsetParent !== null;
      if (reduce || !shown) { v.pause(); return; }
      v.preload = "auto";
      const p = v.play(); if (p && p.catch) p.catch(() => {});
    });
  }, [reduce]);

  return (
    <>
    <Header />
    <section id="hero" className="relative z-20 flex min-h-[90svh] flex-col justify-center overflow-hidden pb-20 pt-20">{/* pt-20: room for the fixed header; the copy + buttons sit centred in what is left */}
        {/* Full-bleed hero: the port video covers header, headline and the top of the product preview;
            the preview runs on past the video into the page (Flexport-style). Navy scrim for legibility. Reduced motion: no autoplay, poster only. */}
        <div aria-hidden="true" className="absolute inset-0 overflow-hidden" style={{ background: "#04042b", ...chamfer(72, "br") }}>
          <div style={{ position: "absolute", inset: 0, backgroundImage: "url('/assets/hero-port.webp')", backgroundSize: "cover", backgroundPosition: "center 55%" }} />
          <video ref={videoDesktop} className="hidden md:block" src="/assets/hero-720.webm" poster="/assets/hero-port.webp" muted loop playsInline preload="none"
            style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", objectFit: "cover" }} />
          <video ref={videoMobile} className="md:hidden" src="/assets/hero-540.webm" poster="/assets/hero-port.webp" muted loop playsInline preload="none"
            style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", objectFit: "cover" }} />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(4,4,43,0.7) 0%, rgba(4,4,43,0.6) 45%, rgba(4,4,43,0.42) 100%)" }} />
        </div>


        {/* centred promise + inline quote capture */}
        <div className="relative z-10 mx-auto max-w-4xl px-6 pb-10 text-center md:pb-12">
          <h1 className="sr-only">{t.h1}</h1>
          <div aria-hidden="true">
            {t.lines.map((line, i) => (
              // the mask clips the rising line; Georgian letters reach well below the baseline, so on ka it gets
              // room underneath (padding the same size as the line's font, taken back with a negative margin)
              <div key={line} className={ka ? "text-4xl md:text-6xl" : undefined}
                style={ka ? { overflow: "hidden", paddingBottom: "0.3em", marginBottom: "-0.3em" } : { overflow: "hidden" }}>
                <motion.div
                  data-anim={`hero-line-${i}`}
                  className="wf-head text-4xl md:text-6xl"
                  style={{ color: i === 0 ? "var(--color-volt-500)" : "#ffffff" }}
                  initial={reduce ? false : { y: ka ? "140%" : "110%" }}
                  animate={{ y: reduce || introDone ? "0%" : ka ? "140%" : "110%" }}
                  transition={{ duration: 0.9, delay: reduce ? 0 : i * 0.08, ease: [0.16, 1, 0.3, 1] }}
                >{line}</motion.div>
              </div>
            ))}
          </div>
          <motion.div
            data-anim="hero-copy"
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={reduce || introDone ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
            transition={{ duration: 0.6, delay: reduce ? 0 : 0.25, ease: [0.16, 1, 0.3, 1] }}
          >
            <p className="mx-auto mt-5 max-w-3xl text-base leading-7 md:text-lg" style={{ color: "rgba(255,255,255,0.85)" }}>
              {t.pre}<span className="font-medium text-volt-500">{t.brand}</span>{t.post}
            </p>
          </motion.div>
        </div>

        {/* call to action: the cargo tracking page */}
        <motion.div
          data-anim="hero-actions"
          className="relative z-10 mx-auto flex max-w-6xl justify-center px-6 md:px-10"
          initial={reduce ? false : { y: 40 }} // transform only: an opacity fade on an ancestor disables the buttons' backdrop blur until it ends
          animate={{ y: reduce || introDone ? 0 : 40 }}
          transition={{ duration: 1, delay: reduce ? 0 : 0.35, ease: EASE }}
        >
          <Link href="/track" data-anim="hero-cta" className={HERO_CTA}>
            {t.cta}
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </Link>
        </motion.div>
      </section>

    </>
  );
}

"use client";

import { useEffect, useRef } from "react";
import { animate, useReducedMotion } from "motion/react";
import { WMark, chamfer } from "@/components/brand/design-system";
import { useT } from "@/lib/i18n-client";

/* Key figures under the team section: a brand-purple panel with the brand cut corner, three counters.
   When a figure scrolls into view its number counts up from 0 on its own (side by side, a touch later
   each). The server renders the final values and screen readers get them as text, so without JS, for
   search engines and with reduced motion the real numbers are there. */

const STATS = [100000, 12000, 40];
const T = {
  en: { labels: ["Tonnes of cargo moved", "Shipments delivered", "Countries in our network"], eyebrow: "Why WEFORWARD", title: "Experience that moves business forward", text: "Since 2009, we have helped businesses move cargo across borders and through changing logistics conditions. Our team combines hands-on operational knowledge with a trusted international partner network to plan practical routes and manage the details along the way." },
  ka: { labels: ["გადაზიდული ტვირთი, ტონა", "შესრულებული გადაზიდვა", "ქვეყნები ჩვენს ქსელში"], eyebrow: "რატომ WEFORWARD", title: "გამოცდილება, რომელიც ბიზნესს ავითარებს", text: "2009 წლიდან დღემდე, ჩვენ ვეხმარებით ბიზნესებს საზღვრებს მიღმა ტვირთის გადაზიდვასა და ცვალებად ლოგისტიკურ პირობებთან გამკლავებაში. ჩვენი გუნდი აერთიანებს პრაქტიკულ საოპერაციო გამოცდილებასა და სანდო საერთაშორისო პარტნიორთა ქსელს, რათა დაგეგმოს რეალური მარშრუტები და გზად ყველა საჭირო დეტალი მართოს." },
};
const fmt = (n: number) => Math.round(n).toLocaleString("en-US"); // 100,000

const Plus = () => <span className="ml-1 align-top text-[0.5em] leading-none text-volt-500">+</span>;

function Stat({ s, i }: { s: { value: number; label: string }; i: number }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLLIElement>(null), num = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const li = ref.current!, el = num.current!;
    // already on screen when the page loads (or reduced motion): keep the final number, no count
    if (reduce || li.getBoundingClientRect().top < innerHeight) return;
    el.textContent = "0";
    let run: ReturnType<typeof animate> | undefined;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      run = animate(0, s.value, { duration: 2, delay: i * 0.15, ease: [0.16, 1, 0.3, 1], onUpdate: (v) => (el.textContent = fmt(v)) });
    }, { threshold: 0.6 });
    io.observe(li);
    return () => { io.disconnect(); run?.stop(); el.textContent = fmt(s.value); };
  }, [reduce, s.value, i]);

  return (
    <li ref={ref} className="flex flex-col justify-between gap-5 px-6 py-6 md:gap-8 md:px-8 md:py-12 lg:px-10">
      <p className="wf-sub flex items-center gap-2.5 text-[11px] font-bold tracking-[0.12em] text-white/80">
        <span aria-hidden="true" className="h-1.5 w-1.5 bg-volt-500" />
        {s.label}
      </p>
      <p className="whitespace-nowrap">
        <span className="sr-only">{fmt(s.value)}+</span>
        {/* the final value, invisible, reserves the width so the count never shifts the layout */}
        <span aria-hidden="true" className="wf-head grid text-[2.75rem] leading-none tracking-[-0.02em] text-white md:text-4xl lg:text-5xl xl:text-6xl">
          <span className="invisible col-start-1 row-start-1">{fmt(s.value)}<Plus /></span>
          <span className="col-start-1 row-start-1"><span ref={num}>{fmt(s.value)}</span><Plus /></span>
        </span>
      </p>
    </li>
  );
}

export default function Stats() {
  const t = useT(T);
  return (
    <section aria-labelledby="stats-title" className="bg-white pb-16 md:pb-24">
      <div className="mx-auto max-w-[1600px] px-6 md:px-10 lg:px-16">
        <div className="relative overflow-hidden bg-brand-500" style={chamfer(40, "tr")}>
          {/* brand W, oversized and barely there, gives the panel depth without competing with the numbers */}
          <WMark color="#463dc1" className="pointer-events-none absolute -bottom-20 -right-6 h-80 w-auto opacity-60" />
          <div className="relative grid md:grid-cols-3">
            <div className="flex flex-col gap-5 px-6 pb-4 pt-8 md:col-span-3 md:px-8 md:pb-0 md:pt-12 lg:flex-row lg:items-end lg:justify-between lg:gap-12 lg:px-10">
              <div>
                <p className="wf-sub text-[11px] font-bold tracking-[0.12em] text-volt-500">{t.eyebrow}</p>
                <h2 id="stats-title" className="wf-head mt-3 max-w-[18ch] text-3xl leading-[1.05] text-white lg:text-[2.5rem]">{t.title}</h2>
              </div>
              <p className="max-w-[56ch] text-[15px] leading-6 text-white/80">{t.text}</p>
            </div>
            <ul className="contents">
              {STATS.map((value, i) => <Stat key={value} s={{ value, label: t.labels[i] }} i={i} />)}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

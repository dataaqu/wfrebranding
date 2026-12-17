"use client";

import { IconShieldCheck } from "@tabler/icons-react";
import { Reveal, WMark, chamfer } from "@/components/brand/design-system";
import { useT } from "@/lib/i18n-client";

/* Insurance is not a service of its own: it comes with every shipment, so it reads as an announcement
   strip next to the services (on /services and in the home services section). */
const T = {
  en: { label: "Insurance services", text: "Every shipment is covered by international insurance." },
  ka: { label: "სადაზღვევო მომსახურება", text: "ჩვენთან თითოეული ტვირთი საერთაშორისო დაზღვევით არის დაცული." },
};

export default function InsuranceNotice({ className = "" }: { className?: string }) {
  const t = useT(T);
  return (
    <Reveal id="insurance-notice" className={`mx-auto max-w-[1600px] px-6 md:px-10 lg:px-16 ${className}`}>
      <aside aria-label={t.label} className="relative isolate flex items-center gap-5 overflow-hidden bg-brand-500 px-6 py-6 text-white md:gap-7 md:px-10 md:py-8" style={chamfer(28, "tr")}>
        <WMark color="#463dc1" className="pointer-events-none absolute -bottom-10 right-10 -z-10 hidden h-40 w-auto opacity-60 md:block" />
        <span aria-hidden="true" className="grid h-12 w-12 shrink-0 place-items-center self-start bg-volt-500 text-ink-950 md:h-14 md:w-14 md:self-center" style={chamfer(12, "tr")}>
          <IconShieldCheck className="h-6 w-6 md:h-7 md:w-7" stroke={2} />
        </span>
        <div>
          <p className="wf-sub text-[11px] font-bold tracking-[0.12em] text-volt-500">{t.label}</p>
          <p className="mt-2 text-lg font-medium leading-snug md:text-2xl">{t.text}</p>
        </div>
      </aside>
    </Reveal>
  );
}

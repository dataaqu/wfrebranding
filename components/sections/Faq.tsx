"use client";

import { useState } from "react";
import { Reveal } from "@/components/brand/design-system";

// FAQ copy as supplied by the client. No prices, transit times or volumes: those are confirmed per shipment.
const NAVY = "#04042b", PURPLE = "#644ff2";
const FAQ = [
  {
    q: "Which transport modes do you handle?",
    a: "We coordinate road, sea, air and rail freight, along with warehousing and customs brokerage. Our team can help you choose a suitable option based on your cargo, route and timing.",
  },
  {
    q: "Can I ship less than a full truck or container?",
    a: "Yes. Groupage options may be available for smaller loads that do not need a full truck or container. Share your cargo details and route with us, and we’ll check the available options.",
  },
  {
    q: "Where can you ship from?",
    a: "We coordinate shipments from a range of international origins, including routes across Europe, China and other markets. Share your origin and destination so our team can confirm the available route.",
  },
  {
    q: "Do you handle customs clearance?",
    a: "Yes. We provide customs brokerage support and can help coordinate the documentation and clearance process for shipments entering or leaving Georgia.",
  },
  {
    q: "How do I track my shipment?",
    a: "Use the Track Your Cargo page to open the official tracking service for your carrier, container, air waybill, vessel or flight. You’ll need the relevant reference number from your shipping documents.",
  },
  {
    q: "How do I get a quote?",
    a: "Complete the quote form with your contact details, origin, destination, cargo description and expected timing. Our team will review the information and get back to you with a proposed route and quote.",
  },
];

export default function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" aria-labelledby="faq-title" className="scroll-mt-24 bg-white px-6 pb-32 pt-10 md:px-10 lg:px-16">{/* scroll-mt: anchor jumps land below the fixed header */}
      <div className="mx-auto max-w-[1472px]">
        <Reveal id="faq-head" className="flex flex-wrap items-end gap-x-5 gap-y-2">
          <h2 id="faq-title" className="wf-head text-4xl leading-none md:text-6xl" style={{ color: NAVY }}>Questions? We’ve got answers.</h2>
          <span className="wf-sub mb-1 text-[11px] font-bold tracking-[0.16em] text-[#8a89a6]">( FAQ )</span>
        </Reveal>

        <ul className="mt-12 border-b-2 md:mt-16" style={{ borderColor: NAVY }}>
          {FAQ.map((item, i) => {
            const on = open === i;
            return (
              <li key={item.q} className="border-t-2" style={{ borderColor: NAVY }}>
                <h3>
                  <button type="button" aria-expanded={on} aria-controls={`faq-a-${i}`} id={`faq-q-${i}`} onClick={() => setOpen(on ? null : i)}
                    className="group flex w-full items-center justify-between gap-6 py-6 text-left outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#644ff2] md:py-7">
                    <span className={`text-[clamp(1.15rem,1.9vw,1.6rem)] font-medium leading-snug tracking-tight transition-colors duration-200 ${on ? "" : "group-hover:text-[#644ff2]"}`} style={{ color: on ? NAVY : undefined }}>{item.q}</span>
                    {/* plus that turns into × */}
                    <span aria-hidden="true" className={`grid h-9 w-9 shrink-0 place-items-center transition-colors duration-300 ${on ? "bg-[#d5f476]" : "bg-transparent group-hover:bg-[#f3f2fd]"}`}>
                      <span className={`relative grid h-3.5 w-3.5 place-items-center transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${on ? "rotate-45" : ""}`}>
                        <span className="absolute h-[2px] w-3.5" style={{ background: on ? NAVY : PURPLE }} />
                        <span className="absolute h-3.5 w-[2px]" style={{ background: on ? NAVY : PURPLE }} />
                      </span>
                    </span>
                  </button>
                </h3>
                <div id={`faq-a-${i}`} role="region" aria-labelledby={`faq-q-${i}`} inert={!on}
                  className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
                  <div className="overflow-hidden">
                    <p className="max-w-2xl pb-7 text-[15px] leading-7 text-[#4b4b66]">{item.a}</p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

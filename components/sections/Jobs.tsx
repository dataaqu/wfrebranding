"use client";

import { Link, useLang } from "@/lib/i18n-client";
import { motion, useReducedMotion } from "motion/react";
import { chamfer } from "@/components/brand/design-system";

/* /career: open positions as a list of hairline-framed rows with the brand cut corner (same frame as the
   service cards). Each row: title, tags, a one-line summary and an apply link that jumps to the CV form below with the role preselected. */

export type Job = { title: string; team: string; location: string; type: string; summary: string };

const NAVY = "#04042b";
const EASE_OUT = [0.16, 1, 0.3, 1] as const;

export default function Jobs({ jobs }: { jobs: Job[] }) {
  const reduce = useReducedMotion();
  const ka = useLang() === "ka";
  return (
    <section aria-labelledby="jobs-title" className="bg-white pb-16 md:pb-20">
      <div className="mx-auto max-w-[1600px] px-6 md:px-10 lg:px-16">
        <h2 id="jobs-title" className="sr-only">{ka ? "ღია ვაკანსიები" : "Open positions"}</h2>
        <ul className="space-y-4">
          {jobs.map((j, i) => (
            <motion.li key={j.title}
              initial={reduce ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.6, ease: EASE_OUT, delay: reduce ? 0 : i * 0.08 }}
              className="group bg-[#e9e7f4] p-px transition-colors duration-300 [@media(hover:hover)]:hover:bg-brand-500"
              style={chamfer(24, "tr")}>
              <article className="flex flex-col gap-6 bg-white p-6 md:flex-row md:items-center md:justify-between md:gap-10 md:p-8" style={chamfer(23, "tr")}>
                <div className="min-w-0">
                  <div className="flex flex-wrap gap-2">
                    {[j.team, j.location, j.type].map((t) => (
                      <span key={t} className="bg-[#f3f2fd] px-2.5 py-1 text-[12px] font-medium text-[#4b4b66]">{t}</span>
                    ))}
                  </div>
                  <h3 className="wf-head mt-4 text-2xl md:text-[1.7rem]" style={{ color: NAVY }}>{j.title}</h3>
                  <p className="mt-2 max-w-2xl text-[15px] leading-7 text-[#4b4b66]">{j.summary}</p>
                </div>
                <Link href="#cv" aria-label={ka ? `განაცხადი: ${j.title}` : `Apply for ${j.title}`}
                  onClick={() => window.dispatchEvent(new CustomEvent("wf:apply", { detail: j.title }))}
                  className="wf-sub inline-flex min-h-12 shrink-0 items-center justify-center gap-2 self-start bg-brand-500 px-6 text-[13px] font-bold text-white transition-colors hover:bg-brand-400 md:self-center"
                  style={chamfer(14, "br")}>
                  {ka ? "განაცხადი" : "Apply"}
                  <svg viewBox="0 0 24 24" className="h-4 w-4 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                </Link>
              </article>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}

"use client";

import { useEffect, useRef } from "react";
import { Link, useLang } from "@/lib/i18n-client";
import { pageName } from "@/lib/i18n";
import { Button, IconArrow, WMark, chamfer } from "@/components/brand/design-system";

/* Full-screen menu below lg. Opening: three sheets (lime, purple, navy) sweep in from the burger's corner, each cut at
   the brand's 45°, then the links rise out of their lines one after another and the W mark drifts in. Closing plays
   the sweep back. Plain CSS transitions, so a tap halfway through simply turns it around. Reduced motion: no travel.
   Sits right after the header in the page, under its bar, so Tab runs header → menu. */

const SWEEP = 620; // ms per sheet
const SHEETS = ["#d5f476", "#644ff2", "#04042b"];
const EASE = "cubic-bezier(0.76,0,0.24,1)", OUT = "cubic-bezier(0.16,1,0.3,1)";
const cut = (d: string) => `polygon(100% 0, calc(100% - ${d}) 0, 100% ${d})`; // triangle growing from the top right corner

export function Burger({ open, onClick }: { open: boolean; onClick: () => void }) {
  const ka = useLang() === "ka";
  const bar = "absolute left-0 h-[2.5px] bg-current transition-[transform,width,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none";
  return (
    <button type="button" id="menu-toggle" onClick={onClick} aria-expanded={open} aria-controls="mobile-menu"
      aria-label={ka ? (open ? "მენიუს დახურვა" : "მენიუს გახსნა") : open ? "Close menu" : "Open menu"}
      className="relative isolate grid h-12 w-12 shrink-0 place-items-center text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-volt-500 lg:hidden">
      <span aria-hidden="true" className="absolute inset-0 -z-10 bg-brand-500" style={chamfer(12, "br")} />
      <span aria-hidden="true" className="relative block h-[18px] w-[22px]">
        <span className={`${bar} top-0 w-full ${open ? "translate-y-[7.75px] rotate-45" : ""}`} />
        <span className={`${bar} top-[7.75px] ${open ? "w-0 opacity-0" : "w-[14px]"}`} />
        <span className={`${bar} bottom-0 w-full ${open ? "-translate-y-[7.75px] -rotate-45" : ""}`} />
      </span>
    </button>
  );
}

export default function MobileMenu({ open, onClose, links, pathname }: { open: boolean; onClose: () => void; links: { label: string; href: string }[]; pathname: string }) {
  const lang = useLang();
  const ka = lang === "ka";
  const root = useRef<HTMLDivElement>(null);

  // while open: the page behind does not scroll, Esc closes, Tab stays within header + menu, and growing to desktop width closes
  useEffect(() => {
    if (!open) return;
    const html = document.documentElement, before = html.style.overflow;
    html.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { onClose(); document.getElementById("menu-toggle")?.focus(); return; }
      if (e.key !== "Tab") return;
      const all = [...document.querySelectorAll<HTMLElement>("#header a, #header button, #mobile-menu a")].filter((x) => x.offsetParent !== null || x.closest("#mobile-menu"));
      const first = all[0], last = all[all.length - 1];
      if (e.shiftKey ? document.activeElement === first : document.activeElement === last) { e.preventDefault(); (e.shiftKey ? last : first).focus(); }
    };
    const wide = matchMedia("(min-width: 1024px)");
    const onWide = () => { if (wide.matches) onClose(); };
    window.addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);
    root.current?.scrollTo({ top: 0 });
    return () => { html.style.overflow = before; window.removeEventListener("keydown", onKey); wide.removeEventListener("change", onWide); };
  }, [open, onClose]);

  // links rise one by one once the navy sheet has passed; on closing they go together, before the sheets fold back
  const rise = (i: number): React.CSSProperties => ({
    transform: open ? "none" : "translateY(115%)", opacity: open ? 1 : 0,
    transition: open ? `transform 700ms ${OUT} ${380 + i * 55}ms, opacity 200ms linear ${380 + i * 55}ms` : "transform 220ms ease-in, opacity 180ms linear",
  });
  return (
    <div ref={root} id="mobile-menu" inert={!open} className="fixed inset-0 z-[60] overflow-y-auto overscroll-contain text-white motion-reduce:[&_*]:!transition-none lg:hidden"
      style={{ visibility: open ? "visible" : "hidden", transition: open ? "none" : `visibility 0s linear ${SWEEP + 160}ms` }}>
      {SHEETS.map((color, i) => (
        <div key={color} aria-hidden="true" className="pointer-events-none fixed inset-0"
          style={{ background: color, clipPath: cut(open ? "calc(100vw + 100lvh)" : "0px"), transition: `clip-path ${SWEEP}ms ${EASE} ${(open ? i : SHEETS.length - 1 - i) * 80}ms` }} />
      ))}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -bottom-10 -right-10"
          style={{ opacity: open ? 0.07 : 0, transform: open ? "none" : "translate(60px,60px)", transition: open ? `transform 1100ms ${OUT} 420ms, opacity 500ms linear 420ms` : "opacity 150ms linear, transform 0s linear 400ms" }}>
          <WMark color="#ffffff" className="h-[300px] w-auto" />
        </div>
      </div>

      <div className="relative flex min-h-full flex-col justify-between gap-6 px-5 pb-6 pt-24 md:px-10 md:pb-10 md:pt-28">
        <nav aria-label={ka ? "მობილური მენიუ" : "Mobile menu"}>
          <ul>
            {links.map((l, i) => {
              const here = pathname === l.href;
              return (
                <li key={l.href} className="overflow-hidden">{/* the line the link rises out of */}
                  <div style={rise(i)}>
                    <Link href={l.href} onClick={onClose} aria-current={here ? "page" : undefined}
                      className={`wf-sub flex min-h-[50px] items-center py-1.5 font-bold leading-tight outline-none transition-colors focus-visible:text-volt-500 active:text-volt-500 md:min-h-[64px] md:text-3xl ${ka ? "text-[19px] min-[360px]:text-[21px]" : "text-[22px]"} ${here ? "text-volt-500" : "hover:text-volt-500"}`}>
                      {here && <span aria-hidden="true" className="mr-3 h-2 w-2 shrink-0 bg-volt-500" />}
                      {pageName(l.label, lang)}
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="overflow-hidden p-1 -m-1">
          <div style={rise(links.length)}>
            <Button id="menu-quote" href="/quote" variant="lime" className="w-full !min-h-14 !text-[15px] md:w-auto md:!px-10">{ka ? "მიიღეთ შეთავაზება" : "Get inquiry"} <IconArrow /></Button>
          </div>
        </div>
      </div>
    </div>
  );
}

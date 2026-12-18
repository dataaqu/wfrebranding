"use client";
import { useLang } from "@/lib/i18n-client";
/**
 * Site dock, from the Aceternity Floating Dock's mobile version, used at every width: a small button that
 * unfolds the links upwards and folds them away again. WEFORWARD brandbook shapes and colours: square with
 * the 45° cut corner, Navy #04042b panel with a hairline edge, Accent Purple #644ff2 tiles that turn Lime
 * #d5f476 with a navy glyph on hover/focus. Icons take their colour from the tile (currentColor).
 **/

import { cn } from "@/lib/utils";
import { chamfer } from "@/components/brand/design-system";
import { AnimatePresence, motion } from "motion/react";

import { useState } from "react";

// icon tile: brand purple, lime with a navy glyph on hover; square with the brand's cut corner
const TILE = "flex items-center justify-center bg-brand-500 text-white transition-colors duration-200 hover:bg-volt-500 hover:text-ink-950";

// navy panel with a hairline edge, both cut at the top-right corner (two clipped layers, so a border survives the clip)
function Frame({ cut }: { cut: number }) {
  return (
    <>
      <span aria-hidden="true" className="absolute inset-0 -z-10 bg-white/15" style={chamfer(cut, "tr")} />
      <span aria-hidden="true" className="absolute inset-px -z-10 bg-ink-950" style={chamfer(cut - 1, "tr")} />
    </>
  );
}

export const FloatingDock = ({
  items,
  className,
}: {
  items: { title: string; icon: React.ReactNode; href: string }[];
  className?: string;
}) => {
  const [open, setOpen] = useState(false);
  return (
    <div className={cn("relative", className)}>
      <AnimatePresence>
        {open && (
          <motion.div
            layoutId="nav"
            className="absolute bottom-full left-[-4px] isolate mb-2 flex flex-col gap-2 p-1.5"
          >
            <Frame cut={10} />{/* navy panel, so the tiles read on any section */}
            {items.map((item, idx) => (
              <motion.div
                key={item.title}
                className="group relative"
                initial={{ opacity: 0, y: 10 }}
                animate={{
                  opacity: 1,
                  y: 0,
                }}
                exit={{
                  opacity: 0,
                  y: 10,
                  transition: {
                    delay: idx * 0.05,
                  },
                }}
                transition={{ delay: (items.length - 1 - idx) * 0.05 }}
              >
                <a
                  href={item.href}
                  key={item.title}
                  aria-label={item.title}
                  className={TILE + " h-11 w-11 focus-visible:bg-volt-500 focus-visible:text-ink-950 focus-visible:outline-none"}
                  style={chamfer(8, "tr")}
                >
                  <div className="h-5 w-5">{item.icon}</div>
                </a>
                {/* page name beside the tile, for mouse and keyboard; outside the link so its cut corner can't clip it */}
                <span aria-hidden="true" className="wf-sub pointer-events-none absolute left-full top-1/2 ml-3.5 hidden -translate-y-1/2 whitespace-pre bg-volt-500 px-2.5 py-1.5 text-[11px] font-bold text-ink-950 opacity-0 transition-opacity duration-150 group-focus-within:opacity-100 group-hover:opacity-100 md:block" style={chamfer(6, "tr")}>{item.title}</span>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-label={useLang() === "ka" ? (open ? "ნავიგაციის დახურვა" : "ნავიგაციის გახსნა") : open ? "Close site navigation" : "Open site navigation"}
        aria-expanded={open}
        className="group/btn relative isolate grid h-12 w-12 place-items-center text-white transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-volt-500"
      >
        {/* twin of the quick-contact launcher, bottom right (QuickContact.tsx): keep size, cut, colours and glyph weight the same */}
        <span aria-hidden="true" className="absolute inset-0 -z-10 bg-brand-500 transition-colors duration-200 group-hover/btn:bg-brand-400" style={chamfer(12, "tr")} />
        <svg viewBox="0 0 24 24" className={cn("col-start-1 row-start-1 h-6 w-6 transition duration-200", open && "rotate-90 scale-50 opacity-0")} fill="currentColor" aria-hidden="true"><path d="M3.5 3.5h7v7h-7zM13.5 3.5h7v7h-7zM3.5 13.5h7v7h-7zM13.5 13.5h7v7h-7z" /></svg>
        <svg viewBox="0 0 24 24" className={cn("col-start-1 row-start-1 h-6 w-6 transition duration-200", !open && "-rotate-90 scale-50 opacity-0")} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="square" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
      </button>
    </div>
  );
};

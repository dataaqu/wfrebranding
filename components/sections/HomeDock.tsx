"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { IconBook2, IconHelp, IconHome, IconMail, IconNews, IconPackage, IconTruckDelivery, IconUsers } from "@tabler/icons-react";
import { FloatingDock } from "@/components/ui/floating-dock";
import { NAV } from "./Header";
import { useIntroDone } from "@/lib/intro";
import { localize, pageName, stripLang } from "@/lib/i18n";
import { useLang } from "@/lib/i18n-client";

/* Site dock (Aceternity Floating Dock) on every page: Home plus the header's links, each with its icon
   (the link to the page you are on is left out). Hidden at the top of the page; on the first scroll it springs up from the bottom, and it leaves again back at the top.
   Bottom centre on desktop; bottom left on phones (the quick-contact button owns bottom right).
   The dock keeps the Aceternity source's shapes and motion 1:1, in brandbook colours (see floating-dock.tsx). */

const ICON = "h-full w-full"; // colour comes from the dock tile (white, navy on hover)
const ICONS: Record<string, React.ReactNode> = {
  "/about": <IconUsers className={ICON} />,
  "/services": <IconPackage className={ICON} />,
  "/track": <IconTruckDelivery className={ICON} />,
  "/useful-info": <IconBook2 className={ICON} />,
  "/blog": <IconNews className={ICON} />,
  "/faq": <IconHelp className={ICON} />,
  "/contact": <IconMail className={ICON} />,
};
// a page's name as the header shows it, preferring the dropdown entry (so /about reads "About us", not "Company")
const label = (href: string) => NAV.flatMap((n) => [...(n.children ?? []), n]).find((n) => n.href === href)?.label ?? href;
const LINKS = [
  { title: "Home", href: "/", icon: <IconHome className={ICON} /> },
  // every page in the header (top level and dropdowns), in dock order: About us, Services, Track, Useful info, Blog, FAQ, Contact
  ...["/about", "/services", "/track", "/useful-info", "/blog", "/faq", "/contact"].map((href) => ({ title: label(href), href, icon: ICONS[href] })),
];

export default function HomeDock() {
  const reduce = useReducedMotion();
  const pathname = stripLang(usePathname());
  const lang = useLang();
  // the page you are on is left out; links keep the visitor in their language
  const items = LINKS.filter((l) => l.href !== pathname).map((l) => ({ ...l, title: pageName(l.title, lang), href: localize(l.href, lang) }));
  const [shown, setShown] = useState(false);
  const introDone = useIntroDone();
  const [ready, setReady] = useState(false); // never over the home loader; right away on pages without one
  useEffect(() => { setReady(introDone || !document.querySelector(".wf-intro-bg")); }, [introDone]);

  useEffect(() => {
    const onScroll = () => setShown(window.scrollY > 80);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (pathname === "/soon") return null; // the holding page has no site navigation
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex justify-start px-4 md:bottom-6 md:justify-center">
      <AnimatePresence>
        {shown && ready && (
          <motion.nav
            aria-label={lang === "ka" ? "გვერდები" : "Page sections"}
            className="pointer-events-auto"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 80, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 80, scale: 0.92 }}
            transition={reduce ? { duration: 0.2 } : { type: "spring", stiffness: 260, damping: 24 }}
          >
            <FloatingDock items={items} />
          </motion.nav>
        )}
      </AnimatePresence>
    </div>
  );
}

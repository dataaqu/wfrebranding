"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import NextLink from "next/link";
import { Link, useLang } from "@/lib/i18n-client";
import { localize, pageName, stripLang } from "@/lib/i18n";
import { usePathname } from "next/navigation";
import { useReducedMotion } from "motion/react";
import { animate, createAnimatable, cubicBezier, utils } from "animejs";
import { Button, IconArrow, LogoHorizontal, chamfer } from "@/components/brand/design-system";
import MobileMenu, { Burger } from "./MobileMenu";

const LANG_ITEMS = [{ code: "en", name: "EN" }, { code: "ka", name: "KA" }] as const;

// Main navigation; `children` open in a dropdown under their parent (hover or keyboard focus).
type NavItem = { label: string; href: string; children?: { label: string; href: string }[] };
export const NAV: NavItem[] = [
  { label: "Company", href: "/about", children: [
    { label: "About us", href: "/about" },
    { label: "Contact", href: "/contact" },
    { label: "Career", href: "/career" },
  ] },
  { label: "Services", href: "/services" },
  { label: "Track your cargo", href: "/track" },
  { label: "Useful info", href: "/useful-info" },
  { label: "Blog", href: "/blog" },
  { label: "FAQ", href: "/faq" },
];
// the burger menu has no dropdowns: every page in one list, the company pages without their parent
const MENU = [...NAV[0].children!.slice(0, 1), ...NAV.slice(1), ...NAV[0].children!.slice(1).reverse()].map(({ label, href }) => ({ label, href }));
const SHADOW = { textShadow: "0 1px 10px rgba(4,4,43,0.45)" };

/** Site header (Flexport-style): fixed; slides away on scroll down, back in on scroll up with a solid navy
 *  bar. Over the home hero it starts transparent (with a navy fade for legibility on the video); `solid`
 *  pages without a dark hero keep the navy bar from the start. Nav hover: a small lime square jumps to the
 *  centre of the hovered item with a slight overshoot and fades out where it is when the pointer leaves.
 *  Below lg the bar never slides away and the nav lives in a burger menu (MobileMenu), and on phones so does the quote button. */
export default function Header({ solid: alwaysSolid = false }: { solid?: boolean }) {
  const reduce = useReducedMotion();
  const pathname = stripLang(usePathname());
  const lang = useLang();
  const headerRef = useRef<HTMLElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const navDot = useRef<HTMLSpanElement>(null);
  const [menu, setMenu] = useState(false); // burger menu, below lg
  const closeMenu = useCallback(() => setMenu(false), []);

  useEffect(() => {
    const header = headerRef.current!, bar = header.querySelector<HTMLElement>(".wf-header-bg")!;
    const scrim = header.querySelector<HTMLElement>(".wf-header-scrim"); // only over the home hero
    let lastY = window.scrollY, hidden = false, solid = alwaysSolid;
    const wide = matchMedia("(min-width: 1024px)"); // below lg the bar stays put, so the burger menu is always in reach
    const onScroll = () => {
      const y = window.scrollY, dy = y - lastY;
      const wantSolid = alwaysSolid || y > 40;
      if (Math.abs(dy) >= 4) {
        const wantHidden = wide.matches && dy > 0 && y > 120;
        if (wantHidden !== hidden) {
          hidden = wantHidden;
          if (reduce) utils.set(header, { y: hidden ? "-100%" : "0%" });
          else animate(header, hidden ? { y: "-100%", duration: 380, ease: "inOut(2)" } : { y: "0%", duration: 520, ease: "out(3)" });
        }
        lastY = y;
      }
      if (wantSolid !== solid) {
        solid = wantSolid;
        // switch instantly while the bar is out of view; fade when it is on screen (back at the top)
        const layers: [HTMLElement, number][] = [[bar, solid ? 1 : 0], ...(scrim ? [[scrim, solid ? 0 : 1] as [HTMLElement, number]] : [])];
        layers.forEach(([el, opacity]) => {
          if (reduce || hidden) utils.set(el, { opacity });
          else animate(el, { opacity, duration: 300, ease: "out(2)" });
        });
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); utils.remove([header, bar, ...(scrim ? [scrim] : [])]); };
  }, [reduce, alwaysSolid]);

  useEffect(() => {
    const nav = navRef.current, dot = navDot.current;
    if (!nav || !dot) return;
    const DOT = 6, MOVE = reduce ? 0 : 400, FADE = 150;
    const indicator = createAnimatable(dot, { x: { duration: MOVE, ease: cubicBezier(0.34, 1.56, 0.64, 1) }, opacity: { duration: FADE, ease: "linear" } });
    const over = (e: MouseEvent) => {
      const item = (e.target as Element).closest<HTMLElement>("[data-nav-item]");
      if (!item) return;
      const r = item.getBoundingClientRect(), n = nav.getBoundingClientRect();
      indicator.x(r.left + r.width / 2 - n.left - DOT / 2, MOVE);
      indicator.opacity(1, FADE);
    };
    const leave = () => indicator.opacity(0, FADE);
    nav.addEventListener("mouseover", over);
    nav.addEventListener("mouseleave", leave);
    return () => { nav.removeEventListener("mouseover", over); nav.removeEventListener("mouseleave", leave); indicator.revert(); };
  }, [reduce]);

  return (
    <>
    {/* above the open menu (z-60), and both above the dock and the chat button */}
    <header ref={headerRef} id="header" className={`fixed inset-x-0 top-0 ${menu ? "z-[61]" : "z-40"}`}>
      {/* the hero video changes colour scene to scene: a navy fade behind the bar keeps logo and links readable on any frame */}
      {!alwaysSolid && <div aria-hidden="true" className={`wf-header-scrim pointer-events-none absolute inset-x-0 top-0 h-40 ${menu ? "invisible" : ""}`} style={{ background: "linear-gradient(180deg, rgba(4,4,43,0.75) 0%, rgba(4,4,43,0.45) 50%, rgba(4,4,43,0) 100%)" }} />}
      <div aria-hidden="true" className="wf-header-bg absolute inset-0" style={{ background: "#04042b", opacity: alwaysSolid ? 1 : 0 }} />
      <div className="relative mx-auto flex h-20 max-w-[1600px] items-center justify-between gap-3 px-5 md:gap-6 md:px-10 lg:gap-4 lg:px-6 xl:gap-6 xl:px-16">{/* tighter at 1024–1279 so the nav items + CTA fit */}
        <Link href="/" aria-label={lang === "ka" ? "WEFORWARD - მთავარი" : "WEFORWARD home"}>{lang === "ka"
          // eslint-disable-next-line @next/next/no-img-element
          ? <img src="/assets/logos/logo-header-ka.webp" alt="" width={612} height={120} className="h-7 w-auto sm:h-8 md:h-10 lg:h-8 xl:h-10" />
          : <><span className="md:hidden"><LogoHorizontal size="sm" wordColor="#ffffff" /></span><span className="hidden md:inline-flex"><LogoHorizontal size="md" wordColor="#ffffff" /></span></>}</Link>
        <nav ref={navRef} aria-label={lang === "ka" ? "მთავარი მენიუ" : "Main"} className={`relative hidden items-center gap-2.5 py-4 lg:flex xl:gap-5 2xl:gap-8 ${lang === "ka" ? "" : "min-[1400px]:gap-8"}`} style={SHADOW}>
          {NAV.map(({ label, href, children }) => {
            const cls = "wf-sub whitespace-nowrap text-xs font-bold transition-colors hover:text-volt-500 xl:text-sm";
            if (!children) return <Link key={label} href={href} data-nav-item className={cls} style={{ color: "#ffffff" }}>{lang === "ka" && href === "/useful-info"
              ? <><span className="hidden min-[1400px]:inline">{pageName(label, lang)}</span><span className="min-[1400px]:hidden">ინფორმაცია</span></> // the full name only fits on wide screens
              : pageName(label, lang)}</Link>;
            return (
              <div key={label} className="group/dd relative">
                <Link href={href} data-nav-item aria-haspopup="true" className={`${cls} inline-flex items-center gap-1.5`} style={{ color: "#ffffff" }}>
                  {pageName(label, lang)}
                  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 transition-transform duration-200 group-hover/dd:rotate-180 group-focus-within/dd:rotate-180" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
                </Link>
                {/* pt bridges the gap so the pointer can travel from the label into the panel; the panel stays
                    focusable while hidden, so Tab from the label reaches its items and opens it */}
                <div className="pointer-events-none absolute left-1/2 top-full -translate-x-1/2 pt-5 opacity-0 transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] [filter:drop-shadow(0_20px_36px_rgba(4,4,43,0.45))] [transform:translate(-50%,-8px)] group-hover/dd:pointer-events-auto group-hover/dd:opacity-100 group-hover/dd:[transform:translate(-50%,0)] group-focus-within/dd:pointer-events-auto group-focus-within/dd:opacity-100 group-focus-within/dd:[transform:translate(-50%,0)]">
                  {/* navy panel with the brand cut corner and a lime hairline on top; a lime square slides in
                      on hover and marks the page you are on */}
                  <ul className="relative w-[220px] bg-ink-950 p-2" style={{ textShadow: "none", ...chamfer(16, "tr") }}>
                    <span aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-volt-500/70" />
                    {children.map((c, i) => {
                      const here = pathname === c.href;
                      return (
                        <li key={c.href} className="opacity-0 transition-[opacity,transform] duration-300 ease-out [transform:translateY(-4px)] group-hover/dd:opacity-100 group-hover/dd:[transform:none] group-focus-within/dd:opacity-100 group-focus-within/dd:[transform:none]"
                          style={{ transitionDelay: `${60 + i * 45}ms` }}>
                          <Link href={c.href} aria-current={here ? "page" : undefined}
                            className="group/item flex px-4 py-3 transition-colors hover:bg-white/[0.04] focus-visible:bg-white/[0.04] focus-visible:outline-none">
                            <span className={`wf-sub flex items-center text-[13px] font-bold transition-colors group-hover/item:text-volt-500 group-focus-visible/item:text-volt-500 ${here ? "text-volt-500" : "text-white"}`}>
                              <span aria-hidden="true" className={`h-1.5 bg-volt-500 transition-[width,margin] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/item:mr-2.5 group-hover/item:w-1.5 group-focus-visible/item:mr-2.5 group-focus-visible/item:w-1.5 ${here ? "mr-2.5 w-1.5" : "mr-0 w-0"}`} />
                              {pageName(c.label, lang)}
                            </span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
            );
          })}
          <span ref={navDot} aria-hidden="true" className="pointer-events-none absolute bottom-0 left-0 h-1.5 w-1.5 bg-volt-500" style={{ opacity: 0 }} />
        </nav>
        <div className="flex items-center gap-2 sm:gap-3 md:gap-5">
          {/* language menu: opens on hover (or focus/tap) like Company and offers the other language, same page */}
          <div className="group/lang relative">
            <button type="button" data-anim="lang-switch" aria-haspopup="true"
              aria-label={lang === "en" ? "Language: English" : "ენა: ქართული"}
              className="wf-sub inline-flex min-h-11 items-center gap-2 whitespace-nowrap text-xs font-bold transition-colors hover:text-volt-500 md:text-sm"
              style={{ color: "#ffffff", ...SHADOW }}>
              <svg viewBox="0 0 24 24" className="hidden h-5 w-5 sm:block lg:hidden xl:block" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18" /></svg>
              {lang.toUpperCase()}
              <svg viewBox="0 0 24 24" className="hidden h-3.5 w-3.5 transition-transform duration-200 group-hover/lang:rotate-180 group-focus-within/lang:rotate-180 md:block" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
            </button>
            <div className="pointer-events-none absolute left-1/2 top-full pt-3 opacity-0 transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] [filter:drop-shadow(0_20px_36px_rgba(4,4,43,0.45))] [transform:translate(-50%,-8px)] group-hover/lang:pointer-events-auto group-hover/lang:opacity-100 group-hover/lang:[transform:translate(-50%,0)] group-focus-within/lang:pointer-events-auto group-focus-within/lang:opacity-100 group-focus-within/lang:[transform:translate(-50%,0)]">
              <ul className="relative w-[84px] bg-ink-950 p-1.5" style={{ textShadow: "none", ...chamfer(12, "tr") }}>
                <span aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-volt-500/70" />
                {LANG_ITEMS.filter((l) => l.code !== lang).map((l) => (
                  <li key={l.code}>
                    <NextLink href={localize(pathname, l.code)} hrefLang={l.code} lang={l.code}
                      className="group/item flex items-center px-3 py-2.5 transition-colors hover:bg-white/[0.04] focus-visible:bg-white/[0.04] focus-visible:outline-none">
                      <span className="wf-sub flex items-center text-[13px] font-bold text-white transition-colors group-hover/item:text-volt-500 group-focus-visible/item:text-volt-500">
                        <span aria-hidden="true" className="mr-0 h-1.5 w-0 bg-volt-500 transition-[width,margin] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/item:mr-2.5 group-hover/item:w-1.5" />
                        {l.name}
                      </span>
                    </NextLink>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <Button id="nav-quote" href="/quote" variant="purple" className="max-md:hidden">{lang === "ka" ? <><span className="hidden 2xl:inline">მიიღეთ შეთავაზება</span><span className="2xl:hidden">შეთავაზება</span></> : "Get inquiry"} <IconArrow /></Button>{/* short Georgian label below 2xl, where it would not fit */}
          <Burger open={menu} onClick={() => setMenu((o) => !o)} />
        </div>
      </div>
    </header>
    <MobileMenu open={menu} onClose={closeMenu} links={MENU} pathname={pathname} />
    </>
  );
}

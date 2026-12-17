/* Languages. English is the main language and lives at the plain URLs (/about); Georgian lives under /ka
   (/ka/about). proxy.ts rewrites the plain URLs to /en internally, so every page sits in app/[lang]. */

export const LANGS = ["en", "ka"] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = "en";

export const isLang = (v: unknown): v is Lang => LANGS.includes(v as Lang);

/** "/about" → "/about" (en) or "/ka/about" (ka). Leaves external links, mailto/tel and bare #anchors alone. */
export function localize(href: string, lang: Lang): string {
  if (lang === DEFAULT_LANG || !href.startsWith("/") || href.startsWith("//")) return href;
  if (href === "/") return "/ka";
  if (href.startsWith("/#") || href.startsWith("/?")) return `/ka${href.slice(1)}`;
  return `/ka${href}`;
}

/** The visible path without its language prefix: "/ka/about" → "/about", "/ka" → "/". */
export function stripLang(pathname: string): string {
  if (pathname === "/ka" || pathname === "/en") return "/";
  if (pathname.startsWith("/ka/") || pathname.startsWith("/en/")) return pathname.slice(3);
  return pathname;
}

/** Pick the strings for a language; Georgian falls back to English for anything not translated yet. */
export function pick<T extends object>(table: { en: T; ka?: Partial<T> }, lang: Lang): T {
  return lang === "ka" ? { ...table.en, ...table.ka } : table.en;
}

/** Metadata alternates for a page: canonical in its own language plus hreflang links to both versions. */
export function alternates(path: string, lang: string) {
  const l: Lang = isLang(lang) ? lang : DEFAULT_LANG;
  return { canonical: localize(path, l), languages: { en: path, ka: localize(path, "ka"), "x-default": path } };
}

/** Page and menu names shared by the header, footer and dock, keyed by their English text. */
const NAMES_KA: Record<string, string> = {
  Home: "მთავარი", Company: "კომპანია", "About us": "ჩვენ შესახებ", Contact: "კონტაქტი", Career: "კარიერა", Services: "სერვისები",
  "Track your cargo": "ტვირთის თრექინგი", "Useful info": "სასარგებლო ინფორმაცია", Blog: "ბლოგი", FAQ: "კითხვები",
};
export const pageName = (en: string, lang: Lang) => (lang === "ka" ? NAMES_KA[en] ?? en : en);

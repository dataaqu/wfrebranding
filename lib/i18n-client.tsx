"use client";

import { createContext, useContext } from "react";
import NextLink from "next/link";
import { DEFAULT_LANG, localize, pick, type Lang } from "./i18n";

const LangContext = createContext<Lang>(DEFAULT_LANG);

export function LangProvider({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return <LangContext.Provider value={lang}>{children}</LangContext.Provider>;
}

export const useLang = () => useContext(LangContext);

/** Strings for the current language (Georgian falls back to English until translated). */
export function useT<T extends object>(table: { en: T; ka?: Partial<T> }): T {
  return pick(table, useLang());
}

/** next/link that keeps the visitor in their language: href="/about" goes to /ka/about on the Georgian site. */
export function Link({ href, ...rest }: React.ComponentProps<typeof NextLink> & { href: string }) {
  return <NextLink href={localize(href, useLang())} {...rest} />;
}

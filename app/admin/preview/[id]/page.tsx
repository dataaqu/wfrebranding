import { notFound } from "next/navigation";
import Article from "@/components/sections/Article";
import { EMPTY_FIELDS } from "@/lib/article";
import { LangProvider } from "@/lib/i18n-client";
import { requireAdmin } from "@/lib/server/auth";
import { getPost, relatedPosts } from "@/lib/server/posts";

/** A saved article as visitors will see it, published or not. */
export default async function Preview({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ lang?: string }> }) {
  await requireAdmin();
  const lang = (await searchParams).lang === "en" ? "en" : "ka";
  const p = await getPost({ id: (await params).id });
  if (!p) notFound();
  const text = p[lang] ?? { ...EMPTY_FIELDS, postId: p.id, lang, ready: false };
  return (
    <LangProvider lang={lang}>
      <div lang={lang}>
        <div className="fixed bottom-4 left-4 z-[60] flex flex-wrap items-center gap-x-4 bg-volt-500 px-4 text-[14px] font-semibold text-ink-950">
          <p className="py-2">გადახედვა: {p.status === "published" ? "ეს სტატია გამოქვეყნებულია" : "სტატია ჯერ არ არის გამოქვეყნებული"}</p>
          {(["ka", "en"] as const).map((l) => <a key={l} href={`?lang=${l}`} aria-current={l === lang ? "page" : undefined} className={`inline-flex min-h-11 items-center ${l === lang ? "underline underline-offset-4" : "font-normal"}`}>{l === "ka" ? "ქართული" : "English"}</a>)}
        </div>
        {/* to look at only: the site's own links and language switch don't work from here */}
        <div inert><Article post={{ ...p, [lang]: text }} lang={lang} related={await relatedPosts(lang, p.id, text.tag)} /></div>
      </div>
    </LangProvider>
  );
}

import type { Metadata } from "next";
import { notFound, permanentRedirect, redirect } from "next/navigation";
import { cache } from "react";
import Article from "@/components/sections/Article";
import { localize, type Lang } from "@/lib/i18n";
import { getPost, movedTo, relatedPosts } from "@/lib/server/posts";
import { SITE_URL } from "@/lib/site";

type Props = { params: Promise<{ lang: Lang; slug: string }> };
const load = cache((slug: string) => getPost({ slug }));
const urlOf = (slug: string, lang: Lang) => localize(`/blog/${slug}`, lang);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  const post = await load(slug), t = post?.[lang];
  if (!post || !t?.ready) return {};
  const title = t.seoTitle || t.title, description = t.seoDescription || t.excerpt, url = urlOf(slug, lang), photo = post.shareId ?? post.coverId;
  // hreflang only for languages this article really exists in
  const languages = Object.fromEntries((["en", "ka"] as const).filter((l) => post[l]?.ready).map((l) => [l, urlOf(slug, l)]));
  const images = photo ? [{ url: `/media/${photo}-share.jpg`, width: 1200, height: 630, alt: t.coverAlt || t.title }] : undefined;
  return {
    title: `${title} - WEFORWARD`, description,
    alternates: { canonical: url, languages: { ...languages, "x-default": post.en?.ready ? languages.en : languages.ka } },
    openGraph: { type: "article", siteName: "WEFORWARD", locale: lang === "ka" ? "ka_GE" : "en_US", title, description, url, images, publishedTime: post.date, modifiedTime: post.updatedAt.toISOString() },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default async function PostPage({ params }: Props) {
  const { lang, slug } = await params;
  const post = await load(slug);
  if (!post) {
    const now = await movedTo(slug);
    if (now) permanentRedirect(urlOf(now, lang));
    notFound();
  }
  const t = post[lang];
  if (!t?.ready) redirect(localize("/blog", lang)); // not written in this language (the header's language switch leads here)
  const url = SITE_URL + urlOf(slug, lang), org = { "@type": "Organization", name: "WEFORWARD", url: SITE_URL };
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "BlogPosting", headline: t.title, description: t.seoDescription || t.excerpt, inLanguage: lang, articleSection: t.tag, mainEntityOfPage: url, url,
        ...(post.coverId ? { image: [`${SITE_URL}/media/${post.coverId}-share.jpg`, `${SITE_URL}/media/${post.coverId}-2000.webp`] } : {}),
        datePublished: post.date, dateModified: post.updatedAt.toISOString(), author: org, publisher: org },
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: lang === "ka" ? "ბლოგი" : "Blog", item: SITE_URL + localize("/blog", lang) },
        { "@type": "ListItem", position: 2, name: t.title, item: url }] },
    ],
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />
      <Article post={post} lang={lang} related={await relatedPosts(lang, post.id, t.tag)} />
    </>
  );
}

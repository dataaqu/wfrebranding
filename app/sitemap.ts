import type { MetadataRoute } from "next";
import { localize, type Lang } from "@/lib/i18n";
import { jobsForSitemap } from "@/lib/server/jobs";
import { postsForSitemap } from "@/lib/server/posts";
import { SITE_URL } from "@/lib/site";

const PAGES = ["/", "/about", "/services", "/useful-info", "/blog", "/career", "/faq", "/contact", "/quote", "/track"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries = (path: string, langs: Lang[], lastModified?: Date) => {
    const url = (l: Lang) => (SITE_URL + localize(path, l)).replace(/\/$/, "");
    const languages = Object.fromEntries(langs.map((l) => [l, url(l)]));
    languages["x-default"] = languages.en ?? languages.ka;
    return langs.map((l) => ({ url: url(l), lastModified, alternates: { languages } }));
  };
  const [posts, jobs] = await Promise.all([postsForSitemap(), jobsForSitemap()]);
  return [...PAGES.flatMap((p) => entries(p, ["en", "ka"])), ...posts.flatMap((p) => entries(`/blog/${p.slug}`, p.langs, p.updatedAt)), ...jobs.flatMap((j) => entries(`/career/${j.slug}`, j.langs, j.updatedAt))];
}

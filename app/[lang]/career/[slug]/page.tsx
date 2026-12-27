import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import CvUpload from "@/components/sections/CvUpload";
import JobPage from "@/components/sections/JobPage";
import SubPage from "@/components/sections/SubPage";
import { today } from "@/lib/blog";
import { localize, type Lang } from "@/lib/i18n";
import { isClosed, lines } from "@/lib/jobs";
import { getJob } from "@/lib/server/jobs";
import { SITE_URL } from "@/lib/site";

type Props = { params: Promise<{ lang: Lang; slug: string }> };
const load = cache((slug: string) => getJob({ slug }));
const urlOf = (slug: string, lang: Lang) => localize(`/career/${slug}`, lang);
const GOOGLE_TYPE = { full: "FULL_TIME", part: "PART_TIME", contract: "CONTRACTOR", intern: "INTERN" };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  const job = await load(slug), t = job?.[lang];
  if (!job || !t?.ready) return {};
  const text = lines(t.description).join(" "), description = text.length > 160 ? `${text.slice(0, 157).trimEnd()}…` : text, url = urlOf(slug, lang);
  const languages = Object.fromEntries((["en", "ka"] as const).filter((l) => job[l]?.ready).map((l) => [l, urlOf(slug, l)])); // only those it is written in
  return {
    title: `${t.title} - WEFORWARD`, description,
    ...(isClosed(job.deadline, today()) ? { robots: { index: false } } : {}),
    alternates: { canonical: url, languages: { ...languages, "x-default": languages.en ?? languages.ka } },
    openGraph: { type: "website", siteName: "WEFORWARD", locale: lang === "ka" ? "ka_GE" : "en_US", title: t.title, description, url },
  };
}

export default async function VacancyPage({ params }: Props) {
  const { lang, slug } = await params;
  const job = await load(slug);
  if (!job) notFound();
  const t = job[lang], ka = lang === "ka";
  if (!t?.ready) redirect(localize("/career", lang)); // not written in this language (the header's language switch leads here)
  const closed = isClosed(job.deadline, today());
  const safe = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const list = (title: string, s: string) => (lines(s).length ? `<p><strong>${title}</strong></p><ul>${lines(s).map((l) => `<li>${safe(l)}</li>`).join("")}</ul>` : "");
  // Google's job search reads this; a closed vacancy must not offer it
  const data = {
    "@context": "https://schema.org", "@type": "JobPosting", title: t.title, url: SITE_URL + urlOf(slug, lang),
    description: lines(t.description).map((p) => `<p>${safe(p)}</p>`).join("") + list(ka ? "მოვალეობები" : "Responsibilities", t.duties) + list(ka ? "მოთხოვნები" : "Requirements", t.requirements),
    identifier: { "@type": "PropertyValue", name: "WEFORWARD", value: job.id }, datePosted: job.publishedAt!.toISOString(), ...(job.deadline ? { validThrough: `${job.deadline}T23:59:59+04:00` } : {}),
    employmentType: GOOGLE_TYPE[job.type], hiringOrganization: { "@type": "Organization", name: "WEFORWARD", sameAs: SITE_URL },
    jobLocation: { "@type": "Place", address: { "@type": "PostalAddress", addressLocality: t.location, addressCountry: "GE" } }, directApply: true,
  };
  return (
    <SubPage>
      {!closed && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />}
      <JobPage job={{ ...t, type: job.type, deadline: job.deadline }} lang={lang} closed={closed} />
      {!closed && <CvUpload jobs={[{ id: job.id, title: t.title }]} own />}
    </SubPage>
  );
}

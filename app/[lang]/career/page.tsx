import type { Metadata } from "next";
import { formatPostDate } from "@/lib/blog";
import { alternates, type Lang } from "@/lib/i18n";
import { TYPE_NAMES, lines } from "@/lib/jobs";
import { listJobs } from "@/lib/server/jobs";
import SubPage from "@/components/sections/SubPage";
import PageIntro from "@/components/sections/PageIntro";
import EmptyState from "@/components/sections/EmptyState";
import Jobs from "@/components/sections/Jobs";
import CvUpload from "@/components/sections/CvUpload";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return {
    title: lang === "ka" ? "კარიერა - WEFORWARD" : "Career - WEFORWARD",
    alternates: alternates("/career", lang),
    description: lang === "ka" ? "შემოუერთდი WEFORWARD-ის გუნდს თბილისში." : "Work with the WEFORWARD team in Tbilisi.",
  };
}

export default async function CareerPage({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params, ka = lang === "ka", open = await listJobs(lang);
  const jobs = open.map((j) => ({ id: j.id, slug: j.slug, title: j.title, summary: lines(j.description)[0] ?? "",
    tags: [j.team, j.location, TYPE_NAMES[lang][j.type], j.deadline ? `${ka ? "ბოლო ვადა" : "Apply by"}: ${formatPostDate(j.deadline, lang)}` : ""].filter(Boolean) }));
  return (
    <SubPage>
      <PageIntro title={ka ? "კარიერა" : "Career"} text={ka ? "შემოუერთდი შენი ტვირთის მიღმა მყოფ გუნდს." : "Join the team behind your cargo."} />
      {jobs.length ? (
        <Jobs jobs={jobs} />
      ) : (
        <EmptyState
          title={ka ? "ამჟამად ღია ვაკანსია არ არის" : "No open positions right now"}
          text={ka
            ? "ამ ეტაპზე ღია პოზიციები არ გვაქვს. ყოველთვის მოხარული ვართ გავიცნოთ ადამიანები, რომლებიც დაინტერესებული არიან ტვირთების გადაზიდვით, საბაჟო მომსახურებითა და ლოგისტიკით. გამოგვიგზავნე რეზიუმე მოკლე აღწერასთან ერთად და შესაფერისი შესაძლებლობის გამოჩენისას დაგიკავშირდებით."
            : "There are no open roles at the moment. We’re always glad to hear from people interested in freight forwarding, customs brokerage and logistics. Send us a short introduction and your CV, and we’ll be in touch if a suitable opportunity becomes available."}
          cta={{ label: ka ? "რეზიუმეს გაგზავნა" : "Send your CV", href: "#cv" }}
        />
      )}
      <CvUpload jobs={jobs.map(({ id, title }) => ({ id, title }))} />
    </SubPage>
  );
}

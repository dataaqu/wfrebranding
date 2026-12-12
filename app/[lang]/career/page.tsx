import type { Metadata } from "next";
import { alternates } from "@/lib/i18n";
import SubPage from "@/components/sections/SubPage";
import PageIntro from "@/components/sections/PageIntro";
import EmptyState from "@/components/sections/EmptyState";
import Jobs, { type Job } from "@/components/sections/Jobs";
import CvUpload from "@/components/sections/CvUpload";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return {
    title: lang === "ka" ? "კარიერა - WEFORWARD" : "Career - WEFORWARD",
    alternates: alternates("/career", lang),
    description: lang === "ka" ? "შემოუერთდი WEFORWARD-ის გუნდს თბილისში." : "Work with the WEFORWARD team in Tbilisi.",
  };
}

// Openings per language. Empty until the real ones are connected (they will come from a CMS):
// with no openings the page shows the "no open positions" panel and the CV form stays below it.
const JOBS_EN: Job[] = [];
const JOBS_KA: Job[] = [];

export default async function CareerPage({ params }: { params: Promise<{ lang: string }> }) {
  const ka = (await params).lang === "ka";
  const JOBS = ka ? JOBS_KA : JOBS_EN;
  return (
    <SubPage>
      <PageIntro title={ka ? "კარიერა" : "Career"} text={ka ? "შემოუერთდი შენი ტვირთის მიღმა მყოფ გუნდს." : "Join the team behind your cargo."} />
      {JOBS.length ? (
        <Jobs jobs={JOBS} />
      ) : (
        <EmptyState
          title={ka ? "ამჟამად ღია ვაკანსია არ არის" : "No open positions right now"}
          text={ka
            ? "ამ ეტაპზე ღია პოზიციები არ გვაქვს. ყოველთვის მოხარული ვართ გავიცნოთ ადამიანები, რომლებიც დაინტერესებული არიან ტვირთების გადაზიდვით, საბაჟო მომსახურებითა და ლოგისტიკით. გამოგვიგზავნე რეზიუმე მოკლე აღწერასთან ერთად და შესაფერისი შესაძლებლობის გამოჩენისას დაგიკავშირდებით."
            : "There are no open roles at the moment. We’re always glad to hear from people interested in freight forwarding, customs brokerage and logistics. Send us a short introduction and your CV, and we’ll be in touch if a suitable opportunity becomes available."}
          cta={{ label: ka ? "რეზიუმეს გაგზავნა" : "Send your CV", href: "#cv" }}
        />
      )}
      <CvUpload positions={JOBS.map((j) => j.title)} />
    </SubPage>
  );
}

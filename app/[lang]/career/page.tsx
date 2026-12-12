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

// TODO: sample openings to show the layout; replace with the real ones (empty list = the "no open positions" panel)
const JOBS_EN: Job[] = [
  { title: "Logistics Manager", team: "Operations", location: "Tbilisi", type: "Full-time", summary: "Plan and coordinate shipments across road, sea, air and rail, working with carriers and partners from booking through delivery." },
  { title: "Sales Manager", team: "Sales", location: "Tbilisi", type: "Full-time", summary: "Build relationships with shipping customers, understand their cargo needs and prepare routes and quotes with the operations team." },
];
const JOBS_KA: Job[] = [
  { title: "ლოჯისტიკის მენეჯერი", team: "ოპერაციები", location: "თბილისი", type: "სრული განაკვეთი", summary: "დაგეგმე და ზედამხედველობა გაუწიე საავტომობილო, საზღვაო, საჰაერო და სარკინიგზო გადაზიდვებს ჩვენს პარტნიორებთან თანამშრომლობის ფარგლებში - ტვირთის დაჯავშნიდან, მის ჩაბარებამდე." },
  { title: "გაყიდვების მენეჯერი", team: "გაყიდვები", location: "თბილისი", type: "სრული განაკვეთი", summary: "დაამყარეთ ურთიერთობები სატრანსპორტო მომსახურების მომხმარებლებთან, შეისწავლეთ მათი ტვირთის გადაზიდვის საჭიროებები და საოპერაციო გუნდთან ერთად მოამზადეთ მარშრუტებისა და ფასების შეთავაზებები." },
];

export default async function CareerPage({ params }: { params: Promise<{ lang: string }> }) {
  const ka = (await params).lang === "ka";
  const JOBS = ka ? JOBS_KA : JOBS_EN;
  return (
    <SubPage>
      <PageIntro title={ka ? "კარიერა" : "Career"} text={ka ? "შემოუერთდი შენი ტვირთის მიღმა მყოფ გუნდს." : "Join the team behind your cargo."} />
      {JOBS.length ? (
        <>
          <Jobs jobs={JOBS} />
          <CvUpload positions={JOBS.map((j) => j.title)} />
        </>
      ) : (
        <EmptyState title="No open positions right now" text="There are no open roles at the moment. We’re always glad to hear from people interested in freight forwarding, customs brokerage and logistics. Send us a short introduction and your CV, and we’ll be in touch if a suitable opportunity becomes available." cta={{ label: "Get in Touch", href: "/contact" }} />
      )}
    </SubPage>
  );
}

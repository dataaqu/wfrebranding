import type { Metadata } from "next";
import SubPage from "@/components/sections/SubPage";
import PageIntro from "@/components/sections/PageIntro";
import EmptyState from "@/components/sections/EmptyState";
import Jobs, { type Job } from "@/components/sections/Jobs";
import CvUpload from "@/components/sections/CvUpload";

export const metadata: Metadata = {
  title: "Career - WEFORWARD",
  alternates: { canonical: "/career" },
  description: "Work with the WEFORWARD team in Tbilisi.",
};

// TODO: sample openings to show the layout; replace with the real ones (empty list = the "no open positions" panel)
const JOBS: Job[] = [
  { title: "Logistics Manager", team: "Operations", location: "Tbilisi", type: "Full-time", summary: "Plan and coordinate shipments across road, sea, air and rail, working with carriers and partners from booking through delivery." },
  { title: "Sales Manager", team: "Sales", location: "Tbilisi", type: "Full-time", summary: "Build relationships with shipping customers, understand their cargo needs and prepare routes and quotes with the operations team." },
  { title: "Office Manager", team: "Administration", location: "Tbilisi", type: "Full-time", summary: "Keep the office running smoothly: documents, scheduling, supplies and support for a busy freight forwarding team." },
];

export default function CareerPage() {
  return (
    <SubPage>
      <PageIntro title="Career" text="Join the team behind your cargo." />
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

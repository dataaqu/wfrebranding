import type { Metadata } from "next";
import { alternates } from "@/lib/i18n";
import SubPage from "@/components/sections/SubPage";
import PageIntro from "@/components/sections/PageIntro";
import Incoterms from "@/components/sections/Incoterms";
import Containers from "@/components/sections/Containers";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return {
    title: lang === "ka" ? "სასარგებლო ინფორმაცია - WEFORWARD" : "Useful info - WEFORWARD",
    alternates: alternates("/useful-info", lang),
    description: lang === "ka" ? "Incoterms 2020-ის პირობები და კონტეინერების ტიპები, ზომები და ტვირთამწეობა, მარტივად ახსნილი." : "Incoterms 2020 explained, plus shipping container types, inner dimensions and payloads.",
  };
}

// Reference material for shippers. Further sections go below, with a jump link each.
export default async function UsefulInfoPage({ params }: { params: Promise<{ lang: string }> }) {
  const ka = (await params).lang === "ka";
  return (
    <SubPage>
      <PageIntro
        title={ka ? "სასარგებლო ინფორმაცია" : "Useful info"}
        titleClassName={ka ? "text-[2rem] md:text-5xl" : undefined}
        text={ka ? "პრაქტიკული ცნობარი, რომელიც საერთაშორისო გადაზიდვის დაგეგმვასა და პირობებზე შეთანხმებაში დაგეხმარებათ." : "A practical reference to help you plan an international shipment and agree on its terms."}
      />
      {/* jump links to the sections below */}
      <nav aria-label={ka ? "გვერდის სექციები" : "On this page"} className="mx-auto -mt-4 flex max-w-[1600px] flex-wrap gap-x-8 gap-y-2 px-6 pb-12 md:px-10 md:pb-16 lg:px-16">
        {[["#incoterms", "Incoterms® 2020"], ["#containers", ka ? "კონტეინერების ზომები" : "Container sizes"]].map(([href, label]) => (
          <a key={href} href={href} className="inline-flex min-h-11 items-center gap-2.5 text-[15px] font-semibold text-brand-500 transition-colors hover:text-[#04042b]"><span aria-hidden="true" className="h-1.5 w-1.5 bg-brand-500" />{label}</a>
        ))}
      </nav>
      <Incoterms />
      <Containers />
    </SubPage>
  );
}

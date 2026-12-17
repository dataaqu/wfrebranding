import type { Metadata } from "next";
import { alternates } from "@/lib/i18n";
import SubPage from "@/components/sections/SubPage";
import Faq from "@/components/sections/Faq";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return {
    title: lang === "ka" ? "კითხვები - WEFORWARD" : "FAQ - WEFORWARD",
    alternates: alternates("/faq", lang),
    description: lang === "ka" ? "პასუხები ხშირად დასმულ კითხვებზე: გადაზიდვის სახეობები, ნაკრები ტვირთები, საბაჟო გაფორმება, თრექინგი და ფასის შეთავაზება." : "Answers to common questions about transport modes, groupage, customs clearance, tracking and quotes.",
  };
}

export default function FaqPage() {
  return (
    <SubPage>
      <Faq />
    </SubPage>
  );
}

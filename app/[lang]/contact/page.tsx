import type { Metadata } from "next";
import { alternates } from "@/lib/i18n";
import SubPage from "@/components/sections/SubPage";
import Contact from "@/components/sections/Contact";
import ContactInfo from "@/components/sections/ContactInfo";
import Faq from "@/components/sections/Faq";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return {
    title: lang === "ka" ? "კონტაქტი - WEFORWARD" : "Contact - WEFORWARD",
    alternates: alternates("/contact", lang),
    description: lang === "ka" ? "გვითხარით, რას გზავნით და ჩვენი გუნდი დაგიკავშირდებათ მარშრუტითა და შეთავაზებით." : "Tell us what you are shipping and our team will come back with a route and a quote.",
  };
}

export default function ContactPage() {
  return (
    <SubPage>
      <ContactInfo />
      <Contact />
      <Faq />
    </SubPage>
  );
}

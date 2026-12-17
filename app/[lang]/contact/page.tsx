import type { Metadata } from "next";
import { alternates } from "@/lib/i18n";
import SubPage from "@/components/sections/SubPage";
import ContactInfo from "@/components/sections/ContactInfo";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return {
    title: lang === "ka" ? "კონტაქტი - WEFORWARD" : "Contact - WEFORWARD",
    alternates: alternates("/contact", lang),
    description: lang === "ka" ? "WEFORWARD-ის ელფოსტა, ტელეფონის ნომრები და ოფისის მისამართი თბილისში." : "Email, phone numbers and the address of the WEFORWARD office in Tbilisi.",
  };
}

export default function ContactPage() {
  return (
    <SubPage>
      <ContactInfo />
    </SubPage>
  );
}

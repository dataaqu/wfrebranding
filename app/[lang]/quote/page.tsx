import type { Metadata } from "next";
import { alternates } from "@/lib/i18n";
import SubPage from "@/components/sections/SubPage";
import QuoteForm from "@/components/sections/QuoteForm";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return {
    title: lang === "ka" ? "მიიღეთ შეთავაზება - WEFORWARD" : "Send inquiry - WEFORWARD",
    alternates: alternates("/quote", lang),
    description: lang === "ka" ? "გვითხარით, რას გზავნით და ჩვენი გუნდი დაგიკავშირდებათ მარშრუტითა და შეთავაზებით." : "Tell us what you are shipping and our team will come back with a route and a quote.",
  };
}

export default function QuotePage() {
  return (
    <SubPage>
      <QuoteForm />
    </SubPage>
  );
}

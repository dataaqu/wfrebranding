import type { Metadata } from "next";
import { alternates } from "@/lib/i18n";
import SubPage from "@/components/sections/SubPage";
import Tracking from "@/components/sections/Tracking";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return {
    title: lang === "ka" ? "ტვირთის თრექინგი - WEFORWARD" : "Track your cargo - WEFORWARD",
    alternates: alternates("/track", lang),
    description: lang === "ka" ? "კონტეინერი, ავიაზედნადები, გემი თუ რეისი: გახსენით შესაბამისი ოფიციალური თრექინგის სისტემა ერთი ადგილიდან." : "Container, air waybill, vessel or flight: open the right official tracker from one place.",
  };
}

export default function TrackPage() {
  return (
    <SubPage>
      <Tracking />
    </SubPage>
  );
}

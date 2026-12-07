import type { Metadata } from "next";
import SubPage from "@/components/sections/SubPage";
import PageIntro from "@/components/sections/PageIntro";
import ServicesGrid from "@/components/sections/ServicesGrid";
import Routes from "@/components/sections/Routes";

export const metadata: Metadata = {
  title: "Services - WEFORWARD",
  alternates: { canonical: "/services" },
  description: "Road, sea, air and rail freight, warehousing and customs brokerage, to and from Georgia.",
};

export default function ServicesPage() {
  return (
    <SubPage>
      <PageIntro
        title="Services"
        lead="Freight services built around your shipment"
        text="Whether your cargo travels by road, sea, air or rail, our team coordinates the practical details from origin to destination. Add warehousing or customs brokerage when your shipment needs additional support."
      />
      <ServicesGrid />
      <Routes />
    </SubPage>
  );
}

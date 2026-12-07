import type { Metadata } from "next";
import SubPage from "@/components/sections/SubPage";
import PageIntro from "@/components/sections/PageIntro";
import Founders from "@/components/sections/Founders";
import Facts from "@/components/sections/Facts";
import Network from "@/components/sections/Network";

export const metadata: Metadata = {
  title: "About us - WEFORWARD",
  alternates: { canonical: "/about" },
  description: "One team for air, sea, rail and road freight plus customs brokerage, to and from Georgia.",
};

export default function AboutPage() {
  return (
    <SubPage>
      <PageIntro title="About us" text="Air, sea, rail and road freight plus customs brokerage - one partner moving your cargo from China, Europe and beyond to your door in Georgia." />
      <Founders />
      <Facts
        paragraphs={[
          "Our freight forwarders, customs brokers and operations specialists coordinate each shipment from the initial plan through delivery. You have one point of contact to help manage the route, documentation and day-to-day updates.",
          "We combine local knowledge in Georgia with an international partner network, helping your cargo move across air, sea, rail and road routes with the right support at each stage.",
        ]}
      />
      <Network intro="We work with international logistics partners and leading carriers to connect your cargo with the route and service it needs." />
    </SubPage>
  );
}

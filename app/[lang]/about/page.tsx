import type { Metadata } from "next";
import { alternates } from "@/lib/i18n";
import SubPage from "@/components/sections/SubPage";
import PageIntro from "@/components/sections/PageIntro";
import Founders from "@/components/sections/Founders";
import Facts from "@/components/sections/Facts";
import Network from "@/components/sections/Network";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return {
    title: lang === "ka" ? "ჩვენ შესახებ - WEFORWARD" : "About us - WEFORWARD",
    alternates: alternates("/about", lang),
    description: lang === "ka" ? "ერთი გუნდი საჰაერო, საზღვაო, სარკინიგზო და საავტომობილო გადაზიდვებისა და საბაჟო მომსახურებისთვის, საქართველოში და საქართველოდან." : "One team for air, sea, rail and road freight plus customs brokerage, to and from Georgia.",
  };
}

const KA = {
  title: "ჩვენ შესახებ",
  text: "საჰაერო, საზღვაო, სარკინიგზო, საავტომობილო გადაზიდვები და საბაჟო მომსახურება — ერთი პარტნიორი, რომელსაც თქვენი ტვირთი ჩინეთიდან, ევროპიდან და სხვა ქვეყნებიდან საქართველოში, თქვენს კარამდე ჩამოაქვს.",
  paragraphs: [
    "ჩვენი ფრეით ფორვარდერები, საბაჟო ბროკერები და ოპერაციების სპეციალისტები თითოეულ გადაზიდვას საწყისი დაგეგმვიდან მიწოდებამდე უწევენ კოორდინაციას. მარშრუტის, დოკუმენტაციისა და მიმდინარე ინფორმაციის მისაღებად გეყოლებათ ერთი საკონტაქტო პირი.",
    "ჩვენ ვაერთიანებთ ადგილობრივ ცოდნასა და გამოცდილებას საერთაშორისო პარტნიორთა ქსელებთან თანამშრომლობასთან, რათა თქვენს ტვირთს თითოეულ ეტაპზე ჰქონდეს შესაბამისი მხარდაჭერა საჰაერო, საზღვაო, სარკინიგზო და საავტომობილო მარშრუტებზე.",
  ],
  network: "თქვენი ტვირთისთვის საჭირო მარშრუტისა და მომსახურების შერჩევის მიზნით, ჩვენ ვთანამშრომლობთ საერთაშორისო ლოგისტიკურ პარტნიორებთან და წამყვან გადამზიდავებთან.",
};

export default async function AboutPage({ params }: { params: Promise<{ lang: string }> }) {
  const ka = (await params).lang === "ka";
  return (
    <SubPage>
      <PageIntro title={ka ? KA.title : "About us"} text={ka ? KA.text : "Air, sea, rail and road freight plus customs brokerage - one partner moving your cargo from China, Europe and beyond to your door in Georgia."} />
      <Founders />
      <Facts
        paragraphs={ka ? KA.paragraphs : [
          "Our freight forwarders, customs brokers and operations specialists coordinate each shipment from the initial plan through delivery. You have one point of contact to help manage the route, documentation and day-to-day updates.",
          "We combine local knowledge in Georgia with an international partner network, helping your cargo move across air, sea, rail and road routes with the right support at each stage.",
        ]}
      />
      <Network intro={ka ? KA.network : "We work with international logistics partners and leading carriers to connect your cargo with the route and service it needs."} />
    </SubPage>
  );
}

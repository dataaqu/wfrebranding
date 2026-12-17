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
  text: "WEFORWARD საქართველოში დაფუძნებული საერთაშორისო საექსპედიტორო კომპანიაა. ვადარებთ გადამზიდავების ტარიფებსა და სატრანზიტო ვადებს და გთავაზობთ გადაზიდვის იმ ვარიანტებს, რომლებიც საუკეთესოდ შეესაბამება თქვენს მოთხოვნებს.",
  paragraphs: [
    "ჩვენი გუნდი კოორდინაციას უწევს თითოეულ გადაზიდვას საწყისი დაგეგმვიდან მიწოდებამდე. მთელი პროცესის განმავლობაში გეყოლებათ ერთი საკონტაქტო პირი, რომელიც დაგეხმარებათ დოკუმენტაციის მოწესრიგებაში და დროულად მოგაწვდით ინფორმაციას მარშრუტისა და ტვირთის მიმდინარე სტატუსის შესახებ.",
    "ადგილობრივი ბაზრის ცოდნის, მრავალწლიანი გამოცდილებისა და საერთაშორისო პარტნიორების ფართო ქსელის მეშვეობით გთავაზობთ თქვენს საჭიროებებზე მორგებულ საჰაერო, საზღვაო, სარკინიგზო და საავტომობილო გადაზიდვებს.",
  ],
  network: "თქვენი ტვირთისთვის საჭირო მარშრუტისა და მომსახურების შერჩევის მიზნით, ჩვენ ვთანამშრომლობთ საერთაშორისო ლოგისტიკურ პარტნიორებთან და წამყვან გადამზიდავებთან.",
};

export default async function AboutPage({ params }: { params: Promise<{ lang: string }> }) {
  const ka = (await params).lang === "ka";
  return (
    <SubPage>
      <PageIntro title={ka ? KA.title : "About us"} text={ka ? KA.text : "WEFORWARD is an international freight forwarder based in Georgia. We compare carrier rates and transit times to recommend the shipping options that best meet your needs."} />
      <Founders />
      <Facts
        paragraphs={ka ? KA.paragraphs : [
          "Our team coordinates every shipment from initial planning to final delivery. Throughout the process, you’ll have a single point of contact who will assist you with documentation and provide timely updates on your shipment’s route and status.",
          "With local market expertise, years of experience, and an extensive network of international partners, we offer air, sea, rail, and road freight services tailored to your needs.",
        ]}
      />
      <Network intro={ka ? KA.network : "We work with international logistics partners and leading carriers to connect your cargo with the route and service it needs."} />
    </SubPage>
  );
}

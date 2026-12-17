import type { Metadata } from "next";
import { alternates } from "@/lib/i18n";
import SubPage from "@/components/sections/SubPage";
import PageIntro from "@/components/sections/PageIntro";
import ServicesList from "@/components/sections/ServicesList";
import InsuranceNotice from "@/components/sections/InsuranceNotice";
import Routes from "@/components/sections/Routes";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return {
    title: lang === "ka" ? "სერვისები - WEFORWARD" : "Services - WEFORWARD",
    alternates: alternates("/services", lang),
    description: lang === "ka" ? "საავტომობილო, საზღვაო, საჰაერო და სარკინიგზო გადაზიდვები, სასაწყობე და საბაჟო მომსახურება, საქართველოში და საქართველოდან." : "Road, sea, air and rail freight, warehousing and customs brokerage, to and from Georgia.",
  };
}

export default async function ServicesPage({ params }: { params: Promise<{ lang: string }> }) {
  const ka = (await params).lang === "ka";
  return (
    <SubPage>
      {ka ? (
        <PageIntro
          title="სერვისები"
          lead="სატვირთო მომსახურება თქვენი ტვირთის საჭიროებებზე მორგებით"
          text="ტვირთის საავტომობილო, საზღვაო, საჰაერო თუ სარკინიგზო გზით გადაადგილებისას - ჩვენი გუნდი საწყისი წერტილიდან დანიშნულების ადგილამდე უწევს კოორდინაციას პრაქტიკულ დეტალებს. საჭიროების შემთხვევაში, გადაზიდვას დავუმატებთ სასაწყობე და საბაჟო მომსახურებას."
        />
      ) : (
        <PageIntro
          title="Services"
          lead="Freight services built around your shipment"
          text="Whether your cargo travels by road, sea, air or rail, our team coordinates the practical details from origin to destination. Add warehousing or customs brokerage when your shipment needs additional support."
        />
      )}
      <ServicesList />
      <InsuranceNotice className="pb-20 md:pb-28" />
      <Routes />
    </SubPage>
  );
}

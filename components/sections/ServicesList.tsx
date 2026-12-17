"use client";

import { useRef } from "react";
import { Link, useLang } from "@/lib/i18n-client";
import { motion, useReducedMotion } from "motion/react";
import { chamfer } from "@/components/brand/design-system";
import { SERVICES, useServices } from "./Services";

/* /services: one service per full-width row (the home page keeps the accordion).
   Row = hairline-framed white tile with the brand's cut corner: service photo on the left from lg up (on top below that), which plays its
   clip on hover (pointer devices only, never with reduced motion); then name, description, the practical details and a quote link. */

const NAVY = "#04042b";
const EASE_OUT = [0.16, 1, 0.3, 1] as const;
// the /services page copy per service (the home accordion shows only the first sentence, SERVICES.text)
const COPY_KA: Record<string, string> = {
  road: "გადაზიდეთ სრული ან ნაკრები ტვირთები რეგიონულ და საერთაშორისო საავტომობილო მარშრუტებზე. ჩვენ ვმართავთ მარშრუტის შედგენის, ტრანსპორტირების დაგეგმვის და მიწოდების დეტალებს და გთავაზობთ როგორც სრული (FTL) ისე ნაკრები ტვირთის (LTL) გადაზიდვის შესაძლებლობებს.",
  sea: "გადაზიდეთ სრული კონტეინერები ან მცირე, ნაკრები ტვირთები განსაზღვრული საზღვაო მარშრუტებით. ჩვენი გუნდი დაგეხმარებათ გადამზიდავის შერჩევის, პორტში ტვირთის დამუშავებისა და საქართველომდე ან საქართველოდან შემდგომი ტრანსპორტირების კოორდინაციაში.",
  air: "დროში შეზღუდული, მაღალი ღირებულების ან სასწრაფო ტვირთისთვის საჰაერო გადაზიდვა ტრანზიტის დროის შემცირების შესაძლებლობას იძლევა. ჩვენ ვადგენთ გადაზიდვის დეტალებს და უზრუნველვყოფთ ტვირთის დანიშნულების ადგილამდე საჰაერო გზით გაგზავნას ხელმისაწვდომი სერვისების მეშვეობით.",
  rail: "შერჩეულ სავაჭრო მარშრუტებზე სარკინიგზო გადაზიდვა ტრანზიტის დროსა და ხარჯებს შორის ოპტიმალურ ბალანსს გვთავაზობს. ჩვენ ვგეგმავთ საკონტეინერო ტვირთების გადაადგილებას და ვადგენთ საჭირო ტრანსფერებისა და სხვა სატრანსპორტო კავშირების საჭიროებას.",
  warehouse: "ჩვენ უზრუნველვყოფთ ტვირთის მოწესრიგებულად შენახვას ტრანსპორტირების ეტაპებს შორის. თქვენი გადაზიდვის საჭიროებების შესაბამისად, დაგეხმარებით ტვირთის მიღების, დროებით დასაწყობებისა და შემდგომი განაწილების კოორდინაციაში.",
  customs: "მოემზადეთ საბაჟო პროცედურებისთვის - ჩვენ დაგეხმარებით დეკლარაციებისა და საჭირო სატრანსპორტო დოკუმენტების მომზადებაში, რათა ყველა საბუთი, რომელიც საქართველოში შემოსულ ან საქართველოდან გასულ ტვირთს ეხება, იყოს შესაბამისობაში მოთხოვნებთან.",
};
const COPY: Record<string, string> = {
  road: "Move full or partial loads across regional and international road networks. We coordinate the route, transport planning and delivery details, with options for full truckload (FTL) and groupage (LTL) shipments.",
  sea: "Ship full containers or smaller consolidated loads through established ocean routes. Our team helps coordinate carrier options, port handling and onward transport to or from Georgia.",
  air: "For time-sensitive, high-value or urgent cargo, air freight can help reduce time in transit. We coordinate the shipment details and connect your cargo with available air services to its destination.",
  rail: "Rail can offer a practical balance of transit time and cost on selected trade routes. We help plan containerized cargo movements and coordinate the connections needed along the route.",
  warehouse: "Keep goods organized between transport stages with storage and handling support. We can help coordinate receiving, temporary storage and onward distribution based on your shipment requirements.",
  customs: "Prepare for customs clearance with support on declarations and required shipping documents. Our customs brokerage team helps coordinate the process and address documentation requirements for cargo entering or leaving Georgia.",
};

// Practical details per service, as published on weforward.ge. `places` lists read as a compact two-column list of names.
type Group = { title?: string; note?: string; places?: boolean; items: string[] };
// Belarus is on weforward.ge's FTL list but left out here: our own FAQ says we do not ship from there. TODO: client to confirm.
const DETAILS: Record<string, Group[]> = {
  road: [
    { title: "Full truck transportation (FTL)", places: true, items: ["Europe", "Turkey", "China", "Azerbaijan", "Armenia", "Ukraine", "Central Asian countries"] },
    { title: "Groupage cargo transportation (LTL)", note: "Shared warehouses located in", places: true, items: ["Europe", "China", "Turkey", "Ukraine"] },
  ],
  sea: [
    { title: "Full container transportation (FCL)", items: ["From any country worldwide", "We operate under EXW, FCA, FOB and DAP terms"] },
    { title: "Groupage container transportation (LCL)", items: ["From China, India and South Korea", "Major consolidation ports: Qingdao, Ningbo, Shenzhen, Shanghai, Guangzhou, Mumbai, Busan", "We operate under EXW, FCA, FOB and DAP terms"] },
  ],
  air: [{ items: ["From any point in the world to any destination", "Dry general cargo", "Temperature-controlled cargo", "Dangerous cargo"] }],
  rail: [
    { title: "Full container transportation (FCL)", items: ["Countries: China, Kazakhstan, Azerbaijan", "40-foot containers", "Non-hazardous cargo only", "Terms: EXW, FCA"] },
    { title: "Groupage container transportation (LCL)", items: ["From China", "40-foot containers", "Non-hazardous cargo only", "Terms: EXW, FCA"] },
  ],
  warehouse: [{ items: ["Global partner network for temporary storage", "24/7 security and monitoring", "Modern, fully equipped warehouses"] }],
  customs: [{ items: ["Import, export and transit declarations", "Document verification (Invoice, Packing List, CMR, BL, AWB, RWB)", "HS code classification and consultancy", "Temporary import/export handling", "Representation at customs and coordination with terminals", "Preparation of certificates (EUR1, EX1, T1)"] }],
};
const DETAILS_KA: Record<string, Group[]> = {
  road: [
    { title: "სრული ტრაილერებით ტრანსპორტირება (FTL)", places: true, items: ["ევროპა", "თურქეთი", "ჩინეთი", "აზერბაიჯანი", "სომხეთი", "უკრაინა", "შუა აზიის ქვეყნები"] },
    { title: "ნაკრები ტვირთების ტრანსპორტირება (LTL)", note: "გაზიარებული საწყობები მდებარეობს", places: true, items: ["ევროპა", "ჩინეთი", "თურქეთი", "უკრაინა"] },
  ],
  sea: [
    { title: "სრული კონტეინერებით ტრანსპორტირება (FCL)", items: ["მსოფლიოს ნებისმიერი ქვეყნიდან", "ვმუშაობთ EXW, FCA, FOB და DAP პირობებით"] },
    { title: "ნაკრები კონტეინერებით ტრანსპორტირება (LCL)", items: ["ჩინეთიდან, ინდოეთიდან, სამხრეთ კორეიდან", "ძირითადი კონსოლიდაციის პორტები: Qingdao, Ningbo, Shenzhen, Shanghai, Guangzhou, Mumbai, Busan", "ვმუშაობთ EXW, FCA, FOB და DAP პირობებით"] },
  ],
  air: [{ items: ["მსოფლიოს ნებისმიერი წერტილიდან ნებისმიერ დანიშნულების ადგილზე", "მშრალი ზოგადი ტვირთები", "ტემპერატურით კონტროლირებადი ტვირთები", "სახიფათო ტვირთები"] }],
  rail: [
    { title: "სრული კონტეინერებით ტრანსპორტირება (FCL)", items: ["ქვეყნები: ჩინეთი, ყაზახეთი, აზერბაიჯანი", "40-ფუტიანი კონტეინერები", "მხოლოდ არასახიფათო ტვირთები", "პირობები: EXW, FCA"] },
    { title: "ნაკრები კონტეინერებით ტრანსპორტირება (LCL)", items: ["ჩინეთიდან", "40-ფუტიანი კონტეინერები", "მხოლოდ არასახიფათო ტვირთები", "პირობები: EXW, FCA"] },
  ],
  warehouse: [{ items: ["ტვირთის დროებითი დასაწყობება მსოფლიოს ნებისმიერ ქვეყანაში, გლობალური პარტნიორთა ქსელის მეშვეობით", "24/7 მონიტორინგი", "უსაფრთხო და გამართული საწყობები"] }],
  customs: [{ items: ["იმპორტის, ექსპორტისა და ტრანზიტის დეკლარაციები", "დოკუმენტების გადამოწმება (Invoice, Packing List, CMR, BL, AWB, RWB)", "HS კოდების კლასიფიკაცია და კონსულტაცია", "დროებითი იმპორტის/ექსპორტის მართვა", "წარმომადგენლობა საბაჟოში და ტერმინალებთან კოორდინაცია", "სერტიფიკატების მომზადება (EUR1, EX1, T1)"] }],
};

/** Service details: two groups sit side by side under their titles; a single untitled group spreads over two columns. */
function Details({ groups }: { groups: Group[] }) {
  const single = groups.length === 1;
  return (
    <div className={`mt-6 grid gap-x-10 gap-y-8 border-t border-[#e9e7f4] pt-6 ${single ? "" : "md:grid-cols-2"}`}>
      {groups.map((g, i) => (
        <div key={g.title ?? i}>
          {g.title && <h3 className="text-base font-semibold leading-snug" style={{ color: NAVY }}>{g.title}</h3>}
          {g.note && <p className="mt-2 text-[13px] text-[#6f6e88]">{g.note}</p>}
          <ul className={`grid gap-x-8 gap-y-2.5 ${g.title ? "mt-4" : ""} ${g.places ? "grid-cols-2" : single ? "md:grid-cols-2" : ""}`}>
            {g.items.map((item) => (
              <li key={item} className="flex gap-3 text-[14px] leading-6 text-[#4b4b66]">
                <span aria-hidden="true" className="mt-[9px] h-1.5 w-1.5 shrink-0 bg-brand-500" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

function Row({ s }: { s: (typeof SERVICES)[number] }) {
  const reduce = useReducedMotion();
  const video = useRef<HTMLVideoElement>(null);
  const play = () => {
    const v = video.current;
    if (!v || reduce || !matchMedia("(hover: hover)").matches) return;
    v.preload = "auto";
    void v.play().catch(() => {});
  };
  const stop = () => { const v = video.current; if (v) { v.pause(); v.currentTime = 0; } };
  const ka = useLang() === "ka";

  return (
    <motion.li
      initial={reduce ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.6, ease: EASE_OUT }}
      onPointerEnter={play}
      onPointerLeave={stop}
      className="group h-full bg-[#e9e7f4] p-px transition-colors duration-300 [@media(hover:hover)]:hover:bg-brand-500"
      style={chamfer(28, "tr")}
    >
      <article className="flex h-full flex-col bg-white lg:flex-row" style={chamfer(27, "tr")}>
        {/* media: photo at rest, the service clip fades in over it on hover */}
        <div className="relative aspect-[16/10] shrink-0 overflow-hidden bg-[#0b0b1f] lg:aspect-auto lg:min-h-[360px] lg:w-[32%]">{/* from lg up it stretches with the text */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/assets/services/${s.media}.jpg`} alt="" width={720} height={720} loading="lazy" decoding="async"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] [@media(hover:hover)]:group-hover:scale-[1.04]" />
          <video ref={video} muted loop playsInline preload="none" aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-500 [@media(hover:hover)]:group-hover:opacity-100">
            <source src={`/assets/services/${s.media}.webm`} type="video/webm" />
            <source src={`/assets/services/${s.media}.mp4`} type="video/mp4" />
          </video>
          <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#04042b]/45 to-transparent" />
        </div>

        <div className="flex min-w-0 flex-1 flex-col p-6 md:p-8 lg:p-10">
          <h2 className="wf-head text-2xl md:text-3xl" style={{ color: NAVY }}>{s.title}</h2>
          <p className="mt-3 max-w-3xl text-[15px] leading-7 text-[#4b4b66]">{(ka ? COPY_KA : COPY)[s.media] ?? s.text}</p>
          <Details groups={(ka ? DETAILS_KA : DETAILS)[s.media] ?? []} />
          <Link href="/quote"
            className="wf-sub mt-auto inline-flex items-center gap-2 pt-8 text-[12px] font-bold text-brand-500 transition-colors hover:text-[#04042b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">
            {ka ? "შეთავაზების მოთხოვნა" : "Request a Quote"}
            <svg viewBox="0 0 24 24" className="h-4 w-4 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </Link>
        </div>
      </article>
    </motion.li>
  );
}

export default function ServicesList() {
  const services = useServices();
  return (
    <section aria-label={useLang() === "ka" ? "სერვისები" : "Services"} className="bg-white pb-8 md:pb-10">
      <ul className="mx-auto grid max-w-[1600px] gap-5 px-6 md:px-10 lg:gap-6 lg:px-16">
        {services.map((s) => <Row key={s.media} s={s} />)}
      </ul>
    </section>
  );
}

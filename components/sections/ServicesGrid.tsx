"use client";

import { useRef } from "react";
import { Link, useLang } from "@/lib/i18n-client";
import { motion, useReducedMotion } from "motion/react";
import { chamfer } from "@/components/brand/design-system";
import { SERVICES, useServices } from "./Services";

/* /services: every service as a card in a grid (the home page keeps the accordion).
   Card = hairline-framed white tile with the brand's cut corner; a square service photo (left from sm up, on top on phones) plays its
   clip on hover (pointer devices only, never with reduced motion), then name, description and a quote link. */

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

function Card({ s, index }: { s: (typeof SERVICES)[number]; index: number }) {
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
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.6, ease: EASE_OUT, delay: reduce ? 0 : (index % 3) * 0.08 }}
      onPointerEnter={play}
      onPointerLeave={stop}
      className="group h-full bg-[#e9e7f4] p-px transition-colors duration-300 [@media(hover:hover)]:hover:bg-brand-500"
      style={chamfer(28, "tr")}
    >
      <article className="flex h-full flex-col bg-white sm:flex-row" style={chamfer(27, "tr")}>
        {/* media: photo at rest, the service clip fades in over it on hover */}
        <div className="relative aspect-square shrink-0 overflow-hidden bg-[#0b0b1f] sm:w-[40%]">{/* square at least; stretches with taller text */}{/* square like the photos and clips, so nothing (e.g. the plane's wings) is cropped */}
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

        <div className="flex flex-1 flex-col p-6 md:p-8">
          <h2 className="wf-head text-2xl md:text-[1.7rem]" style={{ color: NAVY }}>{s.title}</h2>
          <p className="mt-3 text-[15px] leading-7 text-[#4b4b66]">{(ka ? COPY_KA : COPY)[s.media] ?? s.text}</p>
          <Link href="/contact#quote"
            className="wf-sub mt-auto inline-flex items-center gap-2 pt-6 text-[12px] font-bold text-brand-500 transition-colors hover:text-[#04042b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">
            {ka ? "შეთავაზების მოთხოვნა" : "Request a Quote"}
            <svg viewBox="0 0 24 24" className="h-4 w-4 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </Link>
        </div>
      </article>
    </motion.li>
  );
}

export default function ServicesGrid() {
  const services = useServices();
  return (
    <section aria-label={useLang() === "ka" ? "სერვისები" : "Services"} className="bg-white pb-20 md:pb-28">
      <ul className="mx-auto grid max-w-[1600px] gap-5 px-6 md:px-10 xl:grid-cols-2 lg:gap-6 lg:px-16">
        {services.map((s, i) => <Card key={s.media} s={s} index={i} />)}
      </ul>
    </section>
  );
}

"use client";

import { Reveal, chamfer } from "@/components/brand/design-system";
import { useLang, useT } from "@/lib/i18n-client";

/* About: text on one side, a photo on the other (stacked on phones, text first).
   Home uses the default text below; /about passes its own paragraphs. Photo is a placeholder until the real team photo arrives. */

const NAVY = "#04042b";
const T = {
  en: { title: "The team behind your cargo", alt: "The WEFORWARD team standing together in an office corridor", paragraphs: [
  "Every shipment has its own route, requirements and deadlines. Our sales and logistics managers, customs brokers and operations specialists coordinate the details from planning through delivery, so you have one team to contact and a clearer view of what happens next.",
  "We work across air, sea, rail and road, connecting international routes with local expertise in Georgia. From a single shipment to regular supply chain needs, we help keep your cargo moving and your business informed at every step.",
  ] },
  ka: { title: "შენი ტვირთის მხარდამჭერი გუნდი", alt: "WEFORWARD-ის გუნდი ოფისის დერეფანში", paragraphs: [
    "ყველა გადაზიდვას აქვს თავისი მარშრუტი, მოთხოვნები და ვადები. ჩვენი გაყიდვებისა და ლოგისტიკის მენეჯერები კოორდინაციას უწევენ თითოეულ გადაზიდვას საწყისი დაგეგმვიდან მიწოდებამდე. მთელი პროცესის განმავლობაში შენ გეყოლება ერთი საკონტაქტო პირი, რომელიც შეგიქმნის მკაფიო წარმოდგენას შემდგომი ნაბიჯების შესახებ.",
    "საერთაშორისო გადაზიდვების დაგეგმვის მრავალწლიანი გამოცდილების შედეგად, ჩვენ ვმუშაობთ საჰაერო, საზღვაო, სარკინიგზო და სახმელეთო გადაზიდვებზე. ერთჯერადი გადაზიდვიდან - რეგულარულ მიწოდებამდე, ჩვენ ვზრუნავთ, რომ შენი ტვირთი შეუფერხებლად გადაადგილდებოდეს, შენ კი პროცესის ყველა ეტაპზე იყო ინფორმირებული.",
  ] },
};

export default function Facts({ paragraphs }: { paragraphs?: string[] }) {
  const t = useT(T);
  const lang = useLang();
  return (
    <section id="about" aria-labelledby="about-title" className="relative z-10 bg-white py-16 md:py-24">
      <div className="mx-auto grid max-w-[1600px] items-center gap-12 px-6 md:grid-cols-2 md:gap-14 md:px-10 lg:px-16">
        <Reveal id="about-copy">
          <h2 id="about-title" className={`wf-head text-4xl ${lang === "ka" ? "md:text-[2.1rem] lg:text-[2.75rem] xl:text-5xl" : "md:text-5xl"}`} style={{ color: NAVY }}>{t.title}</h2>
          {(paragraphs ?? t.paragraphs).map((t) => (
            <p key={t.slice(0, 20)} className="mt-6 max-w-xl text-base leading-7 text-[#4b4b66]">{t}</p>
          ))}
        </Reveal>
        <Reveal id="about-photo" delay={0.1}>
          {/* team photo, WebP in two sizes; shown at its own 16:9 so nobody at the edges is cropped */}
          <img
            src="/assets/about-team-1600.webp"
            srcSet="/assets/about-team-800.webp 800w, /assets/about-team-1600.webp 1600w"
            sizes="(min-width: 768px) 50vw, 100vw"
            alt={t.alt}
            width={1600}
            height={897}
            loading="lazy"
            decoding="async"
            className="aspect-[1600/897] w-full object-cover"
            style={chamfer(40, "tr")}
          />
        </Reveal>
      </div>
    </section>
  );
}

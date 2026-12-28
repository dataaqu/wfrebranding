"use client";

import { Reveal, chamfer } from "@/components/brand/design-system";
import { useLang, useT } from "@/lib/i18n-client";

/* About: a heading and two paragraphs over the full width, one column each. The second paragraph is the same on Home and
   /about; /about passes its own first one. The team photo is hidden for now: photo={true} brings it back beside the text. */

const NAVY = "#04042b";
const T = {
  en: { title: "The team behind your cargo", alt: "The WEFORWARD team", paragraphs: [
  "Every shipment has its own route, requirements and deadlines. Our sales and logistics managers, customs brokers and operations specialists coordinate the details from planning through delivery, so you have one team to contact and a clearer view of what happens next.",
  "We exist to empower the people behind small and medium-sized businesses and corporations across different industries. By managing the complexities of logistics, we give our partners peace of mind and the freedom to focus on other important areas of their business. Simply put, we take care of logistics.",
  ] },
  ka: { title: "შენი ტვირთის მხარდამჭერი გუნდი", alt: "WEFORWARD-ის გუნდი", paragraphs: [
    "ყველა გადაზიდვას აქვს თავისი მარშრუტი, მოთხოვნები და ვადები. ჩვენი გაყიდვებისა და ლოგისტიკის მენეჯერები კოორდინაციას უწევენ თითოეულ გადაზიდვას საწყისი დაგეგმვიდან მიწოდებამდე. მთელი პროცესის განმავლობაში შენ გეყოლება ერთი საკონტაქტო პირი, რომელიც შეგიქმნის მკაფიო წარმოდგენას შემდგომი ნაბიჯების შესახებ.",
    "ჩვენი მიზანია, გავაძლიეროთ ადამიანები, რომლებიც სხვადასხვა ინდუსტრიაში მცირე და საშუალო ბიზნესებსა და კორპორაციებს ავითარებენ. ლოგისტიკის სირთულეებს ჩვენს თავზე ვიღებთ, პარტნიორებს კი სიმშვიდესა და თავისუფლებას ვაძლევთ, რომ ბიზნესის სხვა მნიშვნელოვან საკითხებზე იყვნენ კონცენტრირებულები.",
  ] },
};

export default function Facts({ first, photo = false }: { first?: string; photo?: boolean }) {
  const t = useT(T);
  const lang = useLang();
  return (
    <section id="about" aria-labelledby="about-title" className="relative z-10 bg-white py-16 md:py-24">
      <div className={`mx-auto max-w-[1600px] px-6 md:px-10 lg:px-16 ${photo ? "grid items-center gap-12 md:grid-cols-2 md:gap-14" : ""}`}>
        <Reveal id="about-copy">
          <h2 id="about-title" className={`wf-head text-4xl ${lang === "ka" ? "md:text-[2.1rem] lg:text-[2.75rem] xl:text-5xl" : "md:text-5xl"}`} style={{ color: NAVY }}>{t.title}</h2>
          <div className={photo ? "" : "mt-2 md:mt-4 md:grid md:grid-cols-2 md:gap-14"}>
            {[first ?? t.paragraphs[0], t.paragraphs[1]].map((t) => (
              <p key={t.slice(0, 20)} className={`mt-6 text-base text-[#4b4b66] ${photo ? "max-w-xl leading-7" : "leading-7 lg:text-lg lg:leading-8"}`}>{t}</p>
            ))}
          </div>
        </Reveal>
        {photo && (
          <Reveal id="about-photo" delay={0.1}>
            {/* team photo, WebP in two sizes; shown at its own shape so nobody at the edges is cropped */}
            <img
              src="/assets/team-1335.webp"
              srcSet="/assets/team-800.webp 800w, /assets/team-1335.webp 1335w"
              sizes="(min-width: 768px) 50vw, 100vw"
              alt={t.alt}
              width={1335}
              height={862}
              loading="lazy"
              decoding="async"
              className="aspect-[1335/862] w-full object-cover"
              style={chamfer(40, "tr")}
            />
          </Reveal>
        )}
      </div>
    </section>
  );
}

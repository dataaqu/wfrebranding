"use client";

import { motion, useReducedMotion } from "motion/react";
import { IconBrandLinkedinFilled } from "@tabler/icons-react";
import { Reveal, chamfer } from "@/components/brand/design-system";
import { useLang } from "@/lib/i18n-client";

/* /about, first section: the founders. Navy panel, copy on the left, two portraits side by side at the same height on the right.
   Scroll-in: a brand-lime panel rises over each empty frame, then lifts off upward and uncovers the photo,
   which settles from a zoom; role, name and bio follow one after another. The second portrait trails the first.
   Hover (pointer devices): the photo eases in and a white button with the LinkedIn logo rises from the bottom-left corner;
   on touch screens the button is always shown, and keyboard focus shows it too. Reduced motion: no reveal.
   Bios, photos and LinkedIn URLs are PLACEHOLDERS until the real ones arrive. */

const EASE_OUT = [0.16, 1, 0.3, 1] as const;
const EASE_IN_OUT = [0.65, 0, 0.35, 1] as const;
const FOUNDERS = [
  // TODO: real LinkedIn profile URLs; the second portrait reuses the first placeholder photo until the real one arrives
  { name: "Kakhaber Kochiashvili", role: "Co-founder", src: "/assets/founder-1.webp", linkedin: "https://www.linkedin.com/", bio: "A few lines about their background in freight forwarding and the part of the business they lead today." },
  { name: "Temo Maisuradze", role: "Co-founder", src: "/assets/founder-1.webp", linkedin: "https://www.linkedin.com/", bio: "A few lines about their background in freight forwarding and the part of the business they lead today." },
];

// Georgian name, role and (placeholder) bio, in the same order as FOUNDERS
const FOUNDERS_KA = [
  { name: "კახაბერ კოჩიაშვილი", role: "თანადამფუძნებელი / დირექტორი", bio: "რამდენიმე წინადადება მის გამოცდილებაზე ტვირთების გადაზიდვაში და კომპანიაში დღევანდელ როლზე." },
  { name: "თემო მაისურაძე", role: "თანადამფუძნებელი / დირექტორი", bio: "რამდენიმე წინადადება მის გამოცდილებაზე ტვირთების გადაზიდვაში და კომპანიაში დღევანდელ როლზე." },
];
const T = {
  en: { title: "The people who started WEFORWARD", text: "WEFORWARD began with a shared vision to build a company where trust, personal responsibility and long-term partnerships are at the heart of every business relationship. Our main goal is to help companies to focus on their businesses. We’ll handle the rest.", onLinkedIn: "on LinkedIn" },
  ka: { title: "WEFORWARD-ის დამფუძნებლები", text: "WEFORWARD-ის ისტორია საერთო ხედვით დაიწყო - გვინდოდა შეგვექმნა კომპანია, სადაც ყოველი საქმიანი ურთიერთობა ნდობას, პირად პასუხისმგებლობასა და გრძელვადიან პარტნიორობას ეფუძნება. ჩვენი მთავარი მიზანია, რომ დავეხმაროთ კომპანიებს, ფოკუსირდნენ თავიანთ საქმიანობაზე. დანარჩენს ჩვენ მივხედავთ.", onLinkedIn: "- LinkedIn" },
};
const COVER_S = 1.25; // lime panel: rise + lift-off
const UNCOVER_AT = 0.5; // share of COVER_S when the panel fully covers the frame and the photo is swapped in

function Portrait({ f, index, onLinkedIn }: { f: (typeof FOUNDERS)[number]; index: number; onLinkedIn: string }) {
  const reduce = useReducedMotion();
  const delay = reduce ? 0 : index * 0.22;
  const swap = delay + COVER_S * UNCOVER_AT;
  const line = (i: number) => ({
    hidden: { opacity: 0, y: 14 },
    shown: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE_OUT, delay: swap + 0.25 + i * 0.09 } },
  });
  // the whole figure watches the viewport and hands the reveal down to its parts through variants
  return (
    <motion.figure className="group"
      initial={reduce ? false : "hidden"} whileInView="shown" viewport={{ once: true, amount: 0.3 }}>
      <div className="relative aspect-[4/5] bg-[#0e0e47]" style={chamfer(40, "tr")}>
        {/* photo: appears under the lime panel, then settles from a zoom while the panel lifts away */}
        <motion.div className="absolute inset-0 overflow-hidden"
          variants={{ hidden: { opacity: 0 }, shown: { opacity: 1, transition: { duration: 0, delay: swap } } }}>
          <div className="h-full w-full transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] [@media(hover:hover)]:group-hover:scale-[1.05]">
            <motion.img
              src={f.src} alt={`${f.name}, ${f.role}`} width={800} height={1000} loading="lazy" decoding="async"
              className="h-full w-full object-cover"
              variants={{ hidden: { scale: 1.3 }, shown: { scale: 1, transition: { duration: 1.6, ease: EASE_OUT, delay: swap } } }}
            />
          </div>
          <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#04042b]/70 to-transparent opacity-60 transition-opacity duration-500 [@media(hover:hover)]:group-hover:opacity-100" />
        </motion.div>
        {/* lime panel: rises bottom-up over the empty frame, then lifts off the top */}
        <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-volt-500"
          variants={{
            hidden: { clipPath: "inset(100% 0% 0% 0%)" },
            shown: {
              clipPath: ["inset(100% 0% 0% 0%)", "inset(0% 0% 0% 0%)", "inset(0% 0% 100% 0%)"],
              transition: { duration: COVER_S, times: [0, UNCOVER_AT, 1], ease: EASE_IN_OUT, delay },
            },
          }} />
        {/* LinkedIn: rises in on hover/focus (pointer devices); always visible on touch screens */}
        <a href={f.linkedin} target="_blank" rel="noopener noreferrer" aria-label={`${f.name} ${onLinkedIn}`}
          className="absolute bottom-4 left-4 grid h-12 w-12 place-items-center bg-white text-[#0A66C2] transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] [@media(hover:hover)]:focus-visible:translate-y-0 [@media(hover:hover)]:focus-visible:opacity-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-volt-500 [@media(hover:hover)]:translate-y-3 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:translate-y-0 [@media(hover:hover)]:group-hover:opacity-100"
          style={chamfer(10, "tr")}>
          <IconBrandLinkedinFilled className="h-8 w-8" />{/* official LinkedIn mark in LinkedIn blue */}
        </a>
      </div>
      <figcaption className="mt-5">
        <motion.p variants={line(0)} className="wf-sub flex items-center gap-2 text-[11px] font-bold text-volt-500"><span aria-hidden="true" className="h-1.5 w-1.5 bg-volt-500" />{f.role}</motion.p>
        <motion.p variants={line(1)} className="mt-2 text-xl font-medium tracking-tight text-white md:text-2xl">{f.name}</motion.p>
        <motion.p variants={line(2)} className="mt-2 max-w-sm text-[14px] leading-6 text-white/60">{f.bio}</motion.p>
      </figcaption>
    </motion.figure>
  );
}

export default function Founders() {
  const ka = useLang() === "ka";
  const t = ka ? T.ka : T.en;
  return (
    <section id="founders" aria-labelledby="founders-title" className="bg-white px-0 md:px-4">
      <div className="relative isolate text-white">
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-ink-950" style={chamfer(64, "tr")} />
        <div className="mx-auto grid max-w-[1600px] items-center gap-14 px-6 py-20 md:px-10 md:py-28 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20 lg:px-12">
          <Reveal id="founders-copy">
            <h2 id="founders-title" className={`wf-head md:text-5xl ${ka ? "text-[1.6rem] sm:text-4xl lg:text-[1.9rem] xl:text-[2.5rem]" : "text-4xl xl:text-6xl"}`}>{/* long Georgian words in ExtraWide need a smaller size */}{t.title}</h2>
            <p className="mt-6 max-w-md text-base leading-7 text-white/70">
              {t.text}
            </p>
          </Reveal>
          <div className="grid gap-10 sm:grid-cols-2 sm:gap-6 lg:gap-8">
            {FOUNDERS.map((f, i) => <Portrait key={f.src + i} f={ka ? { ...f, ...FOUNDERS_KA[i] } : f} index={i} onLinkedIn={t.onLinkedIn} />)}
          </div>
        </div>
      </div>
    </section>
  );
}

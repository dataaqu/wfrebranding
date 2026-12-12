"use client";

import { useState } from "react";
import { Reveal } from "@/components/brand/design-system";
import { useLang } from "@/lib/i18n-client";

// FAQ copy as supplied by the client. No prices, transit times or volumes: those are confirmed per shipment.
const NAVY = "#04042b", PURPLE = "#644ff2";
const FAQ = [
  {
    q: "Which transport modes do you handle?",
    a: "We coordinate road, sea, air and rail freight, along with warehousing and customs brokerage. Our team can help you choose a suitable option based on your cargo, route and timing.",
  },
  {
    q: "Can I ship less than a full truck or container?",
    a: "Yes. Groupage options may be available for smaller loads that do not need a full truck or container. Share your cargo details and route with us, and we’ll check the available options.",
  },
  {
    q: "Where can you ship from?",
    a: "We arrange shipments from anywhere in the world except Russia, Belarus, and Iran. Share the origin and destination, and our team will provide available route options.",
  },
  {
    q: "Do you handle customs clearance?",
    a: "Yes. We provide customs brokerage support and can help coordinate the documentation and clearance process for shipments entering or leaving Georgia.",
  },
  {
    q: "How do I track my shipment?",
    a: "Use the Track Your Cargo page to open the official tracking service for your carrier, container, air waybill, vessel or flight. You’ll need the relevant reference number from your shipping documents.",
  },
  {
    q: "How do I get a quote?",
    a: "Complete the quote form with your contact details, origin, destination, cargo description and expected timing. Our team will review the information and get back to you with a proposed route and quote.",
  },
];

const FAQ_KA = [
  {
    q: "ტრანსპორტირების რომელ სახეობებს მოიცავს თქვენი მომსახურება?",
    a: "ჩვენ ვაორგანიზებთ საავტომობილო, საზღვაო, საჰაერო და სარკინიგზო გადაზიდვებს, ასევე გთავაზობთ სასაწყობე და საბაჟო მომსახურებას. ჩვენი გუნდი თქვენი ტვირთის, მარშრუტისა და ვადების გათვალისწინებით, შესაბამის შეთავაზებას მოგიმზადებთ.",
  },
  {
    q: "შემიძლია თუ არა სრულ სატვირთო მანქანაზე ან კონტეინერზე ნაკლები მოცულობის ტვირთის გაგზავნა?",
    a: "დიახ, მცირე ტვირთებისთვის, რომლებსაც არ სჭირდება სრული სატვირთო მანქანა ან კონტეინერი, შეგვიძლია შემოგთავაზოთ ნაკრები ტვირთის გადაზიდვის სერვისი. მოგვაწოდეთ ინფორმაცია ტვირთისა და მარშრუტის შესახებ და ჩვენ შეგირჩევთ ხელმისაწვდომ ვარიანტებს.",
  },
  {
    q: "რომელი ქვეყნებიდან ახორციელებთ ტვირთის გადაზიდვას?",
    a: "ჩვენ ვახორციელებთ გადაზიდვებს მსოფლიოს ნებისმიერი ქვეყნიდან, გარდა რუსეთის, ბელარუსიისა და ირანისა. მოგვაწოდეთ გამგზავრებისა და დანიშნულების ადგილები და ჩვენი გუნდი შემოგთავაზებთ ხელმისაწვდომი მარშრუტების ვარიანტებს.",
  },
  {
    q: "საბაჟო გაფორმებასაც ახორციელებთ?",
    a: "დიახ, ჩვენ გთავაზობთ საბაჟო წარმომადგენლობით მომსახურებას და გეხმარებით საქართველოში შემოსული ან საქართველოდან გასული ტვირთების დოკუმენტაციისა და საბაჟო გაფორმების პროცესების კოორდინაციაში.",
  },
  {
    q: "როგორ შემიძლია ვადევნო თვალი ჩემს ტვირთს?",
    a: "გადადით გვერდზე „ტვირთის თრექინგი“, საიდანაც შეძლებთ თქვენი გადაზიდვის ოფიციალურ სათრექინგო სერვისზე გადასვლას. საძიებლად დაგჭირდებათ გადაზიდვის დოკუმენტებში მითითებული შესაბამისი ნომერი, მაგალითად, კონტეინერის, ავიაზედნადების, გემის ან რეისის ნომერი.",
  },
  {
    q: "როგორ მივიღო ფასის შეთავაზება?",
    a: "შეავსეთ ფასის შეთავაზების ფორმა საკონტაქტო მონაცემებით, გამგზავრებისა და დანიშნულების ადგილებით, ტვირთის აღწერითა და სასურველი ვადებით. ჩვენი გუნდი გაეცნობა ინფორმაციას და შემოგთავაზებთ შესაბამის მარშრუტსა და ფასს.",
  },
];

export default function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  const ka = useLang() === "ka";
  return (
    <section id="faq" aria-labelledby="faq-title" className="scroll-mt-24 bg-white px-6 pb-32 pt-10 md:px-10 lg:px-16">{/* scroll-mt: anchor jumps land below the fixed header */}
      <div className="mx-auto max-w-[1472px]">
        <Reveal id="faq-head" className="flex flex-wrap items-end gap-x-5 gap-y-2">
          <h2 id="faq-title" className="wf-head text-4xl leading-none md:text-6xl" style={{ color: NAVY }}>{ka ? "გაქვთ შეკითხვები? ჩვენ გვაქვს პასუხები." : "Questions? We’ve got answers."}</h2>
          <span className="wf-sub mb-1 text-[11px] font-bold tracking-[0.16em] text-[#8a89a6]">( FAQ )</span>
        </Reveal>

        <ul className="mt-12 border-b-2 md:mt-16" style={{ borderColor: NAVY }}>
          {(ka ? FAQ_KA : FAQ).map((item, i) => {
            const on = open === i;
            return (
              <li key={item.q} className="border-t-2" style={{ borderColor: NAVY }}>
                <h3>
                  <button type="button" aria-expanded={on} aria-controls={`faq-a-${i}`} id={`faq-q-${i}`} onClick={() => setOpen(on ? null : i)}
                    className="group flex w-full items-center justify-between gap-6 py-6 text-left outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#644ff2] md:py-7">
                    <span className={`text-[clamp(1.15rem,1.9vw,1.6rem)] font-medium leading-snug tracking-tight transition-colors duration-200 ${on ? "" : "group-hover:text-[#644ff2]"}`} style={{ color: on ? NAVY : undefined }}>{item.q}</span>
                    {/* plus that turns into × */}
                    <span aria-hidden="true" className={`grid h-9 w-9 shrink-0 place-items-center transition-colors duration-300 ${on ? "bg-[#d5f476]" : "bg-transparent group-hover:bg-[#f3f2fd]"}`}>
                      <span className={`relative grid h-3.5 w-3.5 place-items-center transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${on ? "rotate-45" : ""}`}>
                        <span className="absolute h-[2px] w-3.5" style={{ background: on ? NAVY : PURPLE }} />
                        <span className="absolute h-3.5 w-[2px]" style={{ background: on ? NAVY : PURPLE }} />
                      </span>
                    </span>
                  </button>
                </h3>
                <div id={`faq-a-${i}`} role="region" aria-labelledby={`faq-q-${i}`} inert={!on}
                  className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
                  <div className="overflow-hidden">
                    <p className="max-w-2xl pb-7 text-[15px] leading-7 text-[#4b4b66]">{item.a}</p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

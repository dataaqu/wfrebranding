"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { IconAnchor, IconBuildingFactory2, IconBuildingWarehouse, IconBulb, IconCrane, IconFileCheck, IconShip, IconShieldCheck, IconStack2 } from "@tabler/icons-react";
import { Reveal, WMark, chamfer } from "@/components/brand/design-system";
import { useLang } from "@/lib/i18n-client";
import { STAGES, TASKS, TERMS, type Term, type Who } from "@/lib/incoterms";

/* /useful-info: the eleven Incoterms® 2020 rules. Pick a term in the tabs; the navy panel shows what it means and a
   diagram of the journey where lime is the seller's part and purple the buyer's, for risk and for costs (both bars slide to
   the new handover point). Below: who does what, taken from the same data (lib/incoterms.ts). Below lg the journey
   runs top to bottom. */

const NAVY = "#04042b";
const EASE = [0.16, 1, 0.3, 1] as const;
const ICONS = { factory: IconBuildingFactory2, stamp: IconFileCheck, terminal: IconStack2, crane: IconCrane, ship: IconShip, anchor: IconAnchor, customs: IconFileCheck, home: IconBuildingWarehouse } satisfies Record<(typeof STAGES)[number]["icon"], typeof IconShip>;

const T = {
  en: { title: "Incoterms® 2020", lead: "Eleven international rules that set out who pays, who is responsible and where the risk passes from the seller to the buyer. Choose a term to see how it works.", any: "Any mode of transport", sea: "Sea and inland waterway only", tabs: "Incoterms", risk: "Risk", cost: "Costs", seller: "Seller", buyer: "Buyer", agreed: "By agreement", sellerDoes: "The seller’s part", buyerDoes: "The buyer’s part", agreedNote: "Depends on the named place and the contract of carriage", insurance: "Cargo insurance", insured: "The seller must insure the cargo.", notInsured: "Not required by this term: the parties decide.", tip: "Good to know", customsNote: "Purple stretch in the costs: import clearance, duties and taxes are paid by the buyer, even though the seller carries the goods further.",
    note: "The diagram is schematic: the exact handover point is the place named in your contract. This is a short summary for orientation; the official Incoterms® 2020 rules of the International Chamber of Commerce (ICC) and your sales contract prevail." },
  ka: { title: "Incoterms® 2020", lead: "თერთმეტი საერთაშორისო წესი, რომელიც განსაზღვრავს, ვინ იხდის, ვინ აგებს პასუხს და სად გადადის რისკი გამყიდველიდან მყიდველზე. აირჩიეთ პირობა და ნახეთ, როგორ მუშაობს.", any: "ნებისმიერი ტრანსპორტი", sea: "მხოლოდ საზღვაო და შიდა წყლის ტრანსპორტი", tabs: "Incoterms", risk: "რისკი", cost: "ხარჯები", seller: "გამყიდველი", buyer: "მყიდველი", agreed: "შეთანხმებით", sellerDoes: "გამყიდველის ვალდებულება", buyerDoes: "მყიდველის ვალდებულება", agreedNote: "დამოკიდებულია შეთანხმებულ ადგილსა და გადაზიდვის ხელშეკრულებაზე", insurance: "ტვირთის დაზღვევა", insured: "გამყიდველი ვალდებულია, ტვირთი დააზღვიოს.", notInsured: "ამ პირობით სავალდებულო არ არის, მხარეები თავად წყვეტენ.", tip: "გაითვალისწინეთ", customsNote: "იისფერი მონაკვეთი ხარჯებში: საიმპორტო გაფორმებასა და გადასახადებს მყიდველი იხდის, თუმცა ტვირთი ადგილამდე გამყიდველს მიაქვს.",
    note: "სქემა პირობითია: გადაცემის ზუსტი წერტილი თქვენს კონტრაქტში მითითებული ადგილია. ეს მოკლე, საორიენტაციო ცნობარია; უპირატესობა აქვს საერთაშორისო სავაჭრო პალატის (ICC) Incoterms® 2020-ის ოფიციალურ წესებსა და თქვენს ნასყიდობის ხელშეკრულებას." },
};

/** Share of the journey: buyer purple underneath, seller lime on top. `customs` re-opens the import-clearance stretch
 *  for the buyer (DAP, DPU: the seller delivers to the door, the buyer pays the import). */
function Bar({ value, customs, vertical }: { value: number; customs?: boolean; vertical?: boolean }) {
  const reduce = useReducedMotion();
  const t = reduce ? { duration: 0 } : { duration: 0.7, ease: EASE };
  return (
    <div aria-hidden="true" className={`relative overflow-hidden bg-brand-500 ${vertical ? "h-full w-2.5" : "h-2.5 w-full"}`}>
      <motion.div className="absolute left-0 top-0 bg-volt-500" initial={false} animate={vertical ? { height: `${value}%` } : { width: `${value}%` }} transition={t} style={vertical ? { width: "100%" } : { height: "100%" }} />
      <motion.div className="absolute bg-brand-500" initial={false} animate={{ opacity: customs ? 1 : 0 }} transition={t}
        style={vertical ? { top: "75%", height: "12.5%", width: "100%" } : { left: "75%", width: "12.5%", height: "100%" }} />
    </div>
  );
}

function Journey({ term }: { term: Term }) {
  const lang = useLang();
  const t = T[lang];
  const customs = term.who[7] === "buyer" && term.cost > 87.5;
  // icon tint: who bears the risk at that stage; import clearance is a duty, so it shows who has to do it (DAP, DPU: the buyer)
  const mine = (i: number) => (STAGES[i].icon === "customs" ? term.who[7] === "seller" : (i + 0.5) * 12.5 <= term.risk);
  const tile = (i: number) => `grid h-11 w-11 shrink-0 place-items-center transition-colors duration-500 ${mine(i) ? "bg-volt-500 text-ink-950" : "bg-brand-500 text-white"}`;
  const Key = () => (
    <p className="flex flex-wrap gap-x-6 gap-y-2 text-[13px] text-white/75">
      <span className="flex items-center gap-2"><span aria-hidden="true" className="h-2.5 w-2.5 bg-volt-500" />{t.seller}</span>
      <span className="flex items-center gap-2"><span aria-hidden="true" className="h-2.5 w-2.5 bg-brand-500" />{t.buyer}</span>
    </p>
  );
  return (
    <div className="mt-10 md:mt-12">
      <Key />
      {/* from lg up: left to right */}
      <div className="mt-6 hidden lg:block">
        <ol className="grid grid-cols-8">
          {STAGES.map((s, i) => {
            const Icon = ICONS[s.icon];
            return (
              <li key={s.icon} className="flex flex-col items-center gap-3 text-center">
                <span className={tile(i)} style={chamfer(8, "tr")}><Icon className="h-5 w-5" stroke={1.8} aria-hidden="true" /></span>
                <span className="text-[12px] leading-4 text-white/75 xl:text-[13px] xl:leading-[18px]">{s.label[lang]}</span>
              </li>
            );
          })}
        </ol>
        <div className="mt-6 space-y-4">
          {([["risk", term.risk, false], ["cost", term.cost, customs]] as const).map(([k, v, c]) => (
            <div key={k}>
              <p className="wf-sub mb-2 text-[11px] font-bold tracking-[0.12em] text-white/60">{t[k]}</p>
              <Bar value={v} customs={c} />
            </div>
          ))}
        </div>
      </div>
      {/* phones and tablets: top to bottom, the two bars on the left */}
      <div className="mt-6 lg:hidden">
        <div className="mb-3 flex gap-2 text-[11px] font-bold text-white/60"><span className="w-12 text-center">{t.risk}</span><span className="w-12 text-center">{t.cost}</span></div>
        <div className="flex gap-2">
          <div className="flex w-12 justify-center"><Bar vertical value={term.risk} /></div>
          <div className="flex w-12 justify-center"><Bar vertical value={term.cost} customs={customs} /></div>
          <ol className="min-w-0 flex-1 pl-2">
            {STAGES.map((s, i) => {
              const Icon = ICONS[s.icon];
              return (
                <li key={s.icon} className="flex h-[60px] items-center gap-3">{/* very narrow phones: no icon, the label needs the width */}
                  <span className={`${tile(i)} max-[374px]:hidden`} style={chamfer(8, "tr")}><Icon className="h-5 w-5" stroke={1.8} aria-hidden="true" /></span>
                  <span className="text-[13px] leading-[18px] text-white/80">{s.label[lang]}</span>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
      {customs && <p className="mt-5 flex items-start gap-2.5 text-[14px] leading-6 text-white/75"><span aria-hidden="true" className="mt-[7px] h-2.5 w-2.5 shrink-0 bg-brand-500" />{t.customsNote}</p>}
    </div>
  );
}

function Duties({ term, who, title, note }: { term: Term; who: Who; title: string; note?: string }) {
  const lang = useLang();
  const items = TASKS.filter((_, i) => term.who[i] === who);
  if (!items.length) return null;
  const mark = { seller: "bg-volt-500", buyer: "bg-brand-500", agreed: "bg-[#c9c5ff]" }[who];
  return (
    <div>
      <h4 className="flex items-center gap-3 text-lg font-semibold" style={{ color: NAVY }}><span aria-hidden="true" className={`h-3 w-3 shrink-0 ${mark}`} />{title}</h4>
      {note && <p className="mt-1.5 text-[13px] leading-5 text-[#6f6e88]">{note}</p>}
      <ul className="mt-4">
        {items.map((x) => <li key={x.en} className="py-1.5 text-[15px] leading-6 text-[#4b4b66]">{x[lang]}</li>)}
      </ul>
    </div>
  );
}

export default function Incoterms() {
  const lang = useLang();
  const t = T[lang];
  const reduce = useReducedMotion();
  const [code, setCode] = useState("EXW");
  const term = TERMS.find((x) => x.code === code)!;
  const tabs = useRef<Record<string, HTMLButtonElement | null>>({});

  function onKey(e: React.KeyboardEvent) {
    const i = TERMS.findIndex((x) => x.code === code), n = TERMS.length;
    const to = { ArrowRight: (i + 1) % n, ArrowLeft: (i - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    setCode(TERMS[to].code);
    tabs.current[TERMS[to].code]?.focus();
  }

  return (
    <section id="incoterms" aria-labelledby="incoterms-title" className="scroll-mt-8 bg-white pb-8 md:pb-12">
      <div className="mx-auto max-w-[1600px] px-6 md:px-10 lg:px-16">
        <Reveal id="incoterms-head">
          <h2 id="incoterms-title" className="wf-head text-3xl md:text-5xl" style={{ color: NAVY }}>{t.title}</h2>
          <p className="mt-4 max-w-2xl text-base leading-7 text-[#4b4b66]">{t.lead}</p>
        </Reveal>

        <div role="tablist" aria-label={t.tabs} onKeyDown={onKey} className="mt-8 flex flex-wrap gap-x-10 gap-y-6 md:mt-10">
          {[false, true].map((sea) => (
            <div key={String(sea)} role="presentation">
              <p className="text-[13px] text-[#6f6e88]">{sea ? t.sea : t.any}</p>
              <div role="presentation" className="mt-3 flex flex-wrap gap-2">
                {TERMS.filter((x) => x.sea === sea).map((x) => {
                  const on = x.code === code;
                  return (
                    <button key={x.code} ref={(el) => { tabs.current[x.code] = el; }} type="button" role="tab" id={`term-${x.code}`} aria-selected={on} aria-controls="term-panel" tabIndex={on ? 0 : -1} title={x.name}
                      onClick={() => setCode(x.code)}
                      className={`wf-sub h-12 min-w-[68px] px-4 text-sm font-bold outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-volt-500 ${on ? "bg-brand-500 text-white" : "bg-[#f3f2fd] text-[#04042b] hover:bg-[#e4e1ff]"}`}
                      style={chamfer(10, "tr")}>
                      {x.code}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div role="tabpanel" id="term-panel" aria-labelledby={`term-${code}`} className="mt-6 md:mt-8">
          <div className="relative isolate overflow-hidden bg-ink-950 px-5 py-8 text-white md:px-10 md:py-12" style={chamfer(40, "tr")}>
            <WMark color="#ffffff" className="pointer-events-none absolute -right-4 top-8 -z-10 hidden h-56 w-auto opacity-[0.04] md:block" />
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={code} initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0 }} transition={{ duration: 0.25, ease: EASE }}
                className="grid gap-x-12 gap-y-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
                <div>
                  <p className="wf-head text-6xl leading-none text-volt-500 md:text-7xl">{term.code}</p>
                  <h3 className="mt-4 text-xl font-medium leading-snug md:text-2xl">{term.name}</h3>
                  <p className="mt-1 text-[14px] text-white/60">({term.place[lang]})</p>
                </div>
                <div className="lg:min-h-[148px]">
                  <p className="max-w-2xl text-base leading-7 text-white/85 md:text-lg md:leading-8">{term.summary[lang]}</p>
                  <p className="mt-4 text-[13px] text-white/60">{term.sea ? t.sea : t.any}</p>
                </div>
              </motion.div>
            </AnimatePresence>
            <Journey term={term} />
          </div>

          <div className="mt-5 bg-[#f8f7ff] px-6 py-8 md:px-10 md:py-10">
            <div className="grid gap-x-12 gap-y-10 md:grid-cols-2">
              <Duties term={term} who="seller" title={t.sellerDoes} />
              <div className="space-y-10">
                <Duties term={term} who="buyer" title={t.buyerDoes} />
                <Duties term={term} who="agreed" title={t.agreed} note={t.agreedNote} />
              </div>
            </div>
            <dl className="mt-12 grid gap-x-12 gap-y-6 md:grid-cols-2">
              {([[IconShieldCheck, t.insurance, term.insured ? t.insured : t.notInsured], [IconBulb, t.tip, term.tip[lang]]] as const).map(([Icon, k, v]) => (
                <div key={k} className="flex gap-4">
                  <Icon className="mt-0.5 h-6 w-6 shrink-0 text-brand-500" stroke={1.8} aria-hidden="true" />
                  <div><dt className="text-[15px] font-semibold" style={{ color: NAVY }}>{k}</dt><dd className="mt-1 text-[15px] leading-6 text-[#4b4b66]">{v}</dd></div>
                </div>
              ))}
            </dl>
          </div>
          <p className="mt-5 max-w-4xl text-[13px] leading-5 text-[#6f6e88]">{t.note}</p>
        </div>
      </div>
    </section>
  );
}

"use client";

import { useRef, useState } from "react";
import { Reveal, chamfer } from "@/components/brand/design-system";
import { useLang } from "@/lib/i18n-client";
import { CONTAINERS, type Kind, type Spec } from "@/lib/containers";
import ContainerDrawing from "./ContainerDrawing";

/* /useful-info: container types and sizes. Pick a type, then a size; the navy panel shows it drawn to scale (ContainerDrawing)
   with its figures underneath. The table below lists every size and doubles as a way to pick one. Data: lib/containers.ts. */

const NAVY = "#04042b";
const T = {
  en: { title: "Container types and sizes", lead: "Choose a type and a size to see the container in true proportions, with its inner dimensions and how much it can carry.", types: "Container type", sizes: "Size", volume: "Volume", payload: "Max payload", tare: "Empty weight", door: "Door opening (W × H)", roof: "Roof opening (L × W)", l: "Length", w: "Width", h: "Height", inner: "Inner dimensions (L × W × H)", deck: "Floor (L × W)", table: "All sizes compared", type: "Container", m: "m", m3: "m³", kg: "kg",
    note: "Figures are typical and vary slightly by manufacturer and container owner. The payload you can actually load also depends on road weight limits along the route. We confirm the exact data for each shipment." },
  ka: { title: "კონტეინერების ტიპები და ზომები", lead: "აირჩიეთ ტიპი და ზომა და ნახეთ კონტეინერი რეალურ პროპორციებში, შიდა ზომებითა და ტვირთამწეობით.", types: "კონტეინერის ტიპი", sizes: "ზომა", volume: "მოცულობა", payload: "მაქს. ტვირთამწეობა", tare: "ცარიელი კონტეინერის წონა", door: "კარის ღიობი (სიგანე × სიმაღლე)", roof: "სახურავის ღიობი (სიგრძე × სიგანე)", l: "სიგრძე", w: "სიგანე", h: "სიმაღლე", inner: "შიდა ზომები (სიგრძე × სიგანე × სიმაღლე)", deck: "იატაკი (სიგრძე × სიგანე)", table: "ყველა ზომის შედარება", type: "კონტეინერი", m: "მ", m3: "მ³", kg: "კგ",
    note: "მონაცემები საშუალოა და მწარმოებლისა და კონტეინერის მფლობელის მიხედვით ოდნავ განსხვავდება. რეალურად დასატვირთი წონა მარშრუტზე მოქმედ საგზაო შეზღუდვებზეცაა დამოკიდებული. ზუსტ მონაცემებს თითოეული გადაზიდვისთვის დაგიდასტურებთ." },
};
const dim = (n: number) => n.toFixed(2);
const kilo = (n: number) => n.toLocaleString("en-US").replace(",", " "); // 25 000

/** Side view of a container type in the current text colour (type buttons). */
function Profile({ kind, className }: { kind: Kind; className?: string }) {
  const s = { fill: "none", stroke: "currentColor", strokeWidth: 2 } as const;
  const ribs = (from: number, to: number) => Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${13 + i * 9.25} ${from}V${to}`} {...s} strokeWidth={1.5} />);
  return (
    <svg viewBox="0 0 100 44" className={className} aria-hidden="true">
      {kind === "dry" && <><path d="M3 4h94v36H3z" {...s} />{ribs(10, 34)}</>}
      {kind === "reefer" && <><path d="M3 4h94v36H3zM22 4v36" {...s} /><circle cx="12.5" cy="15" r="5" {...s} /><path d="M8 26h9M8 31h9M32 13h56" {...s} /></>}
      {kind === "opentop" && <><path d="M3 9v31h94V9" {...s} /><path d="M3 9Q26.500 1 50 5T97 9" {...s} strokeDasharray="5 3" />{ribs(16, 34)}</>}
      {kind === "flatrack" && <path d="M3 4h5v28h84V4h5v36H3z" {...s} />}
      {kind === "platform" && <path d="M3 30h94v10H3zM14 35h8M78 35h8" {...s} />}
    </svg>
  );
}

export default function Containers() {
  const lang = useLang();
  const t = T[lang];
  const [id, setId] = useState("dry20");
  const panel = useRef<HTMLDivElement>(null);
  const type = CONTAINERS.find((c) => c.specs.some((s) => s.id === id))!;
  const spec = type.specs.find((s) => s.id === id)!;
  const pick = setId;
  const fromTable = (next: string) => { pick(next); panel.current?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); };

  const [l, w, h] = spec.inner;
  const inner = (s: Spec) => s.inner.map((n) => dim(n!)).join(" × ");
  const stats: [string, string, string][] = [
    ...(spec.volume ? [[t.volume, String(spec.volume), t.m3] as [string, string, string]] : []),
    [t.payload, kilo(spec.payload), t.kg],
    [t.tare, kilo(spec.tare), t.kg],
  ];
  const rows: [string, string][] = [
    [h ? t.inner : t.deck, `${inner(spec)} ${t.m}`],
    ...(spec.door ? [[t.door, `${spec.door.map(dim).join(" × ")} ${t.m}`] as [string, string]] : []),
    ...(spec.roof ? [[t.roof, `${spec.roof.map(dim).join(" × ")} ${t.m}`] as [string, string]] : []),
  ];
  const full = `${spec.size} ${type.name[lang]}`;

  return (
    <section id="containers" aria-labelledby="containers-title" className="bg-white pb-8 pt-12 md:pb-12 md:pt-20">
      <div className="mx-auto max-w-[1600px] px-6 md:px-10 lg:px-16">
        <Reveal id="containers-head">
          <h2 id="containers-title" className={`wf-head ${lang === "ka" ? "text-[1.6rem] md:text-[2.6rem]" : "text-3xl md:text-5xl"}`} style={{ color: NAVY }}>{t.title}</h2>
          <p className="mt-4 max-w-2xl text-base leading-7 text-[#4b4b66]">{t.lead}</p>
        </Reveal>

        <div role="group" aria-label={t.types} className="mt-8 grid grid-cols-2 gap-2 sm:grid-cols-3 md:mt-10 md:gap-3 lg:grid-cols-5">
          {CONTAINERS.map((c) => {
            const on = c === type;
            return (
              <button key={c.kind} type="button" aria-pressed={on} onClick={() => pick(c.specs[0].id)}
                className={`flex flex-col items-start gap-4 px-3 py-4 text-left outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-volt-500 md:p-5 ${on ? "bg-brand-500 text-white" : "bg-[#f3f2fd] text-[#04042b] hover:bg-[#e4e1ff]"}`}
                style={chamfer(16, "tr")}>
                <Profile kind={c.kind} className={`h-9 w-auto md:h-11 ${on ? "text-volt-500" : "text-brand-500"}`} />
                <span className="text-[12px] font-semibold leading-tight min-[360px]:text-[13px] md:text-base">{c.name[lang]}</span>
              </button>
            );
          })}
        </div>

        <div ref={panel} className="relative isolate mt-5 scroll-mt-4 overflow-hidden bg-ink-950 text-white md:mt-6" style={chamfer(40, "tr")}>
          <div className="relative z-10 flex flex-wrap items-start justify-between gap-x-10 gap-y-5 px-5 pt-8 md:px-10 md:pt-10">
            <div className="max-w-xl">
              <h3 aria-live="polite" className={`wf-head text-volt-500 ${lang === "ka" ? "text-2xl md:text-4xl" : "text-3xl md:text-5xl"}`}>{full}</h3>
              <p className="mt-4 text-[15px] leading-6 text-white/80">{type.use[lang]}</p>
            </div>
            <div role="group" aria-label={t.sizes} className="flex flex-wrap gap-2 md:pr-6">
              {type.specs.map((s) => {
                const on = s.id === id;
                return <button key={s.id} type="button" aria-pressed={on} onClick={() => pick(s.id)}
                  className={`wf-sub h-11 min-w-[64px] px-4 text-sm font-bold outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-500 ${on ? "bg-volt-500 text-ink-950" : "bg-white/10 text-white hover:bg-white/20"}`} style={chamfer(10, "tr")}>{s.size}</button>;
              })}
            </div>
          </div>

          <ContainerDrawing kind={type.kind} spec={spec} alt={`${full}: ${inner(spec)} ${t.m}`}
            labels={{ l: `${t.l} ${dim(l)} ${t.m}`, w: `${t.w} ${dim(w)} ${t.m}`, h: h ? `${t.h} ${dim(h)} ${t.m}` : undefined }} />

          <dl className={`grid gap-px bg-white/10 pt-px ${stats.length === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
            {stats.map(([k, v, u]) => (
              <div key={k} className="flex flex-col-reverse justify-end gap-2 bg-ink-950 px-5 py-6 md:px-10 md:py-8">
                <dt className="text-[13px] text-white/60">{k}</dt>
                <dd className="text-3xl font-bold leading-none md:text-4xl xl:text-5xl">{v}<span className="ml-2 text-base font-medium text-volt-500 md:text-lg">{u}</span></dd>
              </div>
            ))}
          </dl>
          <dl className="grid gap-px bg-white/10 pt-px">
            {rows.map(([k, v]) => (
              <div key={k} className="flex flex-wrap justify-between gap-x-8 gap-y-1 bg-ink-950 px-5 py-4 text-[15px] md:px-10"><dt className="text-white/60">{k}</dt><dd className="font-medium">{v}</dd></div>
            ))}
          </dl>
        </div>

        <h3 className="mt-12 text-xl font-semibold md:text-2xl" style={{ color: NAVY }}>{t.table}</h3>
        <div className="mt-5 overflow-x-auto" tabIndex={0} role="region" aria-label={t.table}>
          <table className="w-full min-w-[820px] border-collapse text-left text-[14px] text-[#4b4b66]">
            <thead><tr className="border-b-2 text-[13px]" style={{ borderColor: NAVY, color: NAVY }}>
              {[t.type, `${t.inner}, ${t.m}`, `${t.door}, ${t.m}`, `${t.volume}, ${t.m3}`, `${t.payload}, ${t.kg}`, `${t.tare}, ${t.kg}`].map((x, i) => <th key={x} scope="col" className={`py-3 pr-5 align-bottom font-semibold ${i > 2 ? "text-right last:pr-3" : "first:pl-3"}`}>{x}</th>)}
            </tr></thead>
            <tbody>
              {CONTAINERS.flatMap((c) => c.specs.map((s) => {
                const on = s.id === id;
                return (
                  <tr key={s.id} className={`border-b border-[#e9e7f4] transition-colors ${on ? "bg-[#f3f2fd]" : "hover:bg-[#f8f7ff]"}`}>
                    <th scope="row" className="py-1 pl-3 pr-5 font-medium"><button type="button" onClick={() => fromTable(s.id)} className="min-h-10 text-left underline decoration-[#c9c5ff] underline-offset-4 transition-colors hover:text-brand-500 hover:decoration-brand-500" style={{ color: on ? "#644ff2" : NAVY }}>{s.size} {c.name[lang]}</button></th>
                    <td className="whitespace-nowrap pr-5">{inner(s)}</td>
                    <td className="whitespace-nowrap pr-5">{s.door ? s.door.map(dim).join(" × ") : "–"}</td>
                    <td className="pr-5 text-right">{s.volume ?? "–"}</td>
                    <td className="whitespace-nowrap pr-5 text-right">{kilo(s.payload)}</td>
                    <td className="whitespace-nowrap pr-3 text-right">{kilo(s.tare)}</td>
                  </tr>
                );
              }))}
            </tbody>
          </table>
        </div>
        <p className="mt-5 max-w-4xl text-[13px] leading-5 text-[#6f6e88]">{t.note}</p>
      </div>
    </section>
  );
}

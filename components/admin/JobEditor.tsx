"use client";

import { useState, useTransition } from "react";
import { deleteJob, saveJob, type JobInput } from "@/app/admin/(panel)/jobs/actions";
import { chamfer } from "@/components/brand/design-system";
import { localize, type Lang } from "@/lib/i18n";
import { JOB_TYPES, TYPE_NAMES, isClosed, jobMissing, type JobFields } from "@/lib/jobs";
import { DANGER, FIELD, LABEL, PRIMARY, QUIET } from "./ui";
import { useLeaveGuard } from "./useLeaveGuard";

const NAMES: Record<Lang, string> = { ka: "ქართული", en: "English" };
const AREA = FIELD.replace("h-12", "block py-3 leading-6");
const HINT = "mt-1 block text-[13px] leading-5 text-[#6f6e88]";

/** One vacancy, both languages. Laid out as the article editor (PostEditor). */
export default function JobEditor({ initial, slug: firstSlug, today }: { initial: JobInput; slug: string; today: string }) {
  const [f, setF] = useState(initial);
  const [lang, setLang] = useState<Lang>(!jobMissing(initial.ka).length || jobMissing(initial.en).length ? "ka" : "en");
  const [slug, setSlug] = useState(firstSlug);
  const [savedDeadline, setSavedDeadline] = useState(initial.deadline);
  const [dirty, setDirty] = useState(false);
  const [note, setNote] = useState<{ ok?: string; error?: string }>({});
  const [asking, setAsking] = useState(false);
  const [busy, start] = useTransition();
  const live = f.status === "published", closed = live && isClosed(savedDeadline, today);
  useLeaveGuard(dirty);

  const set = (p: Partial<JobInput>) => { setF((v) => ({ ...v, ...p })); setDirty(true); setNote({}); };
  const setText = (l: Lang, p: Partial<JobFields>) => { setF((v) => ({ ...v, [l]: { ...v[l], ...p } })); setDirty(true); setNote({}); };
  function save(status: JobInput["status"], done: string) {
    start(async () => {
      const r = await saveJob({ ...f, status }).catch((e) => { console.error(e); return { error: "ვერ შევინახეთ. შეამოწმეთ ინტერნეტი და სცადეთ თავიდან." }; });
      if ("error" in r) { setNote({ error: r.error }); return; }
      setF((v) => ({ ...v, id: r.id, version: r.version, status }));
      setSlug(r.slug); setSavedDeadline(f.deadline); setDirty(false); setNote({ ok: done });
      if (!f.id) history.replaceState(null, "", `/admin/jobs/${r.id}`); // same editor stays open, now with its own address
    });
  }

  return (
    <div className="grid max-w-[1240px] gap-8 xl:grid-cols-[minmax(0,1fr)_300px]" inert={busy}>
      <div className="min-w-0">
        <div role="tablist" aria-label="ენა" className="flex gap-1">
          {(["ka", "en"] as const).map((l) => (
            <button key={l} type="button" role="tab" id={`tab-${l}`} aria-selected={lang === l} aria-controls={`panel-${l}`} onClick={() => setLang(l)}
              className={`min-h-12 px-5 text-[15px] font-medium outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-500 ${lang === l ? "bg-white" : "text-[#6f6e88] hover:bg-white/60"}`}>{NAMES[l]}</button>
          ))}
        </div>
        {(["ka", "en"] as const).map((l) => {
          const t = f[l], put = (k: keyof JobFields) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setText(l, { [k]: e.target.value });
          return (
            <div key={l} role="tabpanel" id={`panel-${l}`} aria-labelledby={`tab-${l}`} hidden={lang !== l} lang={l} className="space-y-6 bg-white p-5 md:p-8">
              <label className="block"><span className={LABEL}>დასახელება</span><input value={t.title} maxLength={200} onChange={put("title")} placeholder={l === "ka" ? "მაგ. საბაჟო ბროკერი" : "e.g. Customs broker"} className={`${FIELD} !h-14 !text-[20px] font-semibold`} /></label>
              <div className="grid gap-6 md:grid-cols-2">
                <label className="block"><span className={LABEL}>ადგილმდებარეობა</span><input value={t.location} maxLength={100} onChange={put("location")} placeholder={l === "ka" ? "მაგ. თბილისი" : "e.g. Tbilisi"} className={FIELD} /></label>
                <label className="block"><span className={LABEL}>გუნდი (არასავალდებულო)</span><input value={t.team} maxLength={100} onChange={put("team")} placeholder={l === "ka" ? "მაგ. საბაჟო" : "e.g. Customs"} className={FIELD} /></label>
              </div>
              <label className="block"><span className={LABEL}>აღწერა</span><textarea rows={6} value={t.description} maxLength={10_000} onChange={put("description")} className={AREA} /></label>
              <label className="block"><span className={LABEL}>მოვალეობები</span><textarea rows={6} value={t.duties} maxLength={10_000} onChange={put("duties")} className={AREA} /><span className={HINT}>თითო პუნქტი ახალ ხაზზე. საიტზე სიად გამოჩნდება.</span></label>
              <label className="block"><span className={LABEL}>მოთხოვნები</span><textarea rows={6} value={t.requirements} maxLength={10_000} onChange={put("requirements")} className={AREA} /><span className={HINT}>თითო პუნქტი ახალ ხაზზე.</span></label>
            </div>
          );
        })}
      </div>

      <div className="space-y-6 self-start bg-white p-6 xl:sticky xl:top-6 xl:max-h-[calc(100svh-3rem)] xl:overflow-y-auto">
        <p className="flex items-center gap-2 text-[15px] font-semibold"><span aria-hidden="true" className={`h-2.5 w-2.5 ${closed ? "bg-[#b45309]" : live ? "bg-[#15803d]" : "bg-[#b9b6cc]"}`} />{closed ? "დახურულია, ვადა გავიდა" : live ? "გამოქვეყნებულია" : "დრაფტი"}{dirty && <span className="text-[13px] font-normal text-[#6f6e88]">შეუნახავია</span>}</p>
        <div className="space-y-2">
          {live ? (
            <>
              <button type="button" onClick={() => save("published", isClosed(f.deadline, today) ? "შენახულია. ვადა გასულია, ვაკანსია დახურულია." : "შენახულია, საიტზე უკვე ჩანს.")} className={`${PRIMARY} w-full`} style={chamfer(12, "br")}>{busy ? "ინახება…" : "ცვლილების შენახვა"}</button>
              <div className="-mx-3 flex flex-wrap">
                <a href={localize(`/career/${slug}`, jobMissing(f[lang]).length ? (lang === "ka" ? "en" : "ka") : lang)} target="_blank" className={QUIET}>საიტზე ნახვა</a>
                <button type="button" onClick={() => save("draft", "მოიხსნა საიტიდან.")} className={QUIET}>საიტიდან მოხსნა</button>
              </div>
            </>
          ) : (
            <>
              <button type="button" onClick={() => save("published", "გამოქვეყნდა.")} className={`${PRIMARY} w-full`} style={chamfer(12, "br")}>{busy ? "ინახება…" : "გამოქვეყნება"}</button>
              <div className="-mx-3"><button type="button" onClick={() => save("draft", "დრაფტი შენახულია.")} className={QUIET}>დრაფტად შენახვა</button></div>
            </>
          )}
          <p role="status" className={`text-[14px] leading-5 empty:hidden ${note.error ? "text-[#be123c]" : "text-[#15803d]"}`}>{note.error ?? note.ok}</p>
        </div>
        <ul className="space-y-1 border-y border-[#e9e7f4] py-4 text-[13px] leading-5">
          {(["ka", "en"] as const).map((l) => { const m = jobMissing(f[l]); return <li key={l}><b>{NAMES[l]}:</b> {m.length ? <span className="text-[#6f6e88]">არ გამოჩნდება. აკლია: {m.join(", ")}</span> : <span className="text-[#15803d]">შევსებულია</span>}</li>; })}
        </ul>
        <label className="block"><span className={LABEL}>ტიპი</span><select value={f.type} onChange={(e) => set({ type: e.target.value as JobInput["type"] })} className={FIELD}>{JOB_TYPES.map((t) => <option key={t} value={t}>{TYPE_NAMES.ka[t]}</option>)}</select></label>
        <label className="block"><span className={LABEL}>ბოლო ვადა</span><input type="date" value={f.deadline} onChange={(e) => set({ deadline: e.target.value })} className={FIELD} />
          <span className={HINT}>ამ დღის ბოლომდე მიიღება განაცხადები, მერე ვაკანსია თავისით დაიხურება. თუ ცარიელია, უვადოა.</span></label>
        {f.id && (
          <div className="border-t border-[#e9e7f4] pt-3">
            {!asking ? <button type="button" onClick={() => setAsking(true)} className={`${DANGER} -ml-3`}>ვაკანსიის წაშლა</button> : (
              <div><p className="text-[14px] leading-5">ვაკანსია სამუდამოდ წაიშლება, ორივე ენაზე. მასზე გამოგზავნილი რეზიუმეები დარჩება. წავშალოთ?</p>
                <div className="-mx-3 flex"><button type="button" onClick={() => { setDirty(false); start(async () => { await deleteJob(f.id!); }); }} className={DANGER}>დიახ, წაშლა</button><button type="button" onClick={() => setAsking(false)} className={QUIET}>გაუქმება</button></div></div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

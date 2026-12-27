"use client";

import { useState, useTransition } from "react";
import { deletePost, savePost, type PostInput } from "@/app/admin/(panel)/blog/actions";
import { chamfer } from "@/components/brand/design-system";
import { missing, seoChecks, slugify, type LangFields } from "@/lib/article";
import { localize, type Lang } from "@/lib/i18n";
import { SITE_URL } from "@/lib/site";
import PhotoField from "./PhotoField";
import TextEditor from "./TextEditor";
import { DANGER, FIELD, LABEL, PRIMARY, QUIET } from "./ui";
import { useLeaveGuard } from "./useLeaveGuard";

const NAMES: Record<Lang, string> = { ka: "ქართული", en: "English" };
const AREA = FIELD.replace("h-12", "block min-h-24 py-3 leading-6");

/** One article, both languages. `tags`: categories already used, offered as suggestions. */
export default function PostEditor({ initial, tags, maxDate }: { initial: PostInput; tags: Record<Lang, string[]>; maxDate: string }) {
  const [f, setF] = useState(initial);
  const [lang, setLang] = useState<Lang>(!missing(initial.ka).length || missing(initial.en).length ? "ka" : "en");
  const [dirty, setDirty] = useState(false);
  const [note, setNote] = useState<{ ok?: string; error?: string }>({});
  const [savedSlug, setSavedSlug] = useState(initial.slug);
  const [asking, setAsking] = useState(false);
  const [busy, start] = useTransition();
  const live = f.status === "published";
  const slug = f.slug || slugify(f.en.title || f.ka.title);

  const set = (p: Partial<PostInput>) => { setF((v) => ({ ...v, ...p })); setDirty(true); setNote({}); };
  const setText = (l: Lang, p: Partial<LangFields>) => { setF((v) => ({ ...v, [l]: { ...v[l], ...p } })); setDirty(true); setNote({}); };

  useLeaveGuard(dirty);

  function save(status: PostInput["status"], done: string, then?: (id: string | null) => void) {
    start(async () => {
      // plain copy: the editor's attribute objects have no prototype, and server actions refuse to send those
      const plain = JSON.parse(JSON.stringify({ ...f, status })) as PostInput;
      const r = await savePost(plain).catch((e) => { console.error(e); return { error: "ვერ შევინახეთ. შეამოწმეთ ინტერნეტი და სცადეთ თავიდან." }; });
      if ("error" in r) { setNote({ error: r.error }); then?.(null); return; }
      setF((v) => ({ ...v, id: r.id, version: r.version, slug: r.slug, status }));
      setSavedSlug(r.slug); setDirty(false); setNote({ ok: done });
      if (!f.id) history.replaceState(null, "", `/admin/blog/${r.id}`); // same editor stays open, now with its own address
      then?.(r.id);
    });
  }
  function preview() {
    const tab = window.open("about:blank", "_blank"); // opened inside the click, or the browser blocks it
    save("draft", "დრაფტი შენახულია.", (id) => { if (!id) tab?.close(); else if (tab) tab.location.href = `/admin/preview/${id}?lang=${lang}`; });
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
        {(["ka", "en"] as const).map((l) => <LangPanel key={l} lang={l} hidden={lang !== l} f={f[l]} set={(p) => setText(l, p)} slug={slug} tags={tags[l]} />)}
      </div>

      <div className="space-y-6 self-start bg-white p-6 xl:sticky xl:top-6 xl:max-h-[calc(100svh-3rem)] xl:overflow-y-auto">
        <p className="flex items-center gap-2 text-[15px] font-semibold"><span aria-hidden="true" className={`h-2.5 w-2.5 ${live ? "bg-[#15803d]" : "bg-[#b9b6cc]"}`} />{live ? "გამოქვეყნებულია" : "დრაფტი"}{dirty && <span className="text-[13px] font-normal text-[#6f6e88]">შეუნახავია</span>}</p>
        <div className="space-y-2">
          {live ? (
            <>
              <button type="button" onClick={() => save("published", "შენახულია, საიტზე უკვე ჩანს.")} className={`${PRIMARY} w-full`} style={chamfer(12, "br")}>{busy ? "ინახება…" : "ცვლილების შენახვა"}</button>
              <div className="-mx-3 flex flex-wrap">
                <a href={localize(`/blog/${savedSlug}`, missing(f[lang]).length ? (lang === "ka" ? "en" : "ka") : lang)} target="_blank" className={QUIET}>საიტზე ნახვა</a>
                <button type="button" onClick={() => save("draft", "მოიხსნა საიტიდან.")} className={QUIET}>საიტიდან მოხსნა</button>
              </div>
            </>
          ) : (
            <>
              <button type="button" onClick={() => save("published", "გამოქვეყნდა.")} className={`${PRIMARY} w-full`} style={chamfer(12, "br")}>{busy ? "ინახება…" : "გამოქვეყნება"}</button>
              <div className="-mx-3 flex flex-wrap"><button type="button" onClick={() => save("draft", "დრაფტი შენახულია.")} className={QUIET}>დრაფტად შენახვა</button><button type="button" onClick={preview} className={QUIET}>გადახედვა</button></div>
            </>
          )}
          <p role="status" className={`text-[14px] leading-5 empty:hidden ${note.error ? "text-[#be123c]" : "text-[#15803d]"}`}>{note.error ?? note.ok}</p>
        </div>
        <ul className="space-y-1 border-y border-[#e9e7f4] py-4 text-[13px] leading-5">
          {(["ka", "en"] as const).map((l) => { const m = missing(f[l]); return <li key={l}><b>{NAMES[l]}:</b> {m.length ? <span className="text-[#6f6e88]">არ გამოჩნდება. აკლია: {m.join(", ")}</span> : <span className="text-[#15803d]">შევსებულია</span>}</li>; })}
        </ul>
        <PhotoField label="მთავარი ფოტო" value={f.coverId} onChange={(coverId) => set({ coverId })} />
        <label className="block"><span className={LABEL}>თარიღი</span><input type="date" value={f.date} max={maxDate} onChange={(e) => set({ date: e.target.value })} className={FIELD} /></label>
        <label className="block"><span className={LABEL}>ბმული</span><input value={f.slug} onChange={(e) => set({ slug: e.target.value.toLowerCase().replace(/\s+/g, "-") })} placeholder={slug} maxLength={80} spellCheck={false} className={FIELD} />
          <span className="mt-1 block text-[13px] leading-5 text-[#6f6e88]">თუ ცარიელია, სათაურიდან შეიქმნება. გამოქვეყნების მერე თუ შეცვლით, ძველი ბმული ახალზე გადავა.</span></label>
        <PhotoField label="გაზიარების ფოტო" hint="ჩანს Facebook-სა და LinkedIn-ზე. თუ ცარიელია, მთავარი ფოტო გამოიყენება." value={f.shareId} onChange={(shareId) => set({ shareId })} />
        {f.id && (
          <div className="border-t border-[#e9e7f4] pt-3">
            {!asking ? <button type="button" onClick={() => setAsking(true)} className={`${DANGER} -ml-3`}>სტატიის წაშლა</button> : (
              <div><p className="text-[14px] leading-5">სტატია სამუდამოდ წაიშლება, ორივე ენაზე. წავშალოთ?</p>
                <div className="-mx-3 flex"><button type="button" onClick={() => { setDirty(false); start(async () => { await deletePost(f.id!); }); }} className={DANGER}>დიახ, წაშლა</button><button type="button" onClick={() => setAsking(false)} className={QUIET}>გაუქმება</button></div></div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function LangPanel({ lang, hidden, f, set, slug, tags }: { lang: Lang; hidden: boolean; f: LangFields; set: (p: Partial<LangFields>) => void; slug: string; tags: string[] }) {
  const checks = seoChecks(f, slug);
  const seoTitle = f.seoTitle.trim() || f.title.trim(), seoText = f.seoDescription.trim() || f.excerpt.trim();
  return (
    <div role="tabpanel" id={`panel-${lang}`} aria-labelledby={`tab-${lang}`} hidden={hidden} lang={lang}>
      <div className="space-y-6 bg-white p-5 md:p-8">
        <label className="block"><span className={LABEL}>სათაური</span><input value={f.title} maxLength={200} onChange={(e) => set({ title: e.target.value })} className={`${FIELD} !h-14 !text-[20px] font-semibold`} /></label>
        <label className="block"><span className={LABEL}>მოკლე აღწერა</span><textarea value={f.excerpt} maxLength={400} onChange={(e) => set({ excerpt: e.target.value })} className={AREA} /></label>
        <div className="grid gap-6 md:grid-cols-2">
          <label className="block"><span className={LABEL}>კატეგორია</span><input value={f.tag} maxLength={60} list={`tags-${lang}`} onChange={(e) => set({ tag: e.target.value })} className={FIELD} /><datalist id={`tags-${lang}`}>{tags.map((t) => <option key={t} value={t} />)}</datalist></label>
          <label className="block"><span className={LABEL}>მთავარი ფოტოს აღწერა</span><input value={f.coverAlt} maxLength={200} onChange={(e) => set({ coverAlt: e.target.value })} placeholder="რა ჩანს ფოტოზე" className={FIELD} /></label>
        </div>
        <div><p className={LABEL}>ტექსტი</p><TextEditor label={`ტექსტი (${NAMES[lang]})`} initial={f.body} onChange={(body) => set({ body })} /></div>
      </div>
      <section aria-label="Google" className="mt-6 space-y-6 bg-white p-5 md:p-8">
        <h2 className="text-xl font-semibold">Google-ში გამოჩენა (SEO)</h2>
        <div className="border border-[#e9e7f4] p-5 font-[Arial,sans-serif]">
          <p className="truncate text-[13px] text-[#4d5156]">{(SITE_URL + localize("/blog/", lang)).replace("https://", "").replaceAll("/", " › ")}{slug}</p>
          <p className="mt-1 truncate text-[20px] leading-7 text-[#1a0dab]">{seoTitle ? `${seoTitle} - WEFORWARD` : "სტატიის სათაური"}</p>
          <p className="mt-1 line-clamp-2 text-[14px] leading-[1.58] text-[#4d5156]">{seoText || "სტატიის მოკლე აღწერა"}</p>
        </div>
        <label className="block"><span className={LABEL}>სათაური Google-ისთვის</span><input value={f.seoTitle} maxLength={120} onChange={(e) => set({ seoTitle: e.target.value })} placeholder={f.title || "თუ ცარიელია, სტატიის სათაური გამოიყენება"} className={FIELD} /></label>
        <label className="block"><span className={LABEL}>აღწერა Google-ისთვის</span><textarea value={f.seoDescription} maxLength={320} onChange={(e) => set({ seoDescription: e.target.value })} placeholder={f.excerpt || "თუ ცარიელია, მოკლე აღწერა გამოიყენება"} className={AREA} /></label>
        <ul aria-label="შემოწმების სია" className="space-y-2 text-[14px] leading-6">
          {checks.map((c, i) => <li key={i} className="flex gap-3"><span aria-label={c.ok ? "კარგია" : "გასასწორებელია"} role="img" className={`mt-1 inline-flex h-4 w-4 shrink-0 items-center justify-center text-[11px] font-bold ${c.ok ? "bg-[#15803d] text-white" : "bg-[#fde68a] text-[#713f12]"}`}>{c.ok ? "✓" : "!"}</span>{c.text}</li>)}
        </ul>
      </section>
    </div>
  );
}

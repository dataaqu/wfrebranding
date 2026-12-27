"use client";

import { useRef, useState } from "react";
import { WMark, chamfer } from "@/components/brand/design-system";
import { CV_MAX_MB as MAX_MB, FORM_ERRORS, sendForm } from "@/lib/forms";
import { useLang } from "@/lib/i18n-client";
import FormConsent from "./FormConsent";

/* /career, under the openings: "send us your CV". Copy and a three-step "what happens next" on a navy panel, the form on a light one (same split
   as the contact form). The CV goes in a drop zone (click or drag a file in), PDF/DOC/DOCX up to 5 MB.
   On a vacancy's own page (`own`) that vacancy is preselected. */

const NAVY = "#04042b", PURPLE = "#644ff2";
const ACCEPT = ".pdf,.doc,.docx";
const T = {
  en: { general: "General application", steps: ["Upload your CV and a short introduction", "Our team reviews your experience", "We get in touch when there’s a fit"],
    badType: "Please upload a PDF, DOC or DOCX file.", tooBig: `The file is larger than ${MAX_MB} MB.`, noFile: "Please attach your CV.",
    eyebrow: "Careers at WEFORWARD", h1: "Send us", h2: "your CV", lead: "Interested in one of the roles above, or in freight forwarding, customs brokerage and logistics in general? Upload your CV with a short introduction and our team will get back to you.",
    leadOwn: "Upload your CV with a short introduction and our team will get back to you.",
    next: "What happens next", thanks: "Thanks", got: "We’ve received your CV. Our team will be in touch if there’s a suitable opportunity.", again: "Send another CV",
    name: "Full Name", namePh: "Enter your full name", email: "Email", position: "Position", replace: "Replace", remove: "Remove file", upload: "Upload your CV", drag: " or drag it here",
    hint: `PDF, DOC or DOCX, up to ${MAX_MB} MB`, intro: "Short introduction", optional: "(optional)", introPh: "Tell us a little about your experience and what kind of role you’re looking for.", sending: "Sending…", send: "Send Application" },
  ka: { general: "ზოგადი განაცხადი", steps: ["ატვირთე რეზიუმე და მოკლე აღწერა", "ჩვენი გუნდი გადახედავს შენს გამოცდილებას", "ჩვენ დაგიკავშირდებით დაინტერესების შემთხვევაში"],
    badType: "ატვირთე PDF, DOC ან DOCX ფაილი.", tooBig: `ფაილი ${MAX_MB} MB-ზე დიდია.`, noFile: "მიამაგრე შენი რეზიუმე.",
    eyebrow: "კარიერა ვიფორვარდში", h1: "გამოგვიგზავნე", h2: "შენი რეზიუმე", lead: "თუ დაინტერესებული ხარ ზემოხსენებული პოზიციებით, freight forwarding-ით, საბაჟო და საბროკერო მომსახურებით, ან ზოგადად ლოგისტიკური სერვისებით, ატვირთე შენი რეზიუმე მოკლე აღწერასთან ერთად და ჩვენი გუნდი დაგიკავშირდება.",
    leadOwn: "ატვირთე შენი რეზიუმე მოკლე აღწერასთან ერთად და ჩვენი გუნდი დაგიკავშირდება.",
    next: "როგორ მიმდინარეობს პროცესი?", thanks: "გმადლობთ", got: "შენი რეზიუმე მივიღეთ. შესაფერისი შესაძლებლობის გამოჩენისას დაგიკავშირდებით.", again: "სხვა რეზიუმეს გაგზავნა",
    name: "სახელი და გვარი", namePh: "შეიყვანე სახელი და გვარი", email: "ელ. ფოსტა", position: "პოზიცია", replace: "შეცვლა", remove: "ფაილის წაშლა", upload: "ატვირთე რეზიუმე", drag: " ან ჩააგდე აქ",
    hint: `PDF, DOC ან DOCX, მაქსიმუმ ${MAX_MB} MB`, intro: "მოკლე აღწერა", optional: "(არასავალდებულო)", introPh: "მოგვიყევი შენი გამოცდილების შესახებ და რა პოზიციით ხარ დაინტერესებული.", sending: "იგზავნება…", send: "განაცხადის გაგზავნა" },
};

const FIELD = "h-12 w-full appearance-none bg-white px-4 text-[14px] text-[#04042b] outline-none ring-1 ring-inset ring-[#e4e1ff] transition-[box-shadow] duration-150 placeholder:text-[#9a99ad] [@media(hover:hover)]:hover:ring-[#c9c5ff] focus:ring-2 focus:ring-[#644ff2] [&:user-invalid]:ring-[#e5484d]";
const LABEL = "mb-2 block text-[13px] font-medium text-[#04042b]";
const Req = () => <span aria-hidden="true" style={{ color: PURPLE }}> *</span>;

export default function CvUpload({ jobs, own }: { jobs: { id: string; title: string }[]; own?: boolean }) {
  const lang = useLang();
  const t = T[lang];
  const first = own ? jobs[0].id : ""; // "": a general application
  const [job, setJob] = useState(first);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [drag, setDrag] = useState(false);
  const [failed, setFailed] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);

  const pick = (f: File | undefined) => {
    if (!f) return;
    const ok = /\.(pdf|docx?)$/i.test(f.name);
    if (!ok) { setError(t.badType); return; }
    if (f.size > MAX_MB * 1024 * 1024) { setError(t.tooBig); return; }
    setError(""); setFile(f);
  };

  const send = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!file) { setError(t.noFile); return; }
    const f = new FormData(e.currentTarget);
    f.set("file", file);
    setSending(true); setFailed("");
    const r = await sendForm("cv", lang, f);
    setSending(false);
    if (r === "ok") setSent(String(f.get("name") || "").trim().split(/\s+/)[0]);
    else setFailed(FORM_ERRORS[lang][r]);
  };

  const reset = () => { setSent(null); setFile(null); setJob(first); };
  const size = !file ? "" : file.size < 1024 * 1024 ? `${Math.max(1, Math.round(file.size / 1024))} KB` : `${(file.size / 1024 / 1024).toFixed(1)} MB`;

  return (
    <section id="cv" aria-labelledby="cv-title" className="scroll-mt-24 bg-white px-6 pb-28 md:px-10 lg:px-16">
      <div className="mx-auto grid max-w-[1472px] overflow-hidden lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]" style={chamfer(32, "tr")}>
        <div className="relative isolate flex flex-col justify-between gap-12 overflow-hidden px-8 py-10 md:px-12 md:py-14" style={{ background: NAVY }}>
          {/* brand W, oversized and barely there, gives the panel depth (as on the stats panel) */}
          <WMark color="#0d0d40" className="pointer-events-none absolute -bottom-16 -right-16 -z-10 h-64 w-auto md:h-[22rem]" />
          <div>
            <p className="wf-sub flex items-center gap-2.5 text-[11px] font-bold tracking-[0.12em] text-volt-500">
              <span aria-hidden="true" className="h-1.5 w-1.5 bg-volt-500" />
              {t.eyebrow}
            </p>
            <h2 id="cv-title" className={`wf-head mt-5 leading-[1.02] text-white ${lang === "ka" ? "text-[1.7rem] md:text-4xl lg:text-[1.7rem] xl:text-[2.4rem]" : "text-4xl md:text-5xl"}`}>{t.h1}<br />{t.h2}</h2>
            <p className="mt-6 max-w-sm text-[15px] leading-7 text-white/70">
              {own ? t.leadOwn : t.lead}
            </p>
          </div>
          <div>
            <p className="wf-sub text-[11px] font-bold tracking-[0.12em] text-white/45">{t.next}</p>
            <ol className="mt-5 space-y-4">
              {t.steps.map((step, i) => (
                <li key={step} className="flex items-center gap-4 text-[14px] text-white/85">
                  <span className={`grid h-7 w-7 shrink-0 place-items-center text-[12px] font-bold ${i === 0 ? "bg-volt-500 text-[#04042b]" : "bg-white/10 text-white"}`}>{i + 1}</span>
                  {step}
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="bg-[#f8f7ff] px-6 py-10 md:px-12 md:py-14">
          {sent !== null ? (
            <div role="status" className="flex h-full flex-col items-start justify-center">
              <span className="grid h-12 w-12 place-items-center bg-volt-500" style={{ color: NAVY }}>
                <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
              </span>
              <h3 className="mt-6 text-2xl font-medium tracking-tight" style={{ color: NAVY }}>{t.thanks}{sent ? `, ${sent}` : ""}.</h3>
              <p className="mt-3 max-w-sm text-[15px] leading-7 text-[#4b4b66]">{t.got}</p>
              <button type="button" onClick={reset} className="mt-8 text-[13px] font-medium underline decoration-[#c9c5ff] underline-offset-4 hover:decoration-[#644ff2]" style={{ color: PURPLE }}>{t.again}</button>
            </div>
          ) : (
            <form onSubmit={send} className="relative grid gap-5 sm:grid-cols-2">
              <label><span className={LABEL}>{t.name}<Req /></span>
                <input name="name" required maxLength={200} autoComplete="name" placeholder={t.namePh} className={FIELD} /></label>
              <label><span className={LABEL}>{t.email}<Req /></span>
                <input name="email" type="email" required autoComplete="email" placeholder="name@company.com" className={FIELD} /></label>
              <label className="sm:col-span-2"><span className={LABEL}>{t.position}</span>
                <span className="relative block">
                  <select name="job" value={job} onChange={(e) => setJob(e.target.value)} className={`${FIELD} cursor-pointer pr-10`}>
                    <option value="">{t.general}</option>
                    {jobs.map((j) => <option key={j.id} value={j.id}>{j.title}</option>)}
                  </select>
                  <svg viewBox="0 0 24 24" className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2" fill="none" stroke={NAVY} strokeWidth="2" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
                </span>
              </label>

              <div className="sm:col-span-2">
                <span id="cv-file-label" className={LABEL}>CV<Req /></span>
                <input ref={input} id="cv-file" type="file" tabIndex={-1} accept={ACCEPT} className="sr-only" aria-labelledby="cv-file-label" aria-describedby="cv-file-hint"
                  onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ""; }} />
                {file ? (
                  <div className="flex items-center gap-4 bg-white px-4 py-3.5 ring-1 ring-inset ring-[#e4e1ff]">
                    <span className="grid h-10 w-10 shrink-0 place-items-center bg-brand-500 text-white">
                      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M14 3H6v18h12V7l-4-4Z" /><path d="M14 3v4h4M9 13h6M9 17h6" /></svg>
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[14px] font-medium text-[#04042b]">{file.name}</span>
                      <span className="block text-[12px] text-[#8a89a3]">{size}</span>
                    </span>
                    <button type="button" onClick={() => input.current?.click()} className="text-[13px] font-medium underline decoration-[#c9c5ff] underline-offset-4 hover:decoration-[#644ff2]" style={{ color: PURPLE }}>{t.replace}</button>
                    <button type="button" aria-label={t.remove} onClick={() => setFile(null)} className="grid h-8 w-8 place-items-center text-[#8a89a3] hover:text-[#04042b]">
                      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
                    </button>
                  </div>
                ) : (
                  <button type="button" onClick={() => input.current?.click()}
                    onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
                    onDragLeave={() => setDrag(false)}
                    onDrop={(e) => { e.preventDefault(); setDrag(false); pick(e.dataTransfer.files?.[0]); }}
                    className={`flex w-full flex-col items-center justify-center gap-3 border-2 border-dashed px-6 py-9 text-center transition-colors duration-150 outline-none focus-visible:border-brand-500 ${drag ? "border-brand-500 bg-[#efedfe]" : "border-[#d6d2fb] bg-white [@media(hover:hover)]:hover:border-[#a296f7]"}`}>
                    <span className="grid h-11 w-11 place-items-center bg-[#f3f2fd]" style={{ color: PURPLE }}>
                      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M12 16V4M7 9l5-5 5 5M5 20h14" /></svg>
                    </span>
                    <span className="text-[14px] text-[#04042b]"><span className="font-medium" style={{ color: PURPLE }}>{t.upload}</span>{t.drag}</span>
                    <span id="cv-file-hint" className="text-[12px] text-[#8a89a3]">{t.hint}</span>
                  </button>
                )}
                <p role="alert" className={error ? "mt-2 text-[12px] text-[#e5484d]" : "sr-only"}>{error}</p>
              </div>

              <label className="sm:col-span-2"><span className={LABEL}>{t.intro} <span className="font-normal text-[#9a99ad]">{t.optional}</span></span>
                <textarea name="message" rows={3} maxLength={5000} placeholder={t.introPh} className={`${FIELD} h-auto resize-none py-3 leading-6`} /></label>

              <div className="sm:col-span-2">
                <button type="submit" disabled={sending}
                  className="wf-sub inline-flex h-12 w-full items-center justify-center gap-2.5 bg-ink-950 text-[13px] font-bold text-white transition-colors duration-150 hover:bg-brand-500 disabled:opacity-70">
                  {sending ? t.sending : t.send}
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                </button>
                <p role="alert" className="mt-3 text-[13px] text-[#c4262e] empty:hidden">{failed}</p>
                <FormConsent kind="cv" className="mt-3" />
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

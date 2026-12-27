import { formatPostDate } from "@/lib/blog";
import { localize, type Lang } from "@/lib/i18n";
import { TYPE_NAMES, lines, type JobFields, type JobType } from "@/lib/jobs";

/* One vacancy: the text, and a panel with the facts and the way to the form under it (CvUpload). */

// chamfer() is a client function; this file renders on the server
const cut = (n: number, corner: "tr" | "br") => ({ clipPath: corner === "tr" ? `polygon(0 0, calc(100% - ${n}px) 0, 100% ${n}px, 100% 100%, 0 100%)` : `polygon(0 0, 100% 0, 100% calc(100% - ${n}px), calc(100% - ${n}px) 100%, 0 100%)` });
const BUTTON = "wf-sub inline-flex min-h-12 w-full items-center justify-center gap-2 bg-brand-500 px-6 text-[13px] font-bold text-white transition-colors hover:bg-brand-400";
const Arrow = ({ className = "" }) => <svg viewBox="0 0 24 24" className={`h-4 w-4 ${className}`} fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>;

export default function JobPage({ job, lang, closed }: { job: JobFields & { type: JobType; deadline: string | null }; lang: Lang; closed: boolean }) {
  const ka = lang === "ka";
  const facts = [[ka ? "ადგილმდებარეობა" : "Location", job.location], [ka ? "ტიპი" : "Type", TYPE_NAMES[lang][job.type]], [ka ? "გუნდი" : "Team", job.team], [ka ? "ბოლო ვადა" : "Apply by", job.deadline && formatPostDate(job.deadline, lang)]].filter(([, v]) => v);
  const lists = [[ka ? "მოვალეობები" : "Responsibilities", lines(job.duties)], [ka ? "მოთხოვნები" : "Requirements", lines(job.requirements)]] as const;
  return (
    <article className="mx-auto max-w-[1600px] px-6 pb-20 pt-2 md:px-10 md:pb-28 lg:px-16">
      <a href={localize("/career", lang)} className="wf-sub inline-flex min-h-11 items-center gap-2 text-[13px] font-bold text-brand-500 hover:text-brand-600"><Arrow className="rotate-180" />{ka ? "კარიერა" : "Career"}</a>
      <h1 className="wf-head mt-4 max-w-5xl break-words text-3xl leading-[1.15] md:text-5xl lg:text-6xl">{job.title}</h1>
      <div className="mt-10 grid items-start gap-10 md:mt-14 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-16">
        <aside className="bg-[#f3f2fd] p-6 md:p-8 lg:sticky lg:top-28 lg:order-last" style={cut(24, "tr")}>
          {closed && <p className="mb-6 text-[16px] font-semibold leading-6">{ka ? "ვაკანსია დახურულია, განაცხადებს აღარ ვიღებთ." : "This position is closed. We’re no longer accepting applications."}</p>}
          <dl className="grid gap-5 text-[15px] leading-6 sm:grid-cols-2 lg:grid-cols-1">
            {facts.map(([k, v]) => <div key={k}><dt className="text-[13px] text-[#6f6e88]">{k}</dt><dd className="break-words font-medium">{v}</dd></div>)}
          </dl>
          <a href={closed ? localize("/career", lang) : "#cv"} className={`${BUTTON} mt-8`} style={cut(14, "br")}>{closed ? (ka ? "ღია ვაკანსიები" : "Open positions") : ka ? "განაცხადის გაგზავნა" : "Apply for this role"}<Arrow className={closed ? "" : "rotate-90"} /></a>
        </aside>
        <div className="wf-article min-w-0 max-w-[760px] break-words">
          {lines(job.description).map((p, i) => <p key={i}>{p}</p>)}
          {lists.map(([title, items]) => items.length > 0 && <section key={title}><h2>{title}</h2><ul>{items.map((x, i) => <li key={i}><p>{x}</p></li>)}</ul></section>)}
        </div>
      </div>
    </article>
  );
}

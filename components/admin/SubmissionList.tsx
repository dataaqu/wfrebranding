import { and, count, desc, eq, ilike, inArray, isNull, or } from "drizzle-orm";
import Link from "next/link";
import { formatPostDate } from "@/lib/blog";
import type { Kind } from "@/lib/forms";
import { db } from "@/lib/server/db";
import { adminJobs } from "@/lib/server/jobs";
import { submission } from "@/lib/server/schema";
import { KIND_KA, gaveUp, type Submission } from "@/lib/server/submissions";
import SubmissionActions from "./SubmissionActions";
import { FIELD, PRIMARY, QUIET } from "./ui";

const PER_PAGE = 30, GENERAL = "general";
const when = (d: Date) => `${formatPostDate(d.toLocaleDateString("en-CA", { timeZone: "Asia/Tbilisi" }), "ka")}, ${d.toLocaleTimeString("en-GB", { timeZone: "Asia/Tbilisi", hour: "2-digit", minute: "2-digit" })}`;
const mailNote = ({ mailError: e, ...s }: Submission & { mailError: string }) => s.mailedAt ? "ჩვენთან მეილი მოვიდა, მაგრამ კანდიდატს დადასტურება ვერ გაეგზავნა." : e === "setup" ? "მეილი ჯერ არ გაგზავნილა: გაგზავნის სერვისი დაკავშირებული არ არის." : e.includes("no recipient") ? "მეილი არ გაგზავნილა: მიმღები მითითებული არ არის (პარამეტრები)." : gaveUp({ mailError: e, ...s }) ? "მეილი ვერ გაიგზავნა და თავისით აღარ ვცდით. გაგზავნეთ ხელით." : "მეილი ვერ გაიგზავნა. რამდენიმე წუთში თავისით ისევ ვცდით.";

/** What visitors sent, newest first, with search. Used by /admin/requests and /admin/applications. */
export default async function SubmissionList({ kinds, path, query, empty }: { kinds: Kind[]; path: string; query: { q?: string | string[]; job?: string | string[]; page?: string | string[] }; empty: string }) {
  const q = String(query.q ?? "").trim().slice(0, 100), like = `%${q.replace(/[\\%_]/g, "\\$&")}%`;
  const jobs = kinds.includes("cv") ? await adminJobs() : [], byJob = jobs.length ? String(query.job ?? "").slice(0, 40) : "";
  const where = and(inArray(submission.kind, kinds), q ? or(...[submission.name, submission.email, submission.phone, submission.company, submission.position, submission.message].map((c) => ilike(c, like))) : undefined, !byJob ? undefined : byJob === GENERAL ? and(isNull(submission.jobId), eq(submission.position, "")) : eq(submission.jobId, byJob));
  const total = (await db.select({ n: count() }).from(submission).where(where))[0].n;
  const pages = Math.max(1, Math.ceil(total / PER_PAGE)), page = Math.min(Math.max(Math.trunc(Number(query.page)) || 1, 1), pages);
  const rows = await db.select().from(submission).where(where).orderBy(desc(submission.createdAt)).limit(PER_PAGE).offset((page - 1) * PER_PAGE);
  const to = (n: number) => `${path}?${new URLSearchParams({ ...(q ? { q } : {}), ...(byJob ? { job: byJob } : {}), page: String(n) })}`;
  return (
    <>
      <form className={`mt-6 flex flex-wrap gap-2 sm:flex-nowrap ${jobs.length ? "max-w-3xl" : "max-w-xl"}`} role="search"><input name="q" type="search" defaultValue={q} aria-label="ძებნა" placeholder="სახელი, ელფოსტა, ტელეფონი, ტექსტი" className={FIELD} />{jobs.length > 0 && <select key={byJob} name="job" defaultValue={byJob} aria-label="ვაკანსია" className={FIELD}><option value="">ყველა ვაკანსია</option><option value={GENERAL}>ზოგადი განაცხადი</option>{jobs.map((j) => <option key={j.id} value={j.id}>{j.title}</option>)}</select>}<button className={PRIMARY}>ძებნა</button></form>
      <p className="mt-4 text-[14px] text-[#6f6e88]">{q || byJob ? `ნაპოვნია: ${total}` : `სულ: ${total}`}</p>
      {!rows.length ? <p className="mt-4 bg-white p-8 text-[15px] text-[#4b4b66]">{q || byJob ? "ვერაფერი მოიძებნა." : empty}</p> : (
        <ul className="mt-4 divide-y divide-[#e9e7f4] bg-white">
          {rows.map((s) => (
            <li key={s.id}>
              <details className="group">
                <summary className="flex cursor-pointer list-none flex-wrap items-baseline justify-between gap-x-6 gap-y-1 px-5 py-4 outline-none hover:bg-[#fbfaff] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-500 md:px-7 [&::-webkit-details-marker]:hidden">
                  <span className="min-w-0 break-words font-semibold">{s.name}{(s.company || s.position) && <span className="ml-2 font-normal text-[#4b4b66]">{s.company || s.position}</span>}</span>
                  <span className="flex flex-wrap gap-x-4 text-[13px] text-[#6f6e88]">{s.mailError && <span className="text-[#b45309]">{s.mailedAt ? "დადასტურება არ გაგზავნილა" : "მეილი არ გაგზავნილა"}</span>}{kinds.length > 1 && <span>{KIND_KA[s.kind]}</span>}<time dateTime={s.createdAt.toISOString()}>{when(s.createdAt)}</time></span>
                </summary>
                <div className="space-y-4 px-5 pb-6 pt-1 md:px-7">
                  <dl className="grid gap-x-6 gap-y-2 text-[15px] leading-6 sm:grid-cols-[130px_minmax(0,1fr)] [&_dt]:text-[#6f6e88] [&_dd]:break-words">
                    {s.email && <><dt>ელფოსტა</dt><dd><a href={`mailto:${s.email}`} className="text-brand-600 underline underline-offset-4">{s.email}</a></dd></>}
                    {s.phone && <><dt>ტელეფონი</dt><dd><a href={`tel:${s.phone.replace(/[^\d+]/g, "")}`} className="text-brand-600 underline underline-offset-4">{s.phone}</a></dd></>}
                    {s.company && <><dt>კომპანია</dt><dd>{s.company}</dd></>}
                    {s.kind === "cv" && <><dt>პოზიცია</dt><dd>{s.position || "ზოგადი განაცხადი"}</dd></>}
                    {s.message && <><dt>ტექსტი</dt><dd className="whitespace-pre-wrap">{s.message}</dd></>}
                    <dt>საიტის ენა</dt><dd>{s.lang === "ka" ? "ქართული" : "ინგლისური"}</dd>
                  </dl>
                  {s.mailError && <p className="text-[14px] text-[#b45309]">{mailNote({ ...s, mailError: s.mailError })}</p>}
                  <div className="-mx-3 flex flex-wrap items-center">
                    {s.fileKey && <a href={`/api/admin/cv/${s.id}`} className={QUIET}>CV-ის ჩამოტვირთვა ({Math.max(1, Math.round(s.fileSize! / 1024))} KB)</a>}
                    <SubmissionActions id={s.id} canResend={!!s.mailError} />
                  </div>
                </div>
              </details>
            </li>
          ))}
        </ul>
      )}
      {pages > 1 && <nav aria-label="გვერდები" className="mt-6 flex items-center gap-4 text-[14px]">{page > 1 && <Link href={to(page - 1)} className={QUIET}>← წინა</Link>}<span>{page} / {pages}</span>{page < pages && <Link href={to(page + 1)} className={QUIET}>შემდეგი →</Link>}</nav>}
    </>
  );
}

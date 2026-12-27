import { count, isNotNull } from "drizzle-orm";
import Link from "next/link";
import { PRIMARY, QUIET } from "@/components/admin/ui";
import { formatPostDate, today } from "@/lib/blog";
import { isClosed } from "@/lib/jobs";
import { requireAdmin } from "@/lib/server/auth";
import { db } from "@/lib/server/db";
import { adminJobs } from "@/lib/server/jobs";
import { submission } from "@/lib/server/schema";

export default async function JobsAdmin() {
  await requireAdmin();
  const [jobs, sent] = await Promise.all([adminJobs(), db.select({ id: submission.jobId, n: count() }).from(submission).where(isNotNull(submission.jobId)).groupBy(submission.jobId)]);
  const cvs = new Map(sent.map((s) => [s.id, s.n])), now = today();
  return (
    <div className="max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="wf-head text-3xl">ვაკანსიები</h1>
        <Link href="/admin/jobs/new" className={PRIMARY}>ახალი ვაკანსია</Link>
      </div>
      {!jobs.length ? <p className="mt-8 bg-white p-8 text-[15px] text-[#4b4b66]">ვაკანსიები ჯერ არ არის. დაამატეთ პირველი.</p> : (
        <ul className="mt-8 divide-y divide-[#e9e7f4] bg-white">
          {jobs.map((j) => {
            const closed = isClosed(j.deadline, now), n = cvs.get(j.id);
            return (
              <li key={j.id} className="flex flex-wrap items-center">
                <Link href={`/admin/jobs/${j.id}`} className="min-w-0 flex-1 basis-64 p-4 outline-none hover:bg-[#fbfaff] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-500 md:px-6">
                  <span className="line-clamp-2 font-semibold">{j.title}</span>
                  <span className="mt-1 flex flex-wrap gap-x-4 text-[13px] text-[#6f6e88]">
                    <span className={j.status === "draft" ? "" : closed ? "text-[#b45309]" : "text-[#15803d]"}>{j.status === "draft" ? "დრაფტი" : closed ? "დახურულია, ვადა გავიდა" : "გამოქვეყნებულია"}</span>
                    <span>{j.deadline ? `ბოლო ვადა: ${formatPostDate(j.deadline, "ka")}` : "უვადო"}</span><span>{j.langs.map((l) => l.toUpperCase()).join(" · ")}</span></span>
                </Link>
                {n && <Link href={`/admin/applications?job=${j.id}`} className={`${QUIET} mx-1 md:mx-3`}>რეზიუმეები: {n}</Link>}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

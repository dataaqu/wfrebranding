import Link from "next/link";
import { notFound } from "next/navigation";
import JobEditor from "@/components/admin/JobEditor";
import { today } from "@/lib/blog";
import { EMPTY_JOB } from "@/lib/jobs";
import { requireAdmin } from "@/lib/server/auth";
import { getJob } from "@/lib/server/jobs";
import type { JobInput } from "../actions";

/** /admin/jobs/new or /admin/jobs/<id> */
export default async function EditJob({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const j = id === "new" ? null : await getJob({ id });
  if (id !== "new" && !j) notFound();
  const fields = (l: "en" | "ka") => { const t = j?.[l]; if (!t) return EMPTY_JOB; const { title, team, location, description, duties, requirements } = t; return { title, team, location, description, duties, requirements }; };
  const initial: JobInput = { id: j?.id ?? null, version: j?.updatedAt.toISOString() ?? null, status: j?.status ?? "draft", type: j?.type ?? "full", deadline: j?.deadline ?? "", en: fields("en"), ka: fields("ka") };
  return (
    <>
      <Link href="/admin/jobs" className="inline-flex min-h-11 items-center text-[14px] font-medium text-brand-600 hover:underline">← ყველა ვაკანსია</Link>
      <h1 className="wf-head mb-6 text-3xl">{j ? "ვაკანსია" : "ახალი ვაკანსია"}</h1>
      <JobEditor key={id} initial={initial} slug={j?.slug ?? ""} today={today()} />
    </>
  );
}

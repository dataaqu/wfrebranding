import "server-only";
import { and, desc, eq, gte, isNull, or, sql } from "drizzle-orm";
import { connection } from "next/server";
import { today } from "../blog";
import type { Lang } from "../i18n";
import { db } from "./db";
import { job, jobText } from "./schema";

/* Reading vacancies. One shows while it is published, its text in that language is complete, and the deadline hasn't passed. */
const open = () => and(eq(job.status, "published"), eq(jobText.ready, true), or(isNull(job.deadline), gte(job.deadline, today())));

export async function listJobs(lang: Lang) {
  await connection(); // always the current list; also keeps `next build` away from the database
  return db.select({ id: job.id, slug: job.slug, type: job.type, deadline: job.deadline, title: jobText.title, team: jobText.team, location: jobText.location, description: jobText.description })
    .from(job).innerJoin(jobText, eq(jobText.jobId, job.id)).where(and(open(), eq(jobText.lang, lang))).orderBy(desc(job.publishedAt));
}

/** A vacancy with its languages. `slug` finds published ones (closed too), `id` any. */
export async function getJob(by: { slug: string } | { id: string }) {
  await connection();
  const rows = await db.select().from(job).innerJoin(jobText, eq(jobText.jobId, job.id)).where("slug" in by ? and(eq(job.slug, by.slug), eq(job.status, "published")) : eq(job.id, by.id));
  if (!rows.length) return null;
  const text = (lang: Lang) => rows.find((r) => r.job_text.lang === lang)?.job_text;
  return { ...rows[0].job, en: text("en"), ka: text("ka") };
}

export async function jobsForSitemap() {
  await connection();
  return db.select({ slug: job.slug, updatedAt: job.updatedAt, langs: sql<Lang[]>`array_agg(${jobText.lang})` }).from(job).innerJoin(jobText, eq(jobText.jobId, job.id)).where(open()).groupBy(job.id).orderBy(desc(job.publishedAt));
}

/** Every vacancy with the name shown in the admin: Georgian if there is one. Newest first. */
export async function adminJobs() {
  const rows = await db.select({ id: job.id, status: job.status, deadline: job.deadline, lang: jobText.lang, title: jobText.title, ready: jobText.ready }).from(job).leftJoin(jobText, eq(jobText.jobId, job.id)).orderBy(desc(job.createdAt));
  return [...Map.groupBy(rows, (r) => r.id).values()].map((r) => ({ id: r[0].id, status: r[0].status, deadline: r[0].deadline, title: r.find((x) => x.lang === "ka" && x.title)?.title ?? r.find((x) => x.title)?.title ?? "უსათაურო",
    langs: (["ka", "en"] as const).filter((l) => r.some((x) => x.lang === l && x.ready)) }));
}

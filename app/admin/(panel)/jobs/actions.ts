"use server";

import { randomUUID } from "node:crypto";
import { and, eq, ne, sql } from "drizzle-orm";
import { redirect } from "next/navigation";
import { slugify } from "@/lib/article";
import { today } from "@/lib/blog";
import { LANGS } from "@/lib/i18n";
import { JOB_TYPES, jobMissing, type JobFields, type JobType } from "@/lib/jobs";
import { requireAdmin } from "@/lib/server/auth";
import { db } from "@/lib/server/db";
import { job, jobText } from "@/lib/server/schema";

export type JobInput = { id: string | null; version: string | null; status: "draft" | "published"; type: JobType; deadline: string; en: JobFields; ka: JobFields };
export type JobSaved = { error: string } | { id: string; version: string; slug: string };

class Refused extends Error {}
const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function saveJob(input: JobInput): Promise<JobSaved> {
  await requireAdmin();
  const texts = LANGS.map((lang) => {
    const f = input?.[lang] as Partial<JobFields> | undefined;
    const t = { title: str(f?.title, 200).replace(/\s+/g, " "), team: str(f?.team, 100), location: str(f?.location, 100), description: str(f?.description, 10_000), duties: str(f?.duties, 10_000), requirements: str(f?.requirements, 10_000) };
    return { ...t, lang, ready: !jobMissing(t).length, used: Object.values(t).some(Boolean) };
  });
  const title = LANGS.map((l) => texts.find((t) => t.lang === l)!.title).find(Boolean);
  if (!title) return { error: "ჯერ დასახელება დაწერეთ." };
  const type = JOB_TYPES.includes(input.type) ? input.type : "full", status = input.status === "published" ? "published" : "draft", deadline = str(input.deadline, 10) || null;
  if (deadline && (!/^\d{4}-\d\d-\d\d$/.test(deadline) || Number.isNaN(Date.parse(deadline)) || new Date(deadline).toISOString().slice(0, 10) !== deadline)) return { error: "თარიღი არასწორია." };
  if (status === "published" && !texts.some((t) => t.ready)) return { error: "გამოსაქვეყნებლად ერთი ენა მაინც შეავსეთ: დასახელება, ადგილმდებარეობა და აღწერა." };

  const id = str(input.id, 40) || randomUUID(), now = new Date();
  try {
    const slug = await db.transaction(async (tx) => {
      await tx.execute(sql`select pg_advisory_xact_lock(2)`); // one save at a time, so two vacancies can't take one address
      const old = input.id ? (await tx.select().from(job).where(eq(job.id, id)).for("update"))[0] : null;
      if (input.id && !old) throw new Refused("ეს ვაკანსია წაშლილია.");
      if (old && old.updatedAt.toISOString() !== input.version) throw new Refused("ვაკანსია ამასობაში სხვა ადგილიდან შეიცვალა. დააკოპირეთ თქვენი ცვლილება და გვერდი განაახლეთ.");
      if (status === "published" && old?.status !== "published" && deadline && deadline < today()) throw new Refused("ბოლო ვადა უკვე გასულია. შეცვალეთ თარიღი.");
      // the address follows the title until the first publication, then stays: people may have shared it
      let slug = old?.publishedAt ? old.slug : slugify(title) || "vacancy";
      if (!old?.publishedAt) for (let n = 2, base = slug.slice(0, 76); (await tx.select({ id: job.id }).from(job).where(and(eq(job.slug, slug), ne(job.id, id)))).length; n++) slug = `${base}-${n}`;
      const row = { slug, status, type, deadline, updatedAt: now, publishedAt: old?.publishedAt ?? (status === "published" ? now : null) } as const;
      if (old) await tx.update(job).set(row).where(eq(job.id, id)); else await tx.insert(job).values({ ...row, id, createdAt: now });
      for (const { used, ...t } of texts) {
        if (used) await tx.insert(jobText).values({ ...t, jobId: id }).onConflictDoUpdate({ target: [jobText.jobId, jobText.lang], set: t });
        else await tx.delete(jobText).where(and(eq(jobText.jobId, id), eq(jobText.lang, t.lang)));
      }
      return slug;
    });
    return { id, version: now.toISOString(), slug };
  } catch (e) {
    if (e instanceof Refused) return { error: e.message };
    throw e;
  }
}

/** The CVs sent for it stay, with its name, until their own storage time ends. */
export async function deleteJob(id: string) {
  await requireAdmin();
  await db.delete(job).where(eq(job.id, String(id)));
  redirect("/admin/jobs");
}

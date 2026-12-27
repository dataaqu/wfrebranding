import "server-only";
import { randomUUID } from "node:crypto";
import { and, count, eq, inArray, isNull, lt, or, sql } from "drizzle-orm";
import type { Kind } from "../forms";
import { db } from "./db";
import { deleteFiles, getFile, putFile } from "./files";
import { canMailAnyone, layout, mailReady, sendMail } from "./mail";
import { sweepMedia } from "./media";
import { logError } from "./request";
import { rateLimit, submission } from "./schema";
import { getFormSettings, type FormSettings } from "./settings";

/* What visitors send: stored first, emailed after. An email that fails is tried again by housekeeping(). */
export type Submission = typeof submission.$inferSelect;
export type NewSubmission = Pick<Submission, "kind" | "lang" | "name" | "email" | "phone" | "company" | "position" | "message"> & { jobId?: string };
export const KIND_KA: Record<Kind, string> = { cv: "რეზიუმე", quote: "შეთავაზების მოთხოვნა", chat: "შეტყობინება ჩატიდან" };

/** Ten forms from one address in ten minutes; the address itself is forgotten within a day. */
const WINDOW = 10 * 60_000, MAX = 10;
export async function tooMany(ip: string) {
  const now = Date.now(), fresh = sql`${rateLimit.lastRequest} < ${now - WINDOW}`;
  const [r] = await db.insert(rateLimit).values({ id: randomUUID(), key: `form|${ip}`, count: 1, lastRequest: now })
    .onConflictDoUpdate({ target: rateLimit.key, set: { count: sql`case when ${fresh} then 1 else ${rateLimit.count} + 1 end`, lastRequest: sql`case when ${fresh} then ${now} else ${rateLimit.lastRequest} end` } }).returning({ n: rateLimit.count });
  return r.n > MAX;
}

const TYPES: Record<string, string> = { pdf: "application/pdf", doc: "application/msword", docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" };
/** pdf / doc / docx by the file's name AND its first bytes; null for anything else. */
export function cvType(name: string, b: Buffer) {
  const ext = /\.(pdf|docx?)$/i.exec(name)?.[1].toLowerCase();
  const real = b.subarray(0, 1024).includes("%PDF-") ? "pdf" : b.subarray(0, 4).equals(Buffer.from("504b0304", "hex")) ? "docx" : b.subarray(0, 8).equals(Buffer.from("d0cf11e0a1b11ae1", "hex")) ? "doc" : null;
  return ext && ext === real ? ext : null;
}
export const cvContentType = (key: string) => TYPES[key.split(".").pop()!] ?? "application/octet-stream";

export async function saveSubmission(data: NewSubmission, file?: { name: string; ext: string; body: Buffer }) {
  const id = randomUUID(), fileKey = file ? `cv/${id}.${file.ext}` : null;
  try {
    await db.transaction(async (tx) => {
      await tx.insert(submission).values({ ...data, id, fileKey, fileName: file?.name, fileSize: file?.body.length });
      if (file) await putFile(fileKey!, file.body, TYPES[file.ext]); // fails: no row either, and the visitor is told
    });
  } catch (e) {
    if (fileKey) await deleteFiles([fileKey]).catch(() => {});
    throw e;
  }
  return id;
}

/** Emails one submission: to us, and to a CV's sender. Safe to call again: while one call is sending (it holds the row
    for three minutes, longer than its emails can take) another does nothing. `now`: don't wait for the planned retry. */
export async function deliver(id: string, now = false) {
  const mine = new Date(Date.now() + 180_000);
  const [s] = await db.update(submission).set({ sendingUntil: mine, ...(now ? { tries: 0 } : {}) })
    .where(and(eq(submission.id, id), or(isNull(submission.sendingUntil), lt(submission.sendingUntil, sql`now()`)), now ? undefined : or(isNull(submission.nextTry), lt(submission.nextTry, sql`now()`)))).returning();
  if (!s) return;
  const done: Partial<Submission> = {}, errors: string[] = [];
  const attempt = async (act: () => Promise<void>) => { try { await act(); } catch (e) { errors.push((e as { cause?: unknown }).cause && !(e instanceof TypeError) ? "internal error" : (e as Error).message); } };
  const setUp = mailReady();
  if (!setUp) errors.push("setup");
  else {
    if (!s.mailedAt) await attempt(async () => {
      const to = (await getFormSettings()).to[s.kind];
      if (!to.length) throw new Error("no recipient");
      const file = s.fileKey ? await getFile(s.fileKey) : null;
      if (s.fileKey && !file) throw new Error("the CV file is missing");
      const mail = await layout({ art: s.kind, lang: "ka", title: KIND_KA[s.kind], heading: s.name, message: s.message, file: file ? s.fileName! : undefined,
        rows: [{ label: "პოზიცია", value: s.kind === "cv" ? s.position || "ზოგადი განაცხადი" : "" }, { label: "კომპანია", value: s.company }, { label: "ტელეფონი", value: s.phone, href: `tel:${s.phone.replace(/[^\d+]/g, "")}` }, { label: "ელფოსტა", value: s.email, href: `mailto:${s.email}` }].filter((r) => r.value) });
      if (file) mail.attachments.push({ filename: s.fileName!, content: Buffer.from(await new Response(file).arrayBuffer()).toString("base64") });
      await sendMail(`${s.id}-us`, { ...mail, to, replyTo: s.email || undefined, subject: `${KIND_KA[s.kind]}: ${s.name}` });
      done.mailedAt = new Date();
    });
    // nothing the visitor typed goes into this one: anybody can enter somebody else's address
    if (s.kind === "cv" && !s.confirmedAt && canMailAnyone()) await attempt(async () => {
      const ka = s.lang === "ka";
      const mail = await layout({ art: ka ? "thanks-ka" : "thanks-en", lang: ka ? "ka" : "en", title: ka ? "შენი რეზიუმე მივიღეთ" : "We’ve received your CV", message: ka ? "გმადლობთ დაინტერესებისთვის. ჩვენი გუნდი გადახედავს შენს რეზიუმეს და შესაფერისი შესაძლებლობის გამოჩენისას დაგიკავშირდება." : "Thank you for your interest in WEFORWARD. Our team will review your CV and get in touch if there’s a suitable opportunity." });
      await sendMail(`${s.id}-applicant`, { ...mail, to: [s.email], subject: ka ? "შენი რეზიუმე მივიღეთ - WEFORWARD" : "We’ve received your CV - WEFORWARD" });
      done.confirmedAt = new Date();
    });
  }
  const tries = s.tries + (setUp && errors.length ? 1 : 0);
  await db.update(submission).set({ ...done, tries, sendingUntil: null, mailError: errors.join("; ") || null, nextTry: errors.length ? sql`now() + ${`${setUp ? Math.min(5 * 2 ** (tries - 1), 360) : 10} minutes`}::interval` : null }).where(and(eq(submission.id, id), eq(submission.sendingUntil, mine)));
}

/** Deletes submissions with their files: files first, so nothing personal is left behind without a row pointing to it. */
export async function removeSubmissions(ids: string[]) {
  await db.transaction(async (tx) => {
    const rows = await tx.select({ id: submission.id, fileKey: submission.fileKey }).from(submission).where(inArray(submission.id, ids)).orderBy(submission.id).for("update");
    if (!rows.length) return;
    const files = rows.flatMap((r) => r.fileKey ?? []);
    if (files.length) await deleteFiles(files);
    await tx.delete(submission).where(inArray(submission.id, rows.map((r) => r.id)));
  });
}

const expired = (months: FormSettings["months"]) => or(
  and(eq(submission.kind, "cv"), sql`${submission.createdAt} < now() - make_interval(months => ${months.cv})`),
  and(inArray(submission.kind, ["quote", "chat"]), sql`${submission.createdAt} < now() - make_interval(months => ${months.requests})`));
export const countExpired = async (months: FormSettings["months"]) => (await db.select({ n: count() }).from(submission).where(expired(months)))[0].n;

/** After this many tries, or three days, only the button in the admin sends it. */
const MAX_TRIES = 8;
export const gaveUp = (s: Submission) => s.tries >= MAX_TRIES || Date.now() - s.createdAt.getTime() > 3 * 86_400_000;

/** Runs every few minutes (instrumentation.ts): unsent emails, the end of the storage time, leftovers. */
export async function housekeeping() {
  const step = async (name: string, act: () => Promise<unknown>) => { try { await act(); } catch (e) { logError(`housekeeping: ${name}`, e); } };
  await step("emails", async () => {
    const waiting = await db.select({ id: submission.id }).from(submission).where(and(
      or(isNull(submission.mailedAt), canMailAnyone() ? and(eq(submission.kind, "cv"), isNull(submission.confirmedAt)) : undefined),
      lt(submission.tries, MAX_TRIES), sql`${submission.createdAt} > now() - interval '3 days'`, or(isNull(submission.nextTry), lt(submission.nextTry, sql`now()`)))).limit(20);
    for (const { id } of waiting) await deliver(id);
  });
  await step("storage time", async () => {
    const old = await db.select({ id: submission.id }).from(submission).where(expired((await getFormSettings()).months)).limit(500);
    if (old.length) await removeSubmissions(old.map((o) => o.id));
  });
  await step("addresses", () => db.delete(rateLimit).where(and(sql`${rateLimit.key} like 'form|%'`, lt(rateLimit.lastRequest, Date.now() - 86_400_000))));
  await step("photos", () => sweepMedia());
}

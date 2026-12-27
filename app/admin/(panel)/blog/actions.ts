"use server";

import { randomUUID } from "node:crypto";
import { and, eq, inArray, sql } from "drizzle-orm";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { cleanDoc, docPhotos, isSlug, missing, slugify, type LangFields } from "@/lib/article";
import { today } from "@/lib/blog";
import { LANGS } from "@/lib/i18n";
import { requireAdmin } from "@/lib/server/auth";
import { db } from "@/lib/server/db";
import { sweepMedia } from "@/lib/server/media";
import { media, post, postOldSlug, postText } from "@/lib/server/schema";

export type PostInput = { id: string | null; version: string | null; status: "draft" | "published"; slug: string; date: string; coverId: string | null; shareId: string | null; en: LangFields; ka: LangFields };
export type SaveResult = { error: string } | { id: string; version: string; slug: string };

class Refused extends Error {}
const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const idOrNull = (v: unknown) => (typeof v === "string" && v ? v : null);

export async function savePost(input: PostInput): Promise<SaveResult> {
  await requireAdmin();
  const texts = LANGS.map((lang) => {
    const f = input?.[lang] as Partial<LangFields> | undefined;
    const t = { title: str(f?.title, 200), excerpt: str(f?.excerpt, 400), tag: str(f?.tag, 60), body: cleanDoc(f?.body), coverAlt: str(f?.coverAlt, 200), seoTitle: str(f?.seoTitle, 120), seoDescription: str(f?.seoDescription, 320) };
    return { ...t, lang, ready: !missing(t).length, used: Object.values(t).some((v) => (typeof v === "string" ? v : v.content?.length)) };
  });
  const title = (texts.find((t) => t.lang === "en")!.title || texts.find((t) => t.lang === "ka")!.title);
  if (!title) return { error: "ჯერ სათაური დაწერეთ." };
  const slug = str(input.slug, 200) || slugify(title) || `post-${randomUUID().slice(0, 8)}`;
  if (!isSlug(slug)) return { error: "ბმულში მხოლოდ პატარა ლათინური ასოები, ციფრები და მათ შორის დეფისი შეიძლება." };
  const date = str(input.date, 10);
  if (!/^\d{4}-\d\d-\d\d$/.test(date) || Number.isNaN(Date.parse(date)) || new Date(date).toISOString().slice(0, 10) !== date) return { error: "თარიღი არასწორია." };
  if (date > today()) return { error: "თარიღი მომავალში ვერ იქნება." };
  const status = input.status === "published" ? "published" : "draft";
  const coverId = idOrNull(input.coverId), shareId = idOrNull(input.shareId);
  if (status === "published") {
    if (!texts.some((t) => t.ready)) return { error: "გამოსაქვეყნებლად ერთი ენა მაინც ბოლომდე შეავსეთ: სათაური, მოკლე აღწერა, კატეგორია და ტექსტი." };
    if (!coverId) return { error: "გამოსაქვეყნებლად მთავარი ფოტოა საჭირო." };
  }

  const id = idOrNull(input.id) ?? randomUUID(), now = new Date();
  try {
    await db.transaction(async (tx) => {
      await tx.execute(sql`select pg_advisory_xact_lock(1)`); // one save at a time, so two articles can't take one address
      const photos = [...new Set([coverId, shareId, ...texts.flatMap((t) => docPhotos(t.body))].filter((p) => p !== null))];
      const there = photos.length ? await tx.select({ id: media.id }).from(media).where(inArray(media.id, photos)).orderBy(media.id).for("key share") : [];
      if (there.length < photos.length) throw new Refused("ერთ-ერთი ფოტო უკვე წაშლილია. ატვირთეთ თავიდან.");
      const taken = (await tx.select({ postId: postOldSlug.postId }).from(postOldSlug).where(eq(postOldSlug.slug, slug)))[0];
      if (taken && taken.postId !== id) throw new Refused("ეს ბმული სხვა სტატიის ძველი მისამართია. აირჩიეთ სხვა.");
      if (input.id) {
        const old = (await tx.select().from(post).where(eq(post.id, id)).for("update"))[0];
        if (!old) throw new Refused("ეს სტატია წაშლილია.");
        if (old.updatedAt.toISOString() !== input.version) throw new Refused("სტატია ამასობაში სხვა ადგილიდან შეიცვალა. დააკოპირეთ თქვენი ცვლილება და გვერდი განაახლეთ.");
        await tx.update(post).set({ slug, status, date, coverId, shareId, updatedAt: now, publishedAt: old.publishedAt ?? (status === "published" ? now : null) }).where(eq(post.id, id));
        if (old.slug !== slug) {
          if (taken) await tx.delete(postOldSlug).where(eq(postOldSlug.slug, slug)); // back to an earlier address
          if (old.publishedAt) await tx.insert(postOldSlug).values({ slug: old.slug, postId: id });
        }
      } else await tx.insert(post).values({ id, slug, status, date, coverId, shareId, createdAt: now, updatedAt: now, publishedAt: status === "published" ? now : null });
      for (const { used, ...t } of texts) {
        if (used) await tx.insert(postText).values({ ...t, postId: id }).onConflictDoUpdate({ target: [postText.postId, postText.lang], set: t });
        else await tx.delete(postText).where(and(eq(postText.postId, id), eq(postText.lang, t.lang)));
      }
    });
  } catch (e) {
    if (e instanceof Refused) return { error: e.message };
    const code = (e as { cause?: { code?: string } }).cause?.code;
    if (code === "23505") return { error: "ეს ბმული სხვა სტატიას უკვე აქვს. შეცვალეთ." };
    throw e;
  }
  after(() => sweepMedia().catch((e) => console.error("photo cleanup", e)));
  return { id, version: now.toISOString(), slug };
}

export async function deletePost(id: string) {
  await requireAdmin();
  const rows = await db.select().from(post).leftJoin(postText, eq(postText.postId, post.id)).where(eq(post.id, id));
  const photos = new Set<string>();
  for (const r of rows) {
    for (const p of [r.post.coverId, r.post.shareId]) if (p) photos.add(p);
    if (r.post_text) docPhotos(r.post_text.body).forEach((p) => photos.add(p));
  }
  await db.delete(post).where(eq(post.id, id));
  after(() => sweepMedia([...photos]).catch((e) => console.error("photo cleanup", e)));
  redirect("/admin/blog");
}

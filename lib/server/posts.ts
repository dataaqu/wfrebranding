import "server-only";
import { and, count, desc, eq, ne, sql } from "drizzle-orm";
import { connection } from "next/server";
import type { Lang } from "../i18n";
import { db } from "./db";
import { post, postOldSlug, postText } from "./schema";

/* Reading published articles. A language shows only when its text is complete (post_text.ready). */
const CARD = { slug: post.slug, title: postText.title, excerpt: postText.excerpt, date: post.date, tag: postText.tag, cover: post.coverId, coverAlt: postText.coverAlt };
const live = (lang: Lang) => and(eq(post.status, "published"), eq(postText.lang, lang), eq(postText.ready, true));
const newest = [desc(post.date), desc(post.createdAt)];

export async function listPosts(lang: Lang, limit: number, offset = 0) {
  await connection(); // always the current list; also keeps `next build` away from the database
  return db.select(CARD).from(post).innerJoin(postText, eq(postText.postId, post.id)).where(live(lang)).orderBy(...newest).limit(limit).offset(offset);
}
export async function countPosts(lang: Lang) {
  await connection();
  return (await db.select({ n: count() }).from(post).innerJoin(postText, eq(postText.postId, post.id)).where(live(lang)))[0].n;
}

/** An article with all its languages. `slug` finds published ones only; `id` (admin preview) finds drafts too. */
export async function getPost(by: { slug: string } | { id: string }) {
  await connection();
  const rows = await db.select().from(post).innerJoin(postText, eq(postText.postId, post.id))
    .where("slug" in by ? and(eq(post.slug, by.slug), eq(post.status, "published")) : eq(post.id, by.id));
  if (!rows.length) return null;
  const text = (lang: Lang) => rows.find((r) => r.post_text.lang === lang)?.post_text;
  return { ...rows[0].post, en: text("en"), ka: text("ka") };
}
export type FullPost = NonNullable<Awaited<ReturnType<typeof getPost>>>;

/** The current address of a published article that used to live at `slug`. */
export async function movedTo(slug: string) {
  return (await db.select({ slug: post.slug }).from(postOldSlug).innerJoin(post, eq(post.id, postOldSlug.postId)).where(and(eq(postOldSlug.slug, slug), eq(post.status, "published"))))[0]?.slug;
}

/** Three more to read: same category first, then the newest. */
export function relatedPosts(lang: Lang, id: string, tag: string) {
  return db.select(CARD).from(post).innerJoin(postText, eq(postText.postId, post.id)).where(and(live(lang), ne(post.id, id)))
    .orderBy(desc(sql`lower(${postText.tag}) = lower(${tag})`), ...newest).limit(3);
}

export async function postsForSitemap() {
  await connection();
  return db.select({ slug: post.slug, updatedAt: post.updatedAt, langs: sql<Lang[]>`array_agg(${postText.lang})` }).from(post).innerJoin(postText, eq(postText.postId, post.id))
    .where(and(eq(post.status, "published"), eq(postText.ready, true))).groupBy(post.id).orderBy(desc(post.date));
}

import Link from "next/link";
import { notFound } from "next/navigation";
import PostEditor from "@/components/admin/PostEditor";
import { EMPTY_FIELDS } from "@/lib/article";
import { today } from "@/lib/blog";
import { requireAdmin } from "@/lib/server/auth";
import { db } from "@/lib/server/db";
import { getPost } from "@/lib/server/posts";
import { postText } from "@/lib/server/schema";
import type { PostInput } from "../actions";

/** /admin/blog/new or /admin/blog/<id> */
export default async function EditPost({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const p = id === "new" ? null : await getPost({ id });
  if (id !== "new" && !p) notFound();
  const used = await db.selectDistinct({ lang: postText.lang, tag: postText.tag }).from(postText).orderBy(postText.tag);
  const tags = (l: "en" | "ka") => used.filter((u) => u.lang === l && u.tag).map((u) => u.tag);
  const fields = (l: "en" | "ka") => { const t = p?.[l]; if (!t) return EMPTY_FIELDS; const { title, excerpt, tag, body, coverAlt, seoTitle, seoDescription } = t; return { title, excerpt, tag, body, coverAlt, seoTitle, seoDescription }; };
  const initial: PostInput = { id: p?.id ?? null, version: p?.updatedAt.toISOString() ?? null, status: p?.status ?? "draft", slug: p?.slug ?? "", date: p?.date ?? today(), coverId: p?.coverId ?? null, shareId: p?.shareId ?? null, en: fields("en"), ka: fields("ka") };
  return (
    <>
      <Link href="/admin/blog" className="inline-flex min-h-11 items-center text-[14px] font-medium text-brand-600 hover:underline">← ყველა სტატია</Link>
      <h1 className="wf-head mb-6 text-3xl">{p ? "სტატია" : "ახალი სტატია"}</h1>
      <PostEditor key={id} initial={initial} tags={{ en: tags("en"), ka: tags("ka") }} maxDate={today()} />
    </>
  );
}

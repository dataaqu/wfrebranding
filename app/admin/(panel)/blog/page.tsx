import { desc, eq } from "drizzle-orm";
import Link from "next/link";
import { PRIMARY } from "@/components/admin/ui";
import { formatPostDate, mediaSrc } from "@/lib/blog";
import { requireAdmin } from "@/lib/server/auth";
import { db } from "@/lib/server/db";
import { post, postText } from "@/lib/server/schema";

export default async function BlogAdmin() {
  await requireAdmin();
  const rows = await db.select({ id: post.id, status: post.status, date: post.date, cover: post.coverId, lang: postText.lang, title: postText.title, ready: postText.ready })
    .from(post).leftJoin(postText, eq(postText.postId, post.id)).orderBy(desc(post.date), desc(post.createdAt));
  const posts = [...Map.groupBy(rows, (r) => r.id).values()].map((r) => ({ ...r[0], title: r.find((x) => x.lang === "ka" && x.title)?.title ?? r.find((x) => x.title)?.title ?? "უსათაურო", langs: r.filter((x) => x.ready).map((x) => (x.lang === "ka" ? "KA" : "EN")).sort().reverse() }));
  return (
    <div className="max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="wf-head text-3xl">ბლოგი</h1>
        <Link href="/admin/blog/new" className={PRIMARY}>ახალი სტატია</Link>
      </div>
      {!posts.length ? <p className="mt-8 bg-white p-8 text-[15px] text-[#4b4b66]">სტატიები ჯერ არ არის. დაწერეთ პირველი.</p> : (
        <ul className="mt-8 divide-y divide-[#e9e7f4] bg-white">
          {posts.map((p) => (
            <li key={p.id}>
              <Link href={`/admin/blog/${p.id}`} className="flex items-center gap-4 p-4 outline-none hover:bg-[#fbfaff] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-500 md:gap-6">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {p.cover ? <img src={mediaSrc(p.cover, 640)} alt="" className="h-14 w-20 shrink-0 object-cover" /> : <span className="h-14 w-20 shrink-0 bg-[#f3f2fd]" />}
                <span className="min-w-0 flex-1"><span className="line-clamp-2 font-semibold">{p.title}</span>
                  <span className="mt-1 flex flex-wrap gap-x-4 text-[13px] text-[#6f6e88]"><span className={p.status === "published" ? "text-[#15803d]" : ""}>{p.status === "published" ? "გამოქვეყნებულია" : "დრაფტი"}</span><span>{formatPostDate(p.date, "ka")}</span><span>{p.langs.join(" · ")}</span></span></span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

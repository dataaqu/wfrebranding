import type { Metadata } from "next";
import { alternates } from "@/lib/i18n";
import SubPage from "@/components/sections/SubPage";
import PageIntro from "@/components/sections/PageIntro";
import { Pagination, PostsGrid } from "@/components/sections/BlogPosts";
import { POSTS, POSTS_PER_PAGE } from "@/lib/blog";
import EmptyState from "@/components/sections/EmptyState";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return {
    title: lang === "ka" ? "ბლოგი - WEFORWARD" : "Blog - WEFORWARD",
    alternates: alternates("/blog", lang),
    description: lang === "ka" ? "სიახლეები, გზამკვლევები და განახლებები WEFORWARD-ის გუნდისგან." : "News, guides and updates from the WEFORWARD team.",
  };
}

// Posts from lib/blog.ts, nine per page; ?page=n picks the page (out-of-range values clamp). No posts yet: an empty-state panel.
export default async function BlogPage({ params, searchParams }: { params: Promise<{ lang: string }>; searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const ka = (await params).lang === "ka";
  const pages = Math.max(1, Math.ceil(POSTS.length / POSTS_PER_PAGE));
  const raw = Number((await searchParams).page);
  const page = Number.isInteger(raw) ? Math.min(Math.max(raw, 1), pages) : 1;
  const posts = POSTS.slice((page - 1) * POSTS_PER_PAGE, page * POSTS_PER_PAGE);
  return (
    <SubPage>
      <PageIntro title={ka ? "ბლოგი" : "Blog"} text={ka ? "ლოგისტიკური სიახლეები, პრაქტიკული გზამკვლევები და განახლებები WEFORWARD-ის გუნდისგან. გაეცანით გადაზიდვის ვარიანტებს, საბაჟოსთვის მომზადებას და დეტალებს, რომლებიც შემდეგი გადაზიდვის დაგეგმვაში დაგეხმარებათ." : "Logistics news, practical shipping guides and updates from the WEFORWARD team. Explore freight options, customs preparation and the details that can help you plan your next shipment."} />
      {!posts.length ? (
        <EmptyState
          title={ka ? "პოსტები ჯერ არ არის" : "No posts yet"}
          text={ka ? "პირველ სტატიებს ვამზადებთ. მალე აქ გამოჩნდება ლოგისტიკური სიახლეები და პრაქტიკული გზამკვლევები." : "We’re preparing our first articles. Logistics news and practical shipping guides will appear here soon."}
          cta={{ label: ka ? "დაგვიკავშირდით" : "Get in Touch", href: "/contact" }}
        />
      ) : (
      <section aria-label={ka ? "პოსტები" : "Posts"} className="bg-white pb-20 md:pb-28">
        <div className="mx-auto max-w-[1600px] px-6 md:px-10 lg:px-16">
          <PostsGrid posts={posts} />
          <Pagination page={page} pages={pages} />
        </div>
      </section>
      )}
    </SubPage>
  );
}

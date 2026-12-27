import type { Metadata } from "next";
import { alternates, localize, type Lang } from "@/lib/i18n";
import SubPage from "@/components/sections/SubPage";
import PageIntro from "@/components/sections/PageIntro";
import { Pagination, PostsGrid } from "@/components/sections/BlogPosts";
import { POSTS_PER_PAGE } from "@/lib/blog";
import { countPosts, listPosts } from "@/lib/server/posts";
import EmptyState from "@/components/sections/EmptyState";

type Props = { params: Promise<{ lang: Lang }>; searchParams: Promise<{ [key: string]: string | string[] | undefined }> };
async function paging({ params, searchParams }: Props) {
  const { lang } = await params;
  const pages = Math.max(1, Math.ceil(await countPosts(lang) / POSTS_PER_PAGE));
  const raw = Number((await searchParams).page);
  return { lang, pages, page: Number.isInteger(raw) ? Math.min(Math.max(raw, 1), pages) : 1 };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { lang, page } = await paging(props);
  return {
    title: lang === "ka" ? "ბლოგი - WEFORWARD" : "Blog - WEFORWARD",
    alternates: page === 1 ? alternates("/blog", lang) : { canonical: localize(`/blog?page=${page}`, lang) },
    description: lang === "ka" ? "სიახლეები, გზამკვლევები და განახლებები WEFORWARD-ის გუნდისგან." : "News, guides and updates from the WEFORWARD team.",
  };
}

// Published posts, nine per page; ?page=n picks the page (out-of-range values clamp). No posts yet: an empty-state panel.
export default async function BlogPage(props: Props) {
  const { lang, page, pages } = await paging(props), ka = lang === "ka";
  const posts = await listPosts(lang, POSTS_PER_PAGE, (page - 1) * POSTS_PER_PAGE);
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

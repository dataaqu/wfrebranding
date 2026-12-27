import { Fragment } from "react";
import { MEDIA_SRC, type DocNode } from "@/lib/article";
import { formatPostDate, mediaSet, mediaSrc, type Post } from "@/lib/blog";
import { localize, stripLang, type Lang } from "@/lib/i18n";
import type { FullPost } from "@/lib/server/posts";
import { PostsGrid } from "./BlogPosts";
import SubPage from "./SubPage";

/* One article: heading, photo, text, similar articles. Also shown as the admin's preview. */

// chamfer() is a client function; this file renders on the server
const CUT = { clipPath: "polygon(0 0, calc(100% - 32px) 0, 100% 32px, 100% 100%, 0 100%)" };

function Text({ n, lang }: { n: DocNode; lang: Lang }) {
  let out: React.ReactNode = n.text;
  for (const m of n.marks ?? []) {
    if (m.type === "bold") out = <strong>{out}</strong>;
    else if (m.type === "italic") out = <em>{out}</em>;
    else if (m.attrs) {
      const href = m.attrs.href, own = /^[/#]/.test(href);
      out = <a href={href.startsWith("/") ? localize(stripLang(href), lang) : href} {...(own || !/^http/i.test(href) ? {} : { target: "_blank", rel: "noopener" })}>{out}</a>;
    }
  }
  return out;
}
function Nodes({ nodes = [], lang }: { nodes?: DocNode[]; lang: Lang }) {
  return nodes.map((n, i) => {
    const kids = <Nodes nodes={n.content} lang={lang} />;
    switch (n.type) {
      case "text": return <Text key={i} n={n} lang={lang} />;
      case "paragraph": return <p key={i}>{kids}</p>;
      case "heading": return n.attrs?.level === 3 ? <h3 key={i}>{kids}</h3> : <h2 key={i}>{kids}</h2>;
      case "bulletList": return <ul key={i}>{kids}</ul>;
      case "orderedList": return <ol key={i}>{kids}</ol>;
      case "listItem": return <li key={i}>{kids}</li>;
      case "blockquote": return <blockquote key={i}>{kids}</blockquote>;
      case "horizontalRule": return <hr key={i} />;
      case "hardBreak": return <br key={i} />;
      case "image": {
        const id = MEDIA_SRC.exec(String(n.attrs?.src))?.[1];
        // eslint-disable-next-line @next/next/no-img-element
        return id ? <img key={i} src={mediaSrc(id)} srcSet={mediaSet(id)} sizes="(max-width: 800px) 100vw, 760px" alt={String(n.attrs?.alt ?? "")} width={n.attrs?.width ?? undefined} height={n.attrs?.height ?? undefined} loading="lazy" decoding="async" /> : null;
      }
      default: return <Fragment key={i}>{kids}</Fragment>;
    }
  });
}

export default function Article({ post, lang, related }: { post: FullPost; lang: Lang; related: Post[] }) {
  const t = post[lang]!, ka = lang === "ka";
  return (
    <SubPage>
      <article className="mx-auto max-w-[1600px] px-6 pb-20 pt-2 md:px-10 md:pb-28 lg:px-16">
        <header>
          <a href={localize("/blog", lang)} className="wf-sub inline-flex min-h-11 items-center gap-2 text-[13px] font-bold text-brand-500 hover:text-brand-600">
            <svg viewBox="0 0 24 24" className="h-4 w-4 rotate-180" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>{ka ? "ბლოგი" : "Blog"}
          </a>
          <h1 className="wf-head mt-4 max-w-5xl break-words text-3xl leading-[1.15] md:text-5xl lg:text-6xl">{t.title}</h1>
          <p className="mt-6 max-w-3xl text-lg leading-8 text-[#4b4b66]">{t.excerpt}</p>
          <p className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-[#6f6e88]">
            <span className="wf-sub flex items-center gap-1.5 font-bold text-brand-500"><span aria-hidden="true" className="h-1.5 w-1.5 bg-brand-500" />{t.tag}</span>
            <time dateTime={post.date}>{formatPostDate(post.date, lang)}</time>
          </p>
        </header>
        {post.coverId && (
          <div className="mt-10 aspect-[16/10] w-full overflow-hidden bg-[#0b0b1f] md:aspect-[21/9]" style={CUT}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={mediaSrc(post.coverId, 2000)} srcSet={mediaSet(post.coverId)} sizes="(max-width: 1600px) 100vw, 1472px" alt={t.coverAlt} fetchPriority="high" className="h-full w-full object-cover" />
          </div>
        )}
        <div className="wf-article mx-auto mt-12 max-w-[760px] md:mt-16"><Nodes nodes={t.body.content} lang={lang} /></div>
      </article>
      {related.length > 0 && (
        <section aria-labelledby="related" className="bg-[#f8f7ff] py-16 md:py-24">
          <div className="mx-auto max-w-[1600px] px-6 md:px-10 lg:px-16">
            <h2 id="related" className="wf-head mb-10 text-3xl md:text-4xl">{ka ? "მსგავსი სტატიები" : "Related articles"}</h2>
            <PostsGrid posts={related} />
          </div>
        </section>
      )}
    </SubPage>
  );
}

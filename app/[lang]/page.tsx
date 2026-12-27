import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { POSTS_ON_HOME } from "@/lib/blog";
import { alternates, type Lang } from "@/lib/i18n";
import { listPosts } from "@/lib/server/posts";
import { BrandFonts, Intro } from "@/components/brand/design-system";
import Hero from "@/components/sections/Hero";
import Facts from "@/components/sections/Facts";
import Stats from "@/components/sections/Stats";
import Services from "@/components/sections/Services";
import Network from "@/components/sections/Network";
import Footer from "@/components/sections/Footer";
import Routes from "@/components/sections/Routes";
import BlogPreview from "@/components/sections/BlogPosts";

// The route explorer mirrors its selection in the query string (?route=…) so a view can be shared;
// canonical tells search engines every such URL is this one page.
export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return lang === "ka"
    ? { title: "WEFORWARD - შენ უკვეთავ. ჩვენ ჩამოგვაქვს.", description: "საჰაერო, საზღვაო, სარკინიგზო და საავტომობილო გადაზიდვები და საბაჟო მომსახურება, საქართველოდან მსოფლიოში.", alternates: alternates("/", lang) }
    : { alternates: alternates("/", lang) };
}

export default async function Page({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params;
  // the blog never takes the home page down with it: without the database the section is simply left out
  const posts = await listPosts(lang, POSTS_ON_HOME).catch((e) => { unstable_rethrow(e); console.error("home posts", e); return []; });
  return <main id="main" className="font-sans antialiased" style={{ background: "#ffffff", color: "#04042b" }}>
    <BrandFonts /><Intro />
    <Hero />
    <Facts />
    <Stats />
    <Network />
    <Services />
    <Routes />
    <BlogPreview posts={posts} />
    <Footer />
  </main>;
}

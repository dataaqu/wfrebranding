/* Blog posts, newest first. Empty until the real posts (or a CMS) are connected: the home section hides
   and /blog shows a "no posts yet" panel while the list is empty. */

export type Post = { slug: string; title: string; excerpt: string; date: string; tag: string; image: string };

export const POSTS: Post[] = [];

export const POSTS_PER_PAGE = 9;

// Georgian dates are spelled out by hand: Node's ICU and the browser's can disagree on "ka", which breaks hydration
const MONTHS_KA = ["იანვარი", "თებერვალი", "მარტი", "აპრილი", "მაისი", "ივნისი", "ივლისი", "აგვისტო", "სექტემბერი", "ოქტომბერი", "ნოემბერი", "დეკემბერი"];
export const formatPostDate = (iso: string, lang: "en" | "ka" = "en") => {
  if (lang === "ka") { const [y, m, d] = iso.split("-").map(Number); return `${d} ${MONTHS_KA[m - 1]}, ${y}`; }
  return new Date(iso + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
};

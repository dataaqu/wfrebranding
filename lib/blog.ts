/* What the blog's cards need (the posts themselves are in the database: lib/server/posts.ts). */

/** `cover` is a photo id: see mediaSrc. */
export type Post = { slug: string; title: string; excerpt: string; date: string; tag: string; cover: string | null; coverAlt: string };

export const POSTS_PER_PAGE = 9;
export const POSTS_ON_HOME = 4;

export const mediaSrc = (id: string, size: 640 | 1280 | 2000 = 1280) => `/media/${id}-${size}.webp`;
export const mediaSet = (id: string) => ([640, 1280, 2000] as const).map((w) => `${mediaSrc(id, w)} ${w}w`).join(", ");

/** Today in Tbilisi, YYYY-MM-DD. */
export const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Tbilisi" });

// Georgian dates are spelled out by hand: Node's ICU and the browser's can disagree on "ka", which breaks hydration
const MONTHS_KA = ["იანვარი", "თებერვალი", "მარტი", "აპრილი", "მაისი", "ივნისი", "ივლისი", "აგვისტო", "სექტემბერი", "ოქტომბერი", "ნოემბერი", "დეკემბერი"];
export const formatPostDate = (iso: string, lang: "en" | "ka" = "en") => {
  if (lang === "ka") { const [y, m, d] = iso.split("-").map(Number); return `${d} ${MONTHS_KA[m - 1]}, ${y}`; }
  return new Date(iso + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
};

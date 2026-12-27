/* Article text: the editor's document (Tiptap JSON), reduced to the few things an article may contain.
   Used by the editor, the server (every save goes through cleanDoc) and the public page. */

export type DocNode = { type: string; text?: string; attrs?: Record<string, string | number | null>; marks?: { type: string; attrs?: { href: string } }[]; content?: DocNode[] };
export const EMPTY_DOC: DocNode = { type: "doc", content: [] };

const BLOCKS = new Set(["paragraph", "heading", "bulletList", "orderedList", "listItem", "blockquote", "horizontalRule", "hardBreak"]);
export const isSafeHref = (v: unknown): v is string => typeof v === "string" && v.length <= 2000 && /^(https?:\/\/|mailto:|tel:|\/(?!(?:(?:en|ka)\/)?[/\\])|#)/i.test(v); // "//x" and "/en//x" would leave the site
export const MEDIA_SRC = /^\/media\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})-1280\.webp$/;

function clean(n: unknown, depth: number): DocNode | null {
  if (!n || typeof n !== "object" || depth > 12) return null;
  const { type, text, attrs, marks, content } = n as { type?: unknown; text?: unknown; attrs?: Record<string, unknown>; marks?: unknown; content?: unknown };
  if (type === "text") {
    if (typeof text !== "string" || !text) return null;
    const kept = (Array.isArray(marks) ? marks : []).flatMap((m): NonNullable<DocNode["marks"]> =>
      m?.type === "bold" || m?.type === "italic" ? [{ type: m.type }] : m?.type === "link" && isSafeHref(m.attrs?.href) ? [{ type: "link", attrs: { href: m.attrs.href } }] : []);
    return { type, text, ...(kept.length ? { marks: kept } : {}) };
  }
  if (type === "image") {
    if (typeof attrs?.src !== "string" || !MEDIA_SRC.test(attrs.src)) return null; // only photos uploaded here
    const size = (v: unknown) => (Number.isInteger(v) && (v as number) > 0 ? (v as number) : null);
    return { type, attrs: { src: attrs.src, alt: typeof attrs.alt === "string" ? attrs.alt.slice(0, 200) : "", width: size(attrs.width), height: size(attrs.height) } };
  }
  if (typeof type !== "string" || !BLOCKS.has(type)) return null;
  const kids = (Array.isArray(content) ? content : []).map((c) => clean(c, depth + 1)).filter((c) => c !== null);
  return { type, ...(type === "heading" ? { attrs: { level: attrs?.level === 3 ? 3 : 2 } } : {}), ...(kids.length ? { content: kids } : {}) };
}

/** Whatever came from the browser → a document that is safe to store and show. */
export function cleanDoc(input: unknown): DocNode {
  const content = (input as DocNode | null)?.content;
  const out = (Array.isArray(content) ? content : []).map((c) => clean(c, 0)).filter((c) => c !== null);
  while (out.length && out.at(-1)!.type === "paragraph" && !out.at(-1)!.content) out.pop(); // empty lines at the end
  return { type: "doc", content: out };
}

export function walk(n: DocNode, see: (n: DocNode) => void) { see(n); n.content?.forEach((c) => walk(c, see)); }
/** Ids of the photos inside a text. */
export function docPhotos(doc: DocNode): string[] {
  const ids = new Set<string>();
  walk(doc, (n) => { const m = n.type === "image" && MEDIA_SRC.exec(String(n.attrs?.src)); if (m) ids.add(m[1]); });
  return [...ids];
}
export function docText(doc: DocNode): string {
  let s = "";
  walk(doc, (n) => { s += n.type === "text" ? n.text : n.type === "doc" ? "" : " "; });
  return s.replace(/\s+/g, " ").trim();
}

const KA_LATIN: Record<string, string> = { ა: "a", ბ: "b", გ: "g", დ: "d", ე: "e", ვ: "v", ზ: "z", თ: "t", ი: "i", კ: "k", ლ: "l", მ: "m", ნ: "n", ო: "o", პ: "p", ჟ: "zh", რ: "r", ს: "s", ტ: "t", უ: "u", ფ: "p", ქ: "k", ღ: "gh", ყ: "q", შ: "sh", ჩ: "ch", ც: "ts", ძ: "dz", წ: "ts", ჭ: "ch", ხ: "kh", ჯ: "j", ჰ: "h" };
/** A title in either language → the end of the article's address: "საზღვაო გადაზიდვა" → "sazghvao-gadazidva". */
export function slugify(title: string): string {
  const s = title.toLowerCase().replace(/[ა-ჰ]/g, (c) => KA_LATIN[c] ?? "").normalize("NFKD").replace(/[\u0300-\u036f'’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return s.length <= 80 ? s : s.slice(0, 81).replace(/-[^-]*$/, "").slice(0, 80);
}
export const isSlug = (s: string) => s.length <= 80 && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(s);

/* --- the form --- */
export type LangFields = { title: string; excerpt: string; tag: string; body: DocNode; coverAlt: string; seoTitle: string; seoDescription: string };
export const EMPTY_FIELDS: LangFields = { title: "", excerpt: "", tag: "", body: EMPTY_DOC, coverAlt: "", seoTitle: "", seoDescription: "" };
/** What is still missing before this language can show on the site (empty list: it can). */
export function missing(f: LangFields): string[] {
  return [!f.title.trim() && "სათაური", !f.excerpt.trim() && "მოკლე აღწერა", !f.tag.trim() && "კატეგორია", !docText(f.body) && "ტექსტი"].filter((x) => x !== false);
}

/** SEO checklist: plain yes/no advice, never blocks publishing. */
export function seoChecks(f: LangFields, slug: string): { ok: boolean; text: string }[] {
  const title = (f.seoTitle || f.title).trim(), desc = (f.seoDescription || f.excerpt).trim();
  const words = docText(f.body).split(" ").filter(Boolean).length;
  let headings = 0, images = 0, noAlt = 0, inner = 0;
  walk(f.body, (n) => {
    if (n.type === "heading") headings++;
    if (n.type === "image") { images++; if (!String(n.attrs?.alt ?? "").trim()) noAlt++; }
    if (n.marks?.some((m) => m.type === "link" && /^(\/|https?:\/\/(www\.)?weforward\.ge(\/|$))/i.test(m.attrs?.href ?? ""))) inner++;
  });
  return [
    { ok: title.length >= 20 && title.length <= 60, text: `Google-ის სათაური 20-60 სიმბოლოა (ახლა ${title.length})` },
    { ok: desc.length >= 70 && desc.length <= 160, text: `Google-ის აღწერა 70-160 სიმბოლოა (ახლა ${desc.length})` },
    { ok: isSlug(slug) && slug.length <= 60, text: "ბმული მოკლეა (60 სიმბოლომდე)" },
    { ok: words >= 300, text: `ტექსტში მინიმუმ 300 სიტყვაა (ახლა ${words})` },
    { ok: headings > 0, text: "ტექსტი ქვესათაურებით არის დაყოფილი" },
    { ok: inner > 0, text: "ტექსტში არის ბმული ჩვენი საიტის სხვა გვერდზე" },
    { ok: !!f.coverAlt.trim() && !noAlt, text: images && noAlt ? `ყველა ფოტოს აქვს აღწერა (ტექსტში აკლია: ${noAlt})` : "ყველა ფოტოს აქვს აღწერა" },
  ];
}

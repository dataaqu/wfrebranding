import { expect, test } from "@playwright/test";
import { EMPTY_FIELDS, cleanDoc, docText, isSafeHref, isSlug, missing, seoChecks, slugify, type DocNode } from "../lib/article";

const link = (href: string) => ({ type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: "x", marks: [{ type: "link", attrs: { href } }] }] }] });

test("slugs from Georgian and English titles", () => {
  expect(slugify("საზღვაო გადაზიდვა 2026!")).toBe("sazghvao-gadazidva-2026");
  expect(slugify("  What’s FOB & CIF? ")).toBe("whats-fob-cif");
  expect(slugify("Übergröße – café")).toBe("ubergro-e-cafe");
  expect(slugify("!!!")).toBe("");
  const long = slugify("ძალიან გრძელი სათაური ".repeat(12));
  expect(long.length).toBeLessThanOrEqual(80);
  expect(isSlug(long)).toBe(true);
  expect(isSlug("a".repeat(80))).toBe(true);
  for (const bad of ["", "-a", "a-", "a--b", "A", "a/b", "ბ", "a".repeat(81)]) expect(isSlug(bad)).toBe(false);
});
test("dangerous content never survives cleaning", () => {
  for (const href of ["javascript:alert(1)", " javascript:alert(1)", "data:text/html,x", "//evil.example", "/\\evil.example", "/en//evil.example", "/ka/\\evil.example", "vbscript:x"]) {
    expect(isSafeHref(href)).toBe(false);
    expect(JSON.stringify(cleanDoc(link(href)))).not.toContain("link");
  }
  for (const href of ["/contact", "/en/blog", "/ka", "https://a.ge/b?c=1", "mailto:a@b.ge", "tel:+995", "#x"]) expect(JSON.stringify(cleanDoc(link(href)))).toContain(href);
  const doc = cleanDoc({ type: "doc", content: [
    { type: "script", content: [{ type: "text", text: "bad" }] }, { type: "image", attrs: { src: "https://evil.example/x.png" } },
    { type: "heading", attrs: { level: 1, onclick: "x" }, content: [{ type: "text", text: "H", marks: [{ type: "code" }, { type: "bold" }] }] }, { type: "paragraph" }] });
  expect(doc).toEqual({ type: "doc", content: [{ type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: "H", marks: [{ type: "bold" }] }] }] });
  for (const junk of [null, undefined, 5, "x", {}, { content: "x" }, { content: [null, 1, { type: 5 }] }]) expect(cleanDoc(junk)).toEqual({ type: "doc", content: [] });
  let deep: DocNode = { type: "paragraph" };
  for (let i = 0; i < 500; i++) deep = { type: "blockquote", content: [deep] };
  expect(JSON.stringify(cleanDoc({ type: "doc", content: [deep] })).length).toBeLessThan(600);
});
test("what is missing, text and checklist", () => {
  expect(missing(EMPTY_FIELDS)).toHaveLength(4);
  const body = { type: "doc", content: [{ type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: "A" }] }, ...link("/quote").content] };
  expect(docText(body)).toBe("A x");
  const f = { ...EMPTY_FIELDS, title: "A title that is long enough", excerpt: "e".repeat(100), tag: "t", body, coverAlt: "ship" };
  expect(missing(f)).toEqual([]);
  expect(seoChecks(f, "a-title").map((c) => c.ok)).toEqual([true, true, true, false, true, true, true]);
});

import { expect, type Page } from "@playwright/test";
import postgres from "postgres";
import sharp from "sharp";
import { ENV } from "../playwright.config";

export const sql = postgres(ENV.DATABASE_URL, { max: 2 });
let n = 0;
/** A different picture each time, as a file for an <input>. */
export async function photo(width = 1600, height = 1000) {
  const color = { r: (n * 70) % 255, g: 80, b: 200 };
  return { name: `photo-${++n}.jpg`, mimeType: "image/jpeg", buffer: await sharp({ create: { width, height, channels: 3, background: color } }).withExif({ IFD0: { Copyright: "SECRET-EXIF" } }).jpeg().toBuffer() };
}
export const uid = () => Math.random().toString(36).slice(2, 8);
export const panel = (page: Page) => page.getByRole("tabpanel");
export const status = (page: Page) => page.getByRole("status").filter({ hasText: /./ });

export async function fillLang(page: Page, lang: "ka" | "en", t: { title: string; tag?: string; excerpt?: string; body?: string }) {
  await page.getByRole("tab", { name: lang === "ka" ? "ქართული" : "English" }).click();
  const p = panel(page);
  await p.getByLabel("სათაური", { exact: true }).fill(t.title);
  await p.getByLabel("მოკლე აღწერა", { exact: true }).fill(t.excerpt ?? "მოკლე აღწერა ტესტისთვის.");
  await p.getByLabel("კატეგორია").fill(t.tag ?? "Test");
  await p.getByRole("textbox", { name: /^ტექსტი/ }).click();
  await page.keyboard.type(t.body ?? "Body text.");
}
export async function addCover(page: Page) {
  await page.getByLabel("მთავარი ფოტო", { exact: true }).locator("input[type=file]").setInputFiles(await photo());
  await expect(page.getByRole("group", { name: "მთავარი ფოტო" }).locator("img")).toBeVisible();
}
export async function publish(page: Page) {
  await page.getByRole("button", { name: "გამოქვეყნება" }).click();
  await expect(status(page)).toHaveText("გამოქვეყნდა.");
}
/** Publishes an article through the editor and returns its slug. */
export async function newPost(page: Page, title: { ka?: string; en?: string }, tag?: string) {
  await page.goto("/admin/blog/new");
  for (const l of ["ka", "en"] as const) if (title[l]) await fillLang(page, l, { title: title[l], tag });
  await addCover(page);
  await publish(page);
  return page.getByLabel("ბმული", { exact: false }).and(page.locator("input[spellcheck=false]")).inputValue();
}

export const PDF = Buffer.from("%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF");
type Sent = { to: string[]; subject: string; reply_to?: string; html: string; text: string; attachments?: { filename: string; content: string; content_type?: string; content_id?: string }[] };
export const mails = async (find: string): Promise<Sent[]> => ((await (await fetch("http://localhost:3101/sent")).json()) as Sent[]).filter((m) => JSON.stringify(m).includes(find));
let ip = 0;
/** Each test sends from its own address, or they would use up each other's limit. */
export const freshIp = () => ({ "x-real-ip": `10.${process.pid % 250}.${Math.floor(Math.random() * 250)}.${++ip}` });

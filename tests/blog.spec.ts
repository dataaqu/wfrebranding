import sharp from "sharp";
import { expect, test } from "@playwright/test";
import { addCover, fillLang, newPost, panel, photo, publish, sql, status, uid } from "./helpers";

test("write, format, preview, publish, edit, take down", async ({ page, request }) => {
  const id = uid(), errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => { if (m.type() === "error" && !/404|Failed to load/.test(m.text())) errors.push(m.text()); });
  await page.goto("/admin/blog/new");

  await page.getByRole("button", { name: "დრაფტად შენახვა" }).click();
  await expect(status(page)).toHaveText("ჯერ სათაური დაწერეთ.");
  await fillLang(page, "ka", { title: `საზღვაო გადაზიდვა ${id}`, tag: "საზღვაო", body: "პირველი აბზაცი." });
  const box = panel(page).getByRole("textbox", { name: /^ტექსტი/ });
  await page.keyboard.press("Enter");
  await page.getByRole("button", { name: "ქვესათაური", exact: true }).click(); await page.keyboard.type("ქვეთავი"); await page.keyboard.press("Enter");
  await page.getByRole("button", { name: "სია", exact: true }).click(); await page.keyboard.type("ერთი"); await page.keyboard.press("Enter"); await page.keyboard.type("ორი"); await page.keyboard.press("Enter"); await page.keyboard.press("Enter");
  await page.getByRole("button", { name: "მუქი" }).click(); await page.keyboard.type("მუქი სიტყვა"); await page.getByRole("button", { name: "მუქი" }).click();
  await page.keyboard.press("Enter");
  await page.getByRole("button", { name: "ბმული", exact: true }).click();
  await page.getByLabel("ბმულის მისამართი").fill("javascript:alert(1)"); await page.keyboard.press("Enter");
  await expect(page.getByText("ბმული არასწორია.")).toBeVisible();
  await page.getByLabel("ბმულის მისამართი").fill("/contact"); await page.keyboard.press("Enter");
  await expect(box.locator("a[href='/contact']")).toHaveText("/contact");
  await page.getByLabel("ფოტო ტექსტში", { exact: true }).and(panel(page).locator("input")).setInputFiles(await photo(900, 600));
  await expect(box.locator("img")).toBeVisible();
  await box.locator("img").click();
  await page.getByRole("textbox", { name: "ფოტოს აღწერა", exact: true }).fill("გემი ფოთში");

  await page.getByRole("button", { name: "გამოქვეყნება" }).click();
  await expect(status(page)).toHaveText("გამოსაქვეყნებლად მთავარი ფოტოა საჭირო.");
  await addCover(page);
  const slug = `sazghvao-gadazidva-${id}`;
  const [tab] = await Promise.all([page.waitForEvent("popup"), page.getByRole("button", { name: "გადახედვა" }).click()]);
  await expect(tab.getByRole("heading", { level: 1 })).toHaveText(`საზღვაო გადაზიდვა ${id}`);
  await expect(tab.getByText("სტატია ჯერ არ არის გამოქვეყნებული")).toBeVisible();
  await tab.close();
  expect((await request.get(`/ka/blog/${slug}`)).status()).toBe(404); // a draft is not public
  await expect(page).toHaveURL(/\/admin\/blog\/[0-9a-f-]{36}$/);

  await publish(page);
  await page.goto(`/ka/blog/${slug}`);
  const text = page.locator(".wf-article");
  await expect(text.locator("h2")).toHaveText("ქვეთავი");
  await expect(text.locator("li")).toHaveText(["ერთი", "ორი"]);
  await expect(text.locator("strong")).toHaveText("მუქი სიტყვა");
  await expect(text.locator("a")).toHaveAttribute("href", "/ka/contact");
  await expect(text.getByAltText("გემი ფოთში")).toHaveAttribute("width", "900");
  // only Georgian is written: the English address goes to the English list, which does not have it
  await page.goto(`/blog/${slug}`); await expect(page).toHaveURL("/blog");
  await expect(page.getByText(id)).toHaveCount(0);

  await page.goto(`/ka/blog/${slug}`); // search engines are told about the one language that exists
  await expect(page.locator("link[hreflang=en]")).toHaveCount(0);
  await expect(page.locator("link[hreflang=x-default]")).toHaveAttribute("href", `https://www.weforward.ge/ka/blog/${slug}`);

  // reopening shows what was saved; an edit goes live at once
  await page.goto("/admin/blog"); await page.getByRole("link", { name: new RegExp(id) }).click();
  await expect(panel(page).getByRole("textbox", { name: /^ტექსტი/ }).locator("h2")).toHaveText("ქვეთავი");
  await panel(page).getByLabel("სათაური", { exact: true }).fill(`შეცვლილი ${id}`);
  await page.getByRole("button", { name: "ცვლილების შენახვა" }).click(); await expect(status(page)).toHaveText("შენახულია, საიტზე უკვე ჩანს.");
  expect(await (await request.get(`/ka/blog/${slug}`)).text()).toContain(`შეცვლილი ${id}`);
  await page.getByRole("button", { name: "საიტიდან მოხსნა" }).click(); await expect(status(page)).toHaveText("მოიხსნა საიტიდან.");
  expect((await request.get(`/ka/blog/${slug}`)).status()).toBe(404);
  expect(await (await request.get("/sitemap.xml")).text()).not.toContain(slug);
  expect(errors).toEqual([]);
});

test("a changed address redirects, and addresses never clash", async ({ page, request }) => {
  const id = uid();
  expect(await newPost(page, { en: `First ${id}` })).toBe(`first-${id}`);
  const slug = page.locator("input[spellcheck=false]"), save = page.getByRole("button", { name: "ცვლილების შენახვა" });
  await slug.fill(`second-${id}`); await save.click(); await expect(status(page)).toHaveText(/შენახულია/);
  const r = await request.get(`/blog/first-${id}`, { maxRedirects: 0 });
  expect([r.status(), r.headers().location]).toEqual([308, `/blog/second-${id}`]);
  await slug.fill("Bad_Slug"); await save.click(); await expect(status(page)).toHaveText(/მხოლოდ პატარა ლათინური/);
  await slug.fill(`first-${id}`); await save.click(); await expect(status(page)).toHaveText(/შენახულია/); // and back again
  expect((await request.get(`/blog/first-${id}`, { maxRedirects: 0 })).status()).toBe(200);
  expect((await request.get(`/blog/second-${id}`, { maxRedirects: 0 })).headers().location).toBe(`/blog/first-${id}`);

  await page.goto("/admin/blog/new"); await fillLang(page, "en", { title: `First ${id}` });
  const draft = page.getByRole("button", { name: "დრაფტად შენახვა" });
  await draft.click(); await expect(status(page)).toHaveText(/სხვა სტატიას უკვე აქვს/);
  await slug.fill(`second-${id}`); await draft.click(); await expect(status(page)).toHaveText(/ძველი მისამართია/);
});

test("two admins on one article: the second save does not overwrite the first", async ({ page, context }) => {
  const id = uid();
  await newPost(page, { ka: `ორი ადმინი ${id}` });
  const other = await context.newPage();
  await other.goto(page.url()); await panel(other).getByLabel("სათაური", { exact: true }).fill(`პირველი ${id}`);
  await other.getByRole("button", { name: "ცვლილების შენახვა" }).click(); await expect(status(other)).toHaveText(/შენახულია/);
  await panel(page).getByLabel("სათაური", { exact: true }).fill(`მეორე ${id}`);
  await page.getByRole("button", { name: "ცვლილების შენახვა" }).click(); await expect(status(page)).toHaveText(/სხვა ადგილიდან შეიცვალა/);
  expect((await sql`select title from post_text where title like ${"%" + id}`)[0].title).toBe(`პირველი ${id}`);
});

test("photos: metadata removed, resized, bad files refused, deleted with the article", async ({ page, request }) => {
  await newPost(page, { ka: `ფოტოები ${uid()}` });
  const src = (await page.getByRole("group", { name: "მთავარი ფოტო" }).locator("img").getAttribute("src"))!;
  const files = [src, src.replace("-640", "-1280"), src.replace("-640", "-2000"), src.replace("-640.webp", "-share.jpg")];
  for (const f of files) { const r = await request.get(f); expect(r.status()).toBe(200); expect(r.headers()["cache-control"]).toContain("immutable"); expect((await r.body()).includes("SECRET-EXIF")).toBe(false); }
  const sizes = await Promise.all(files.map(async (f) => { const m = await sharp(await (await request.get(f)).body()).metadata(); return `${m.format} ${m.width}x${m.height}`; }));
  expect(sizes).toEqual(["webp 640x400", "webp 1280x800", "webp 1600x1000", "jpeg 1200x630"]);
  for (const f of ["/media/../../etc/passwd", "/media/x.webp", src.replace("-640", "-641"), src.replace(/[0-9a-f]{8}-/, "00000000-")]) expect((await request.get(f)).status()).toBe(404);
  expect((await request.post("/api/admin/media", { data: Buffer.from("<svg xmlns='http://www.w3.org/2000/svg' width='9' height='9'/>") })).status()).toBe(400);
  expect((await request.post("/api/admin/media", { data: Buffer.alloc(16 * 1024 * 1024) })).status()).toBe(413);
  await page.getByRole("button", { name: "სტატიის წაშლა" }).click(); await page.getByRole("button", { name: "დიახ, წაშლა" }).click();
  await expect(page).toHaveURL("/admin/blog");
  for (const f of files) await expect.poll(async () => (await request.get(f)).status()).toBe(404);
});

test("leaving with unsaved changes asks first; a future date is refused", async ({ page }) => {
  await page.goto("/admin/blog/new");
  await fillLang(page, "ka", { title: "შეუნახავი" });
  page.once("dialog", (d) => d.dismiss());
  await page.getByRole("link", { name: "ადმინები" }).click();
  await expect(page).toHaveURL("/admin/blog/new");
  await page.getByLabel("თარიღი").fill("2099-01-01"); await page.getByRole("button", { name: "დრაფტად შენახვა" }).click();
  await expect(status(page)).toHaveText("თარიღი მომავალში ვერ იქნება.");
});

test("a photo deleted in the meantime cannot be saved; a shared one survives", async ({ page, context, request }) => {
  await newPost(page, { ka: `ერთი ფოტო ${uid()}` });
  const cover = (await page.getByRole("group", { name: "მთავარი ფოტო" }).locator("img").getAttribute("src"))!, id = /[0-9a-f-]{36}/.exec(cover)![0];
  const slug = `shared-${uid()}`, other = await context.newPage();
  await newPost(other, { ka: `მეორე ${slug}` });
  await sql`update post set share_id = ${id} where id = ${other.url().split("/").at(-1)!}`; // a second article uses the same photo
  const remove = async (p: typeof page) => { await p.getByRole("button", { name: "სტატიის წაშლა" }).click(); await p.getByRole("button", { name: "დიახ, წაშლა" }).click(); await expect(p).toHaveURL("/admin/blog"); };
  await remove(page); await page.waitForTimeout(500);
  expect((await request.get(cover)).status()).toBe(200);
  await other.reload(); const stale = await context.newPage(); await stale.goto(other.url()); // still open elsewhere
  await remove(other);
  await expect.poll(async () => (await request.get(cover)).status()).toBe(404);
  await page.goto("/admin/blog/new"); await fillLang(page, "ka", { title: slug }); await addCover(page);
  await sql`delete from media where id = ${/[0-9a-f-]{36}/.exec((await page.getByRole("group", { name: "მთავარი ფოტო" }).locator("img").getAttribute("src"))!)![0]}`;
  await page.getByRole("button", { name: "გამოქვეყნება" }).click();
  await expect(status(page)).toHaveText("ერთ-ერთი ფოტო უკვე წაშლილია. ატვირთეთ თავიდან.");
});

test("preview: a refused save leaves no empty tab, and the language can be switched", async ({ page, context }) => {
  await page.goto("/admin/blog/new");
  await page.getByRole("button", { name: "გადახედვა" }).click();
  await expect(status(page)).toHaveText("ჯერ სათაური დაწერეთ."); await expect.poll(() => context.pages().length).toBe(1);
  await fillLang(page, "en", { title: "English preview" }); await fillLang(page, "ka", { title: "ქართული გადახედვა" });
  const [tab] = await Promise.all([page.waitForEvent("popup"), page.getByRole("button", { name: "გადახედვა" }).click()]);
  await expect(tab.locator("h1")).toHaveText("ქართული გადახედვა");
  await tab.getByRole("link", { name: "English" }).click(); await expect(tab.locator("h1")).toHaveText("English preview");
});

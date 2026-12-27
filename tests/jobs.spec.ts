import { expect, test, type Page } from "@playwright/test";
import { PDF, mails, panel, sql, status, uid } from "./helpers";

const day = (n: number) => new Date(Date.now() + n * 86_400_000).toLocaleDateString("en-CA", { timeZone: "Asia/Tbilisi" });
async function fill(page: Page, lang: "ka" | "en", t: { title: string; location?: string; team?: string; description?: string; duties?: string; requirements?: string }) {
  await page.getByRole("tab", { name: lang === "ka" ? "ქართული" : "English" }).click();
  const p = panel(page), put = (label: string | RegExp, v = "") => p.getByLabel(label).fill(v);
  await put("დასახელება", t.title); await put("ადგილმდებარეობა", t.location ?? "Tbilisi"); await put(/^გუნდი/, t.team); await put("აღწერა", t.description ?? "About the job."); await put(/^მოვალეობები/, t.duties); await put(/^მოთხოვნები/, t.requirements);
}
const publish = async (page: Page) => { await page.getByRole("button", { name: "გამოქვეყნება" }).click(); await expect(status(page)).toHaveText("გამოქვეყნდა."); };
const idOf = (page: Page) => page.url().split("/").pop()!;

test("a vacancy from draft to application, filter, closing and deletion", async ({ page, request }) => {
  test.setTimeout(80_000);
  const id = uid(), ka = `ბროკერი ${id}`, en = `Broker ${id} </script><b>x`;
  await page.goto("/admin/jobs/new");
  await page.getByRole("button", { name: "გამოქვეყნება" }).click(); await expect(status(page)).toHaveText("ჯერ დასახელება დაწერეთ.");
  await fill(page, "ka", { title: ka, location: "თბილისი", team: "საბაჟო", description: "პირველი აბზაცი.\n\nმეორე აბზაცი.", duties: "- დეკლარაციები\n• კლიენტები", requirements: "ინგლისური" });
  await page.getByRole("button", { name: "დრაფტად შენახვა" }).click(); await expect(status(page)).toHaveText("დრაფტი შენახულია.");
  const slug = `brokeri-${id}`;
  expect((await request.get(`/ka/career/${slug}`)).status()).toBe(404); // a draft is not public
  await fill(page, "en", { title: en, duties: "Declarations & papers" });
  await page.getByLabel(/^ბოლო ვადა/).fill(day(-1)); await page.getByRole("button", { name: "გამოქვეყნება" }).click(); await expect(status(page)).toHaveText("ბოლო ვადა უკვე გასულია. შეცვალეთ თარიღი.");
  await page.getByLabel(/^ბოლო ვადა/).fill(day(0)); await page.getByLabel("ტიპი").selectOption("part"); await publish(page);
  const job = idOf(page), [{ slug: now }] = await sql`select slug from job where id = ${job}`;
  expect(now).toBe(`broker-${id}-script-b-x`); // English title first, set at publication

  for (const lang of ["en", "ka"] as const) {
    const base = lang === "ka" ? "/ka" : "", title = lang === "ka" ? ka : en;
    await page.goto(`${base}/career`);
    await page.locator("li", { hasText: title }).getByRole("link").click();
    await expect(page).toHaveURL(`${base}/career/${now}`); await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
    await expect(page.locator("link[rel=canonical]")).toHaveAttribute("href", `https://www.weforward.ge${base}/career/${now}`);
    await expect(page.locator("link[rel=alternate][hreflang=ka]")).toHaveAttribute("href", `https://www.weforward.ge/ka/career/${now}`);
    const data = JSON.parse((await page.locator("script[type='application/ld+json']").textContent())!);
    expect(data).toMatchObject({ "@type": "JobPosting", title, employmentType: "PART_TIME", validThrough: `${day(0)}T23:59:59+04:00`, jobLocation: { address: { addressLocality: lang === "ka" ? "თბილისი" : "Tbilisi" } } });
    expect(data.description).toContain(lang === "ka" ? "<li>დეკლარაციები</li><li>კლიენტები</li>" : "<li>Declarations &amp; papers</li>");
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  }
  await expect(page.getByRole("listitem").filter({ hasText: /^კლიენტები$/ })).toBeVisible(); // the pasted bullet is gone
  expect(await (await request.get("/sitemap.xml")).text()).toContain(`/ka/career/${now}`);

  // apply on its page: the position is already chosen
  await expect(page.getByLabel("პოზიცია")).toHaveValue(job);
  await page.getByLabel(/^სახელი და გვარი/).fill(`კანდიდატი ${id}`); await page.getByLabel(/^ელ\. ფოსტა/).fill(`${id}@applicant.example`);
  await page.locator("#cv-file").setInputFiles({ name: "cv.pdf", mimeType: "application/pdf", buffer: PDF });
  await page.getByRole("button", { name: "განაცხადის გაგზავნა" }).click(); await expect(page.getByText("გმადლობთ, კანდიდატი.")).toBeVisible();
  await expect.poll(async () => (await sql`select position, job_id from submission where name = ${`კანდიდატი ${id}`}`)[0]).toEqual({ position: ka, job_id: job });
  await expect.poll(async () => (await mails(`კანდიდატი ${id}`)).some((m) => m.html.includes(ka))).toBe(true);

  // CVs of this vacancy only
  await page.goto("/admin/jobs"); await page.locator("li", { hasText: ka }).getByRole("link", { name: "რეზიუმეები: 1" }).click();
  await expect(page.getByLabel("ვაკანსია")).toHaveValue(job); await expect(page.getByText("ნაპოვნია: 1")).toBeVisible(); await expect(page.getByText(`კანდიდატი ${id}`)).toBeVisible();
  await page.getByLabel("ვაკანსია").selectOption("general"); await page.getByRole("searchbox").fill(id); await page.getByRole("button", { name: "ძებნა" }).click();
  await expect(page.getByText("ვერაფერი მოიძებნა.")).toBeVisible();

  // a renamed published vacancy keeps its address
  await page.goto(`/admin/jobs/${job}`); await panel(page).getByLabel("დასახელება").fill(`${ka} 2`); await page.getByRole("button", { name: "ცვლილების შენახვა" }).click(); await expect(status(page)).toHaveText("შენახულია, საიტზე უკვე ჩანს.");
  expect((await request.get(`/ka/career/${now}`)).status()).toBe(200);

  // the day after the deadline it closes by itself
  await sql`update job set deadline = ${day(-1)} where id = ${job}`;
  await page.goto(`/ka/career/${now}`); await expect(page.getByText("ვაკანსია დახურულია, განაცხადებს აღარ ვიღებთ.")).toBeVisible();
  await expect(page.locator("#cv")).toHaveCount(0); await expect(page.locator("script[type='application/ld+json']")).toHaveCount(0); await expect(page.locator("meta[name=robots]")).toHaveAttribute("content", /noindex/);
  expect(await (await request.get("/ka/career")).text()).not.toContain(id); expect(await (await request.get("/sitemap.xml")).text()).not.toContain(now);
  await page.goto("/admin/jobs"); await expect(page.locator("li", { hasText: ka })).toContainText("დახურულია, ვადა გავიდა");

  // deleted: the CV stays, with the vacancy's name
  await page.goto(`/admin/jobs/${job}`); await page.getByRole("button", { name: "ვაკანსიის წაშლა" }).click(); await page.getByRole("button", { name: "დიახ, წაშლა" }).click();
  await expect(page).toHaveURL("/admin/jobs"); expect((await request.get(`/ka/career/${now}`)).status()).toBe(404);
  expect((await sql`select position, job_id from submission where name = ${`კანდიდატი ${id}`}`)[0]).toEqual({ position: ka, job_id: null });
});

test("one language only, same names, two editors at once", async ({ page, context }) => {
  const id = uid(), urls: string[] = [];
  for (let i = 0; i < 2; i++) { await page.goto("/admin/jobs/new"); await fill(page, "ka", { title: `მძღოლი ${id}` }); await publish(page); urls.push(idOf(page)); }
  const slugs = (await sql`select slug from job where id in ${sql(urls)} order by created_at`).map((r) => r.slug);
  expect(slugs).toEqual([`mdzgholi-${id}`, `mdzgholi-${id}-2`]);
  await page.goto(`/career/${slugs[0]}`); await expect(page).toHaveURL("/career"); // not written in English
  await expect(page.getByText(id)).toHaveCount(0);

  const a = page, b = await context.newPage();
  for (const p of [a, b]) await p.goto(`/admin/jobs/${urls[0]}`);
  await a.getByRole("button", { name: "საიტიდან მოხსნა" }).click(); await expect(status(a)).toHaveText("მოიხსნა საიტიდან.");
  await b.getByRole("button", { name: "ცვლილების შენახვა" }).click(); await expect(status(b)).toContainText("სხვა ადგილიდან შეიცვალა");
  await b.close();
});

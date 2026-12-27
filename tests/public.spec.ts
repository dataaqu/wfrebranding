import { expect, test } from "@playwright/test";
import { newPost, sql, uid } from "./helpers";

test("an article in both languages: page, search data, cards, similar articles", async ({ page, request, isMobile }) => {
  const id = uid(), tag = `Sea ${id}`;
  test.setTimeout(80_000);
  const older = await newPost(page, { en: `Older ${id}`, ka: `ძველი ${id}` }, tag);
  const slug = await newPost(page, { en: `Sea freight ${id} </script><b>x`, ka: `საზღვაო ${id}` }, tag);
  for (const lang of ["en", "ka"] as const) {
    const base = lang === "ka" ? "/ka" : "", site = "https://www.weforward.ge";
    await page.goto(`${base}/blog/${slug}`);
    await expect(page.locator("html")).toHaveAttribute("lang", lang);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(id);
    await expect(page.locator("link[rel=canonical]")).toHaveAttribute("href", `${site}${base}/blog/${slug}`);
    await expect(page.locator("link[rel=alternate][hreflang=ka]")).toHaveAttribute("href", `${site}/ka/blog/${slug}`);
    await expect(page.locator("link[rel=alternate][hreflang=x-default]")).toHaveAttribute("href", `${site}/blog/${slug}`);
    await expect(page.locator("meta[property='og:image']")).toHaveAttribute("content", new RegExp(`^${site}/media/.+-share\\.jpg$`));
    const data = JSON.parse((await page.locator("script[type='application/ld+json']").textContent())!)["@graph"][0];
    expect(data).toMatchObject({ "@type": "BlogPosting", inLanguage: lang, url: `${site}${base}/blog/${slug}` });
    expect(data.headline).toContain(id);
    const related = page.getByRole("region", { name: lang === "ka" ? "მსგავსი სტატიები" : "Related articles" });
    await expect(related.getByRole("link").first()).toHaveAttribute("href", `${base}/blog/${older}`); // same category first
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    await page.goto(`${base}/blog`);
    await page.getByRole("link", { name: new RegExp(lang === "ka" ? `ძველი ${id}` : `Older ${id}`) }).click();
    await expect(page).toHaveURL(`${base}/blog/${older}`);
  }
  const map = await (await request.get("/sitemap.xml")).text();
  expect(map).toContain(`https://www.weforward.ge/ka/blog/${slug}`); expect(map).toContain("<loc>https://www.weforward.ge/services</loc>");
  expect(await (await request.get("/robots.txt")).text()).toMatch(/Disallow: \/admin[\s\S]*Sitemap: https:\/\/www\.weforward\.ge\/sitemap\.xml/);
  // the home page shows it without any extra step
  expect(await (await request.get("/ka")).text()).toContain(id);
  if (isMobile) return;
  // ten more in the database: the list gets a second page with its own address
  await sql`insert into post (id, slug, status, date, cover_id) select 'bulk-' || i, 'bulk-' || i, 'published', '2020-01-01', (select cover_id from post where slug = ${slug}) from generate_series(1, 10) i on conflict do nothing`;
  await sql`insert into post_text select 'bulk-' || i, 'en', 'Bulk ' || i, 'e', 'Bulk', '{"type":"doc"}', '', '', '', true from generate_series(1, 10) i on conflict do nothing`;
  await page.goto("/blog?page=2");
  await expect(page.locator("link[rel=canonical]")).toHaveAttribute("href", "https://www.weforward.ge/blog?page=2");
  await expect(page.locator("[aria-current=page]", { hasText: "2" })).toBeVisible();
  await expect(page.getByText(/^Bulk \d+$/).first()).toBeVisible(); await expect(page.getByText(id)).toHaveCount(0); // the newest are on page 1
  await page.goto("/blog?page=999"); await expect(page.getByText(/^Bulk \d+$/).first()).toBeVisible();
});

test("unknown pages show our own 404", async ({ page }) => {
  for (const p of ["/ka/blog/no-such-article", "/ka/no-such-page"]) {
    expect((await page.goto(p))!.status()).toBe(404);
    await expect(page.getByRole("heading", { name: "გვერდი ვერ მოიძებნა" })).toBeVisible();
  }
});

test("every page still opens", async ({ request }) => {
  for (const p of ["/", "/about", "/services", "/useful-info", "/blog", "/career", "/faq", "/contact", "/quote", "/track"]) for (const u of [p, p === "/" ? "/ka" : `/ka${p}`]) expect((await request.get(u)).status(), u).toBe(200);
});

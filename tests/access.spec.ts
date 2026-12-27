import { expect, test } from "@playwright/test";
import { newPost, photo, sql, status, uid } from "./helpers";

const ANON = { cookies: [], origins: [] };

test.describe("signed out", () => {
  test.use({ storageState: ANON });
  test("no admin page opens", async ({ page }) => {
    for (const p of ["/admin", "/admin/users", "/admin/blog", "/admin/blog/new", "/admin/blog/x", "/admin/preview/x", "/admin/jobs", "/admin/jobs/new", "/admin/jobs/x", "/admin/requests", "/admin/applications", "/admin/settings"]) { await page.goto(p); await expect(page).toHaveURL("/admin/login"); }
  });
  test("uploads and sign-up are refused", async ({ request, baseURL }) => {
    expect((await request.post("/api/admin/media", { data: (await photo()).buffer })).status()).toBe(401);
    expect((await request.post("/api/auth/sign-up/email", { data: { email: "x@example.com", password: "abcdefghijkl", name: "x" }, headers: { origin: baseURL! } })).status()).toBe(400);
  });
  test("wrong passwords are limited", async ({ request, baseURL }) => {
    const codes = [];
    for (let i = 0; i < 7; i++) codes.push((await request.post("/api/auth/sign-in/email", { data: { email: "admin@example.com", password: "wrongwrongwrong" }, headers: { origin: baseURL!, "x-real-ip": "10.9.8.7" } })).status());
    expect(codes).toEqual([401, 401, 401, 401, 401, 429, 429]);
  });
});

test("a server action needs a session, not just its page", async ({ page, browser }) => {
  const slug = await newPost(page, { ka: `უფლებები ${uid()}` });
  let sent: { url: string; headers: Record<string, string>; body: string } | undefined;
  page.on("request", (r) => { if (r.method() === "POST" && r.headers()["next-action"]) sent = { url: r.url(), headers: r.headers(), body: r.postData()! }; });
  await page.getByRole("button", { name: "საიტიდან მოხსნა" }).click();
  await expect(status(page)).toHaveText("მოიხსნა საიტიდან.");
  // exactly as before the click, so the replayed request would succeed if the session were not checked
  const version = /"version":"([^"]+)"/.exec(sent!.body)![1];
  const restore = () => sql`update post set status = 'published', updated_at = ${version} where slug = ${slug}`;
  await restore();
  const anon = await browser.newContext({ storageState: ANON });
  const { cookie, "content-length": _, ...headers } = sent!.headers;
  const now = async () => (await sql`select status from post where slug = ${slug}`)[0].status;
  const refused = await anon.request.post(sent!.url, { headers, data: sent!.body, maxRedirects: 0 });
  expect(refused.headers()["x-action-redirect"]).toContain("/admin/login");
  await anon.close();
  expect(await now()).toBe("published");
  await page.request.post(sent!.url, { headers, data: sent!.body, maxRedirects: 0 }); // the same request with a session works
  expect(await now()).toBe("draft");
});

test("admins: add, rename, new password signs them out, remove", async ({ page, browser }) => {
  const email = `${uid()}@example.com`;
  await page.goto("/admin/users");
  const form = page.locator("form").last();
  await form.getByLabel("სახელი").fill("ნინო"); await form.getByLabel("ელფოსტა").fill(email); await form.getByLabel(/პაროლი/).fill("short");
  await form.getByRole("button").click();
  await expect(page.locator("li", { hasText: email })).toHaveCount(0);
  await form.getByLabel(/პაროლი/).fill("second-pass-1"); await form.getByRole("button").click();
  const row = page.locator("li", { hasText: email });
  await expect(row).toBeVisible();

  const other = await browser.newContext({ storageState: ANON, extraHTTPHeaders: { "x-real-ip": "10.1.1.1" } }), p2 = await other.newPage();
  const signIn = async (password: string) => { await p2.goto("/admin/login"); await p2.getByLabel("ელფოსტა").fill(email); await p2.getByLabel("პაროლი").fill(password); await p2.getByRole("button", { name: "შესვლა" }).click(); };
  await signIn("second-pass-1");
  await expect(p2.getByRole("heading", { name: "გამარჯობა, ნინო" })).toBeVisible();

  await row.getByRole("button", { name: "სახელის შეცვლა" }).click(); await row.getByLabel("სახელი").fill("ნინო ბ."); await row.getByRole("button", { name: "შენახვა" }).click();
  await expect(row.getByText("ნინო ბ.")).toBeVisible();
  await row.getByRole("button", { name: "პაროლის შეცვლა" }).click(); await row.getByLabel(/ახალი პაროლი/).fill("second-pass-2"); await row.getByRole("button", { name: "შენახვა" }).click();
  await expect(row.getByText("პაროლი შეიცვალა.")).toBeVisible();
  await p2.goto("/admin"); await expect(p2).toHaveURL("/admin/login");
  await signIn("second-pass-1"); await expect(p2.getByText("ელფოსტა ან პაროლი არასწორია.")).toBeVisible();
  await signIn("second-pass-2"); await expect(p2.getByRole("heading", { name: "გამარჯობა, ნინო ბ." })).toBeVisible();

  await row.getByRole("button", { name: "წაშლა", exact: true }).click(); await row.getByRole("button", { name: "დიახ, წაშლა" }).click();
  await expect(row).toHaveCount(0);
  await p2.goto("/admin"); await expect(p2).toHaveURL("/admin/login");
  await other.close();
});

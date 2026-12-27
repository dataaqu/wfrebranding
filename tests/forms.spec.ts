import { expect, test, type APIRequestContext } from "@playwright/test";
import { PDF, freshIp, mails, sql, uid } from "./helpers";

test.describe.configure({ mode: "serial" }); // they share the settings
const pdf = (name = "cv.pdf") => ({ name, mimeType: "application/pdf", buffer: PDF });
const sendCv = (request: APIRequestContext, id: string, more: Record<string, string> = {}, headers = freshIp()) =>
  request.post("/api/forms/cv", { headers, multipart: { name: `CV\r\n${id}`, email: `${id}@applicant.example`, lang: "ka", ...more, file: pdf(`სივი ${id}.pdf`) } });

test("settings: recipients and storage time", async ({ page }) => {
  await page.goto("/admin/settings");
  const save = page.getByRole("button", { name: "შენახვა", exact: true });
  await page.getByLabel("რეზიუმეები", { exact: false }).first().fill("hr@example.com, not-an-email"); await save.click();
  await expect(page.getByText("ელფოსტა არასწორია: not-an-email")).toBeVisible();
  await expect(page.locator("[name=cv]")).toHaveValue("hr@example.com, not-an-email");
  await page.locator("[name=cv]").fill("hr@example.com, Boss@Example.com"); await page.locator("[name=quote]").fill("sales@example.com"); await page.locator("[name=chat]").fill("sales@example.com");
  await save.click(); await expect(page.getByText("შენახულია.")).toBeVisible();
  await page.reload(); await expect(page.locator("[name=cv]")).toHaveValue("hr@example.com, boss@example.com");
});

test("a CV: email with the file, confirmation without the visitor's words, download for admins only, delete with the file", async ({ page, request, browser }) => {
  const id = uid();
  expect((await sendCv(request, id, { message: `<b>hi</b> ${id}` })).status()).toBe(200);
  await expect.poll(async () => (await mails(id)).length).toBe(2);
  const all = await mails(id), us = all.find((m) => m.to.includes("hr@example.com"))!, them = all.find((m) => m.to.includes(`${id}@applicant.example`))!;
  expect(us.to).toEqual(["hr@example.com", "boss@example.com"]); expect(us.reply_to).toBe(`${id}@applicant.example`);
  expect(us.html).not.toContain("<b>hi"); expect(us.html).toContain("&#60;b&#62;hi");
  // the header picture inside the email, then the CV
  expect(us.attachments![0]).toMatchObject({ content_id: "header", content_type: "image/png" }); expect(us.html).toContain('src="cid:header"'); expect(us.html + us.text).not.toContain("/admin");
  expect(us.attachments!.slice(1)).toEqual([{ filename: `სივი ${id}.pdf`, content: PDF.toString("base64") }]);
  expect(them.subject).toBe("შენი რეზიუმე მივიღეთ - WEFORWARD"); expect(them.html + them.text).not.toContain(id); expect(them.attachments!.map((a) => a.content_id)).toEqual(["header"]);

  await page.goto(`/admin/applications?q=${id}`);
  const row = page.locator("li", { hasText: `CV ${id}` });
  await row.locator("summary").click();
  await expect(row.getByText(`<b>hi</b> ${id}`)).toBeVisible();
  const link = row.getByRole("link", { name: /CV-ის ჩამოტვირთვა/ }), url = (await link.getAttribute("href"))!;
  const [file] = await Promise.all([page.waitForEvent("download"), link.click()]);
  expect(file.suggestedFilename()).toBe(`სივი ${id}.pdf`);
  const anon = await browser.newContext({ storageState: { cookies: [], origins: [] } });
  expect((await anon.request.get(url)).status()).toBe(401); await anon.close();
  const [{ file_key }] = await sql`select file_key from submission where name = ${`CV ${id}`}`;
  const inBucket = async () => (await fetch(`http://127.0.0.1:9100/files-test/${file_key}`)).status;
  expect(await inBucket()).toBe(200);
  await row.getByRole("button", { name: "წაშლა" }).click(); await row.getByRole("button", { name: "დიახ, წაშლა" }).click();
  await expect(row).toHaveCount(0);
  expect(await inBucket()).toBe(404); expect((await page.request.get(url)).status()).toBe(404);
});

test("email down: nothing is lost, it is retried by itself and by hand, never sent twice", async ({ page, request }) => {
  const id = uid(), other = `${uid()}zz`;
  await fetch("http://localhost:3101/fail", { method: "POST", body: "outage" });
  for (const n of [id, other]) expect((await request.post("/api/forms/chat", { headers: freshIp(), multipart: { name: `outage ${n}`, phone: "555123456", message: "m" } })).status()).toBe(200);
  await page.goto(`/admin/requests?q=${id}`);
  await expect(async () => { await page.reload(); await expect(page.getByText("მეილი არ გაგზავნილა").first()).toBeVisible({ timeout: 500 }); }).toPass();
  await fetch("http://localhost:3101/fail", { method: "POST", body: "" });
  await page.locator("summary").click(); await page.getByRole("button", { name: "მეილის ხელახლა გაგზავნა" }).click();
  await expect(page.getByText("მეილი არ გაგზავნილა")).toHaveCount(0);
  expect(await mails(id)).toHaveLength(1);
  await sql`update submission set next_try = now() - interval '1 second' where name = ${`outage ${other}`}`; // its planned time has come
  await expect.poll(async () => (await mails(other)).length).toBe(1);
  await page.waitForTimeout(2500); // two more background rounds
  expect(await mails(id)).toHaveLength(1); expect(await mails(other)).toHaveLength(1);
});

test("the applicant's confirmation fails: the admin says so and can send it again, ours is not repeated", async ({ page, request }) => {
  const id = `${uid()}cf`;
  await fetch("http://localhost:3101/fail", { method: "POST", body: `"to":["${id}@applicant` });
  await sendCv(request, id);
  await page.goto(`/admin/applications?q=${id}`);
  await expect(async () => { await page.reload(); await expect(page.getByText("დადასტურება არ გაგზავნილა")).toBeVisible({ timeout: 500 }); }).toPass();
  await fetch("http://localhost:3101/fail", { method: "POST", body: "" });
  await page.locator("summary").click(); await page.getByRole("button", { name: "მეილის ხელახლა გაგზავნა" }).click();
  await expect(page.getByText("დადასტურება არ გაგზავნილა")).toHaveCount(0);
  const all = await mails(id); expect(all.map((m) => m.to.length).sort()).toEqual([1, 2]);
  expect(all.find((m) => m.to.length === 2)!.subject).toBe(`რეზიუმე: CV ${id}`); // the line break in the name is gone
});

test("bad input and robots", async ({ request }) => {
  const post = (kind: string, multipart: Record<string, string | ReturnType<typeof pdf>>, headers: Record<string, string> = freshIp()) => request.post(`/api/forms/${kind}`, { headers, multipart }).then((r) => r.status());
  const id = uid(), good = { name: id, phone: "555123456", message: "m" };
  expect(await post("nope", good)).toBe(404);
  expect(await post("chat", { ...good, phone: "abc" })).toBe(400); expect(await post("chat", { ...good, message: " " })).toBe(400);
  for (const email of ["", "x", "a@b", "a@b.ge,c@d.ge", "a b@c.ge"]) expect(await post("quote", { first: "a", last: "b", email }), email).toBe(400);
  expect(await post("chat", good, { ...freshIp(), "sec-fetch-site": "cross-site" })).toBe(403);
  for (const phone of ["+995-555-12-34-56", "(555) 123.456"]) expect(await post("chat", { name: `phone ${id}`, phone, message: "m" }), phone).toBe(200);
  // no length header (some proxies drop it): still accepted, and still limited
  const chunked = (size: number) => { const f = new FormData(); f.set("name", `phone ${id}`); f.set("phone", "555123456"); f.set("message", "x".repeat(size)); const r = new Request("http://x", { method: "POST", body: f });
    return fetch("http://localhost:3100/api/forms/chat", { method: "POST", headers: { ...freshIp(), "content-type": r.headers.get("content-type")! }, body: r.body, duplex: "half" } as RequestInit).then((x) => x.status); };
  expect(await chunked(10)).toBe(200); expect(await chunked(200_000)).toBe(413);
  expect(await post("cv", { name: id, email: "a@b.ge" })).toBe(415);
  expect(await post("cv", { name: id, email: "a@b.ge", file: pdf("x.exe") })).toBe(415);
  expect(await post("cv", { name: id, email: "a@b.ge", file: pdf("x.docx") })).toBe(415); // a PDF named .docx
  expect(await post("cv", { name: id, email: "a@b.ge", file: { ...pdf(), buffer: Buffer.concat([PDF, Buffer.alloc(6 * 1024 * 1024)]) } })).toBe(413);
  expect(await post("chat", { ...good, hp_check: "http://spam" })).toBe(200); // told "ok", kept nowhere
  expect(await sql`select id from submission where name = ${id}`).toHaveLength(0);
  const one = freshIp(), codes = [];
  for (let i = 0; i < 12; i++) codes.push(await post("chat", { ...good, name: `limit ${id}` }, one));
  expect(codes).toEqual([...Array(10).fill(200), 429, 429]);
});

test("storage time: old entries go with their files, a shorter time asks first", async ({ page, request }) => {
  const old = uid(), mid = uid(), fresh = uid();
  for (const n of [old, mid, fresh]) await sendCv(request, n);
  const [{ file_key }] = await sql`select file_key from submission where name = ${`CV ${old}`}`;
  const left = async () => (await sql`select name from submission where name in ${sql([old, mid, fresh].map((n) => `CV ${n}`))}`).map((r) => r.name);
  await sql`update submission set created_at = now() - interval '7 months' where name = ${`CV ${mid}`}`;
  await sql`update submission set created_at = now() - interval '13 months' where name = ${`CV ${old}`}`;
  await expect.poll(left).toEqual(expect.not.arrayContaining([`CV ${old}`]));
  await expect.poll(async () => (await fetch(`http://127.0.0.1:9100/files-test/${file_key}`)).status).toBe(404);
  await page.goto("/admin/settings");
  await page.getByLabel("რეზიუმეები (თვე)").fill("6"); await page.getByRole("button", { name: "შენახვა", exact: true }).click();
  await expect(page.getByText("ახალი ვადით 1 ძველი ჩანაწერი სამუდამოდ წაიშლება.")).toBeVisible();
  await page.waitForTimeout(1500); expect(await left()).toContain(`CV ${mid}`);
  await page.getByRole("button", { name: "დიახ, შევინახოთ" }).click(); await expect(page.getByText("შენახულია.")).toBeVisible();
  await expect.poll(left).toEqual([`CV ${fresh}`]);
  expect(await (await request.get("/api/forms")).json()).toEqual({ cv: 6, requests: 24 });
});

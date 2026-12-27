import { expect, test } from "@playwright/test";
import { PDF, freshIp, sql, uid } from "./helpers";

test.beforeEach(async ({ context }) => { await context.setExtraHTTPHeaders(freshIp()); });

test("quote: stored for real, and a failure keeps what was typed", async ({ page }) => {
  const id = uid();
  await page.goto("/ka/quote");
  await expect(page.getByText(/თვის შემდეგ წავშლით/).first()).toBeVisible();
  await page.getByLabel("ელ. ფოსტა").fill(`${id}@example.com`); await page.getByLabel("სახელი", { exact: false }).first().fill("ნინო"); await page.getByLabel("გვარი").fill("ბერიძე"); await page.getByLabel("რას გზავნით?").fill(`ტვირთი ${id}`);
  await page.route("**/api/forms/quote", (r) => r.abort());
  await page.getByRole("button", { name: "შეთავაზების მოთხოვნა" }).click();
  await expect(page.getByText("ვერ გაიგზავნა. შეამოწმეთ ინტერნეტი და სცადეთ თავიდან.")).toBeVisible();
  await expect(page.getByLabel("რას გზავნით?")).toHaveValue(`ტვირთი ${id}`);
  await page.unroute("**/api/forms/quote");
  await page.getByRole("button", { name: "შეთავაზების მოთხოვნა" }).click();
  await expect(page.getByRole("heading", { name: "გმადლობთ, ნინო." })).toBeVisible();
  expect((await sql`select kind, lang, name, message from submission where email = ${`${id}@example.com`}`).map((r) => ({ ...r }))).toEqual([{ kind: "quote", lang: "ka", name: "ნინო ბერიძე", message: `ტვირთი ${id}` }]);
});

test("chat", async ({ page }) => {
  const id = uid();
  await page.goto("/contact");
  await page.getByRole("button", { name: "Contact us" }).click();
  const box = page.getByRole("dialog");
  await box.getByLabel("Name").fill("Ann"); await box.getByLabel("Phone number").fill("+995 555 12 34 56"); await box.getByLabel("Message").fill(`Cargo ${id}`);
  await expect(box.getByText(/delete them after 24 months/)).toBeVisible();
  await box.getByRole("button", { name: "Send" }).click();
  await expect(box.getByRole("status")).toContainText("Thanks, Ann!");
  expect((await sql`select phone, lang from submission where message = ${`Cargo ${id}`}`)[0]).toMatchObject({ phone: "+995 555 12 34 56", lang: "en" });
});

test("CV: only a real document is accepted", async ({ page }) => {
  const id = uid();
  await page.goto("/ka/career");
  await page.getByLabel("სახელი და გვარი").fill("გიორგი მაისურაძე"); await page.getByLabel("ელ. ფოსტა").fill(`${id}@example.com`);
  await page.locator("#cv-file").setInputFiles({ name: "cv.pdf", mimeType: "application/pdf", buffer: Buffer.from("MZ not a pdf") });
  await page.getByRole("button", { name: "განაცხადის გაგზავნა" }).click();
  await expect(page.getByText(/ფაილი ვერ წავიკითხეთ/)).toBeVisible();
  await page.locator("#cv-file").setInputFiles({ name: "ჩემი CV.pdf", mimeType: "application/pdf", buffer: PDF });
  await page.getByRole("button", { name: "განაცხადის გაგზავნა" }).click();
  await expect(page.getByRole("heading", { name: "გმადლობთ, გიორგი." })).toBeVisible();
  expect((await sql`select file_name, position from submission where email = ${`${id}@example.com`}`)[0]).toMatchObject({ file_name: "ჩემი CV.pdf", position: "" });
});

import { expect, test } from "@playwright/test";
import { STATE } from "../playwright.config";

test("admin signs in", async ({ page }) => {
  await page.goto("/admin/blog");
  await expect(page).toHaveURL("/admin/login");
  await page.getByLabel("ელფოსტა").fill("admin@example.com");
  await page.getByLabel("პაროლი").fill("admin-password-1");
  await page.getByRole("button", { name: "შესვლა" }).click();
  await expect(page.getByRole("heading", { name: "გამარჯობა, ტესტი" })).toBeVisible();
  await page.context().storageState({ path: STATE });
});

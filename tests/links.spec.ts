import { expect, test } from "@playwright/test";
import { panel } from "./helpers";

test("links: on selected text, typed in the panel, edited, removed", async ({ page }) => {
  await page.goto("/admin/blog/new");
  const box = panel(page).getByRole("textbox", { name: /^ტექსტი \(/ });
  const button = page.getByRole("button", { name: "ბმული", exact: true }), text = page.getByLabel("ბმულის ტექსტი"), href = page.getByLabel("ბმულის მისამართი"), save = page.getByRole("group", { name: "ბმული" }).getByRole("button", { name: "შენახვა" });
  // 1. select a sentence, give it an address, go on typing plain text
  await box.click(); await page.keyboard.type("იხილეთ მსგავსი სტატიები");
  await box.locator("p").click({ clickCount: 3 }); await button.click();
  await expect(text).toHaveValue("იხილეთ მსგავსი სტატიები"); await expect(href).toBeFocused();
  await href.fill("/blog"); await save.click();
  await expect(box).toBeFocused();
  await page.keyboard.type(" და კიდევ ");
  // 2. nothing selected: both are typed in the panel
  await button.click(); await expect(text).toBeFocused(); await save.click(); await expect(page.getByText("ჩაწერეთ მისამართი.")).toBeVisible();
  await text.fill("დაგვიკავშირდით"); await href.fill("weforward.ge/contact"); await page.keyboard.press("Enter"); await expect(box).toBeFocused();
  await page.keyboard.type(" ბოლო");
  await expect(box.locator("p").first()).toHaveText("იხილეთ მსგავსი სტატიები და კიდევ დაგვიკავშირდით ბოლო");
  await expect(box.locator("a")).toHaveText(["იხილეთ მსგავსი სტატიები", "დაგვიკავშირდით"]);
  await expect(box.locator("a").nth(1)).toHaveAttribute("href", "https://weforward.ge/contact");
  page.on("dialog", (d) => { throw new Error(`unexpected question: ${d.message()}`); }); // clicking a link in the text is not leaving
  // 3. click inside a link: change its text and address, then take the link off
  await box.locator("a").first().click(); await button.click();
  await expect(text).toHaveValue("იხილეთ მსგავსი სტატიები"); await expect(href).toHaveValue("/blog");
  await text.fill("იხილეთ სტატიები"); await href.fill("/faq"); await save.click();
  await expect(box.locator("a").first()).toHaveText("იხილეთ სტატიები"); await expect(box.locator("a").first()).toHaveAttribute("href", "/faq");
  await box.locator("a").first().click(); await button.click(); await page.getByRole("button", { name: "ბმულის მოხსნა" }).click();
  await expect(box.locator("a")).toHaveText(["დაგვიკავშირდით"]);
  await expect(box.locator("p").first()).toHaveText("იხილეთ სტატიები და კიდევ დაგვიკავშირდით ბოლო");
});

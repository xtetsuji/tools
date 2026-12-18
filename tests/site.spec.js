import { test, expect } from "@playwright/test";
test("一覧から日の出・日の入りダッシュボードを開く", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "日の出・日の入り 年間ダッシュボード" }).click();
  await expect(page).toHaveURL(/\/sunrise-sunset(?:\.html)?$/);
  await expect(page.locator("#panels .panel").first()).toBeVisible();
});
test("一覧からカレンダーを開き年と祝日を確認", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await page.getByRole("link", { name: "日本の年間カレンダー" }).click();
  await expect(page.locator(".month")).toHaveCount(12);
  await page.locator("#year").fill("2026");
  await page.getByRole("button", { name: "表示" }).click();
  await expect(page.getByText("建国記念の日")).toBeVisible();
  await expect(page.getByText("休日").first()).toBeVisible();
  await page.getByRole("button", { name: "翌年" }).click();
  await expect(page.locator("#year")).toHaveValue("2027");
  expect(errors).toEqual([]);
});
test("日本語の全文検索", async ({ page }) => {
  await page.goto("/");
  await page.locator(".pagefind-ui__search-input").fill("祝日");
  await expect(page.locator(".pagefind-ui__result-link").first()).toBeVisible();
});
test("スマートフォン幅", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/japanese-calendar.html?year=2026");
  await expect(page.locator(".month")).toHaveCount(12);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBeTruthy();
});
test("スライドショーの画像を読み込んで切り替える", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await page.getByRole("link", { name: "slide-interval-show" }).click();
  const svg = (color) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="50" height="50"><rect width="50" height="50" fill="${color}"/></svg>`);
  await page.locator("#file").setInputFiles([
    { name: "red.svg", mimeType: "image/svg+xml", buffer: svg("red") },
    { name: "blue.svg", mimeType: "image/svg+xml", buffer: svg("blue") },
  ]);
  await expect(page.locator("#status")).toContainText("1 / 2");
  await page.locator("#modeSelect").selectOption("cut");
  await page.getByRole("button", { name: "次へ" }).click();
  await expect(page.locator("#status")).toContainText("2 / 2");
  await page.locator("#interval").focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("#status")).toContainText("2 / 2");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
});

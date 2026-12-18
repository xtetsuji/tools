import { test, expect } from '@playwright/test';

test('日本時間の日付、日の出と祝日を表示し、日付を移動できる', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-18T03:00:00Z') });
  await page.goto('/today.html');
  await expect(page.locator('h1')).toContainText('12月18日');
  await expect(page.locator('[data-city="tokyo"] .values')).toContainText('06:45');
  await expect(page.locator('[data-city="tokyo"] .values')).toContainText('16:30');
  await expect(page.locator('[data-city="obihiro"] .values')).toContainText('06:53');
  await expect(page.locator('[data-city="obihiro"] .values')).toContainText('15:54');
  await expect(page.locator('#holidays')).toContainText('11/3 文化の日');
  await expect(page.locator('#holidays')).toContainText('1/11 成人の日');
  await page.getByRole('button', { name: '12月2日（水）' }).click();
  await expect(page.locator('[data-city="tokyo"] .values')).toContainText('06:33');
  await expect(page.locator('[data-city="tokyo"] .values')).toContainText('16:28');
  await expect(page.locator('.now-line')).toHaveCount(0);
});

test('地点と締切を保存し、削除できる', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-18T03:00:00Z') });
  await page.goto('/today.html');
  await page.getByRole('button', { name: '場所を選ぶ（最大3つ）' }).click();
  await page.getByLabel('帯広', { exact: true }).uncheck();
  await expect(page.locator('[data-city]')).toHaveCount(1);
  await page.getByRole('button', { name: '＋ 締切を追加' }).click();
  await page.getByRole('button', { name: '追加する' }).click();
  await expect(page.getByRole('alert')).toHaveText('タイトルを入力してください');
  await page.getByLabel('タイトル').fill('テスト締切');
  await page.getByLabel('日付', { exact: true }).fill('2026-12-20');
  await page.getByRole('button', { name: '追加する' }).click();
  await expect(page.locator('#deadlines')).toContainText('あと 2 日');
  await page.reload();
  await expect(page.locator('[data-city]')).toHaveCount(1);
  await expect(page.locator('#deadlines')).toContainText('テスト締切');
  await page.getByRole('button', { name: 'テスト締切を削除' }).click();
  await expect(page.locator('#deadlines')).toContainText('締切はまだ登録されていません');
});

test('狭い画面でも横にはみ出さない', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/today.html');
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

import { test, expect } from '@playwright/test';

test.use({ timezoneId: 'Asia/Tokyo' });

test('検証日の時刻と都市・年・日付の操作', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-18T03:00:00+09:00') });
  await page.goto('/sunrise-sunset.html');
  const tokyo = page.locator('.detail').filter({ has: page.getByRole('heading', { name: '東京', exact: true }) });
  await expect(tokyo).toContainText('6:17');
  await expect(tokyo).toContainText('6:45');
  await expect(tokyo).toContainText('11:38');
  await expect(tokyo).toContainText('16:30');
  await expect(tokyo).toContainText('16:59');
  await expect(tokyo).toContainText('9時間45分');
  await expect(page.locator('[data-city="sapporo"] .panel-foot')).toContainText('最長 15:22（6/22）／最短 9:00（12/22）／差 6:22');
  await page.getByRole('button', { name: '2028' }).click();
  await expect(page.locator('#date-label')).toContainText('12月17日');
  await page.locator('#date-input').fill('2028-02-29');
  await page.getByRole('button', { name: '2027' }).click();
  await expect(page.locator('#date-input')).toHaveValue('2027-03-01');
  await page.getByRole('button', { name: '全て選ぶ' }).click();
  await expect(page.locator('.panel')).toHaveCount(20);
  await page.getByRole('button', { name: '主要5都市' }).click();
  await expect(page.locator('.panel')).toHaveCount(5);
  await page.getByRole('button', { name: '今日に戻す' }).click();
  await expect(page.locator('#date-input')).toHaveValue('2026-12-18');
});

test('小さい画面で日付をグラフから選択できる', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.clock.install({ time: new Date('2026-12-18T03:00:00+09:00') });
  await page.goto('/sunrise-sunset.html');
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const chart = page.locator('.chart').first();
  await chart.scrollIntoViewIfNeeded();
  const box = await chart.boundingBox();
  await page.mouse.click(box.x + box.width * 0.5, box.y + box.height * 0.5);
  await expect(page.locator('#date-input')).not.toHaveValue('2026-12-18');
});

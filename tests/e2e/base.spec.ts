import { test, expect } from '@playwright/test';

test('404 page carries the site name in header and footer', async ({ page }) => {
  const res = await page.goto('/no-such-page/');
  expect(res?.status()).toBe(404);
  await expect(page.locator('header .name')).toHaveText('Abraham Li');
  await expect(page.locator('footer .name')).toHaveText('Abraham Li');
});

test('page makes no request to another host', async ({ page, baseURL }) => {
  const hosts = new Set<string>();
  page.on('request', (r) => { if (r.url().startsWith('http')) hosts.add(new URL(r.url()).host); });
  await page.goto('/no-such-page/');
  await page.waitForLoadState('networkidle');
  expect([...hosts]).toEqual([new URL(baseURL!).host]);
});

test('Newsreader is served by the site and loads', async ({ page }) => {
  await page.goto('/no-such-page/');
  await page.evaluate(() => document.fonts.ready);
  const loaded = await page.evaluate(() => [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family));
  expect(loaded.some((f) => f.includes('Newsreader'))).toBe(true);
});

import { test, expect } from '@playwright/test';

// The launch state: no posts at all.
test('with no posts the home page has no writing section, but the Blog menu lists every section and each link works', async ({ page, request }) => {
  await page.goto('/');
  await expect(page.locator('#writing')).toHaveCount(0);
  await expect(page.locator('#contact')).toBeVisible();
  const button = page.locator('header .menu > button');
  await expect(button).toHaveText(/Blog/);
  await button.click();
  const links = page.locator('header .panel a');
  await expect(links).toHaveText(['Overview', 'Alignment', 'Interpretability', 'Engineering', 'Science', 'Economics', 'Societal Impacts']);
  for (const href of await links.evaluateAll((els) => els.map((e) => e.getAttribute('href')!))) {
    expect((await request.get(href)).status(), href).toBe(200);
  }
  await page.goto('/zh/');
  await expect(page.locator('header .menu > button')).toHaveText(/博客/);
  await expect(page.locator('header .panel a')).toHaveCount(7);
});

test('phone menu has a Blog entry even with no posts', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 800 } });
  const page = await context.newPage();
  await page.goto('/');
  await page.locator('details.sheet summary').click();
  await expect(page.locator('details.sheet a[href="/writing/"]')).toHaveText('Blog');
  await context.close();
});

test('the hero, about text and questions are present in both languages', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.hero h1')).toContainText('Kepler');
  await expect(page.locator('#about li')).toHaveCount(4);
  await page.goto('/zh/');
  await expect(page.locator('.hero h1')).toContainText('开普勒');
  await expect(page.locator('#about li')).toHaveCount(4);
});

test('with no posts the feed still parses and has no items, and the writing page says so', async ({ page, request }) => {
  const xml = await (await request.get('/rss.xml')).text();
  const items = await page.evaluate((x) => {
    const doc = new DOMParser().parseFromString(x, 'application/xml');
    if (doc.querySelector('parsererror')) throw new Error('feed does not parse');
    return doc.querySelectorAll('item').length;
  }, xml);
  expect(items).toBe(0);
  await page.goto('/writing/');
  await expect(page.locator('.empty')).toHaveText('Nothing here yet.');
});

test('the top bar spans the page: name at the left edge of the content, navigation at the right', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const name = (await page.locator('header a').first().boundingBox())!;
  const nav = (await page.locator('header nav.wide').boundingBox())!;
  const hero = (await page.locator('.hero').boundingBox())!;
  const pad = await page.locator('.hero').evaluate((e) => parseFloat(getComputedStyle(e).paddingLeft));
  expect(Math.abs(name.x - (hero.x + pad))).toBeLessThan(2);
  expect(Math.abs(nav.x + nav.width - (hero.x + hero.width - pad))).toBeLessThan(2);
});

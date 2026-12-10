import { test, expect } from '@playwright/test';

test('each language has its own home page and the switch links between them', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  const toZh = page.locator('header nav.wide .switch a[hreflang="zh"]');
  await expect(toZh).toHaveAttribute('href', '/zh/');
  await toZh.click();
  await expect(page).toHaveURL(/\/zh\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh');
  await expect(page.locator('header nav.wide .switch a[hreflang="en"]')).toHaveAttribute('href', '/');
});

test('a Chinese-only post is listed on the English home page, tagged, linking to its one URL', async ({ page }) => {
  await page.goto('/');
  const item = page.locator('#writing a', { hasText: '示例文章 B' });
  await expect(item).toHaveAttribute('href', '/zh/writing/sample-b/');
  await expect(item.locator('.tag', { hasText: '中文' })).toBeVisible();
});

test('a post with both versions shows the version in the interface language', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#writing a[href="/writing/sample-a/"]')).toContainText('Sample post A');
  await page.goto('/zh/');
  await expect(page.locator('#writing a[href="/zh/writing/sample-a/"]')).toContainText('示例文章 A');
});

test('drafts are not listed', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('body')).not.toContainText('Sample draft');
});

test('writing menu opens on hover, closes on Escape and gives focus back', async ({ page }) => {
  await page.goto('/');
  const button = page.locator('header .menu > button');
  await button.hover();
  await expect(button).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('header .panel a', { hasText: 'Science' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(button).toHaveAttribute('aria-expanded', 'false');
  await expect(button).toBeFocused();
});

test('the Blog menu works from the keyboard and lists every section, with counts where there are posts', async ({ page }) => {
  await page.goto('/');
  const button = page.locator('header .menu > button');
  await button.focus();
  await page.keyboard.press('Enter');
  await expect(button).toHaveAttribute('aria-expanded', 'true');
  const links = page.locator('header .panel a');
  await expect(button).toHaveText(/Blog/);
  await expect(links).toHaveText([/Overview\s*3/, /^Alignment$/, /^Interpretability$/, /Engineering\s*1/, /Science\s*2/, /^Economics$/, /^Societal Impacts$/]);
  await page.keyboard.press('Tab');
  await expect(links.first()).toBeFocused();
});

test('copy email button copies the address and confirms', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  const button = page.locator('#contact button.copy');
  await button.click();
  await expect(button).toHaveClass(/ok/);
  await expect(button.locator('[role="status"]')).toHaveText('Copied');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('lpeihang18@gmail.com');
});

test('with reduced motion the headline is visible at once', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto('/');
  const opacities = await page.locator('.hero h1 .w').evaluateAll((els) => els.map((e) => getComputedStyle(e).opacity));
  expect(opacities.length).toBeGreaterThan(5);
  expect(new Set(opacities)).toEqual(new Set(['1']));
  await context.close();
});

test('moving the pointer over the banner redraws the wave lines', async ({ page }) => {
  await page.goto('/');
  const waves = page.locator('.banner [data-waves]');
  const before = await waves.innerHTML();
  // hover() scrolls the banner into view first; the swell starts near the left third.
  const banner = page.locator('.banner');
  const box = (await banner.boundingBox())!;
  await banner.hover({ position: { x: box.width * 0.1, y: box.height / 2 } });
  await banner.hover({ position: { x: box.width * 0.55, y: box.height / 2 } });
  await expect.poll(async () => (await waves.innerHTML()) !== before).toBe(true);
});

test('phone width: no sideways scroll, and a menu reaches every destination', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 800 } });
  const page = await context.newPage();
  await page.goto('/');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  await page.locator('header .sheet > summary').click();
  const sheet = page.locator('header .sheet');
  await expect(sheet.locator('a[href="/writing/"]')).toBeVisible();
  await expect(sheet.locator('a[href="/#contact"]')).toBeVisible();
  await expect(sheet.locator('a[hreflang="zh"]')).toBeVisible();
  // The language switch sits inside the sheet panel, laid out as a normal row of it.
  const panel = (await sheet.locator('> nav').boundingBox())!;
  const sw = (await sheet.locator('.switch').boundingBox())!;
  expect(sw.y).toBeGreaterThanOrEqual(panel.y);
  expect(sw.y + sw.height).toBeLessThanOrEqual(panel.y + panel.height);
  expect(sw.width).toBeLessThan(panel.width / 2);
  await context.close();
});

test('the home pages do not link to GitHub', async ({ page }) => {
  for (const url of ['/', '/zh/']) {
    await page.goto(url);
    const html = (await page.content()).toLowerCase();
    expect(html).not.toContain('github.com');
  }
});

test('home page makes no request to another host', async ({ page, baseURL }) => {
  const hosts = new Set<string>();
  page.on('request', (r) => { if (r.url().startsWith('http')) hosts.add(new URL(r.url()).host); });
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  expect([...hosts]).toEqual([new URL(baseURL!).host]);
});

test('moving the mouse away does not close the menu while a menu link has keyboard focus', async ({ page }) => {
  await page.goto('/');
  const button = page.locator('header .menu > button');
  await button.hover();
  await page.locator('header .panel a').first().focus();
  await page.mouse.move(5, 600);
  await page.waitForTimeout(400);
  await expect(button).toHaveAttribute('aria-expanded', 'true');
  await page.locator('#contact button.copy').focus();
  await expect(button).toHaveAttribute('aria-expanded', 'false');
});

test('clicking the Writing button after hovering it leaves the menu open', async ({ page }) => {
  await page.goto('/');
  const button = page.locator('header .menu > button');
  await button.hover();
  await expect(button).toHaveAttribute('aria-expanded', 'true');
  await button.click();
  await expect(button).toHaveAttribute('aria-expanded', 'true');
});

test('on a narrow desktop window the open Blog menu stays inside the window', async ({ page }) => {
  await page.setViewportSize({ width: 780, height: 700 });
  await page.goto('/');
  await page.locator('header .menu > button').click();
  const panel = (await page.locator('header .panel').boundingBox())!;
  expect(panel.x).toBeGreaterThanOrEqual(0);
  expect(panel.x + panel.width).toBeLessThanOrEqual(780);
  await expect(page.locator('header .panel a', { hasText: 'Societal Impacts' })).toBeVisible();
});

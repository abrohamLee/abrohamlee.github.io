import { test, expect } from '@playwright/test';

test('a post with two versions has two pages that link to each other', async ({ page }) => {
  await page.goto('/writing/sample-a/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('h1')).toHaveText('Sample post A');
  await expect(page.locator('link[rel="alternate"][hreflang="zh"]')).toHaveAttribute('href', /\/zh\/writing\/sample-a\/$/);
  await page.locator('header nav.wide .switch a[hreflang="zh"]').click();
  await expect(page).toHaveURL(/\/zh\/writing\/sample-a\/$/);
  await expect(page.locator('h1')).toHaveText('示例文章 A');
  await expect(page.locator('header nav.wide .switch a[hreflang="en"]')).toHaveAttribute('href', '/writing/sample-a/');
});

test('a Chinese-only post exists only under /zh and shows no language switch', async ({ page }) => {
  expect((await page.goto('/writing/sample-b/'))?.status()).toBe(404);
  expect((await page.goto('/zh/writing/sample-b/'))?.status()).toBe(200);
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh');
  await expect(page.locator('header .switch')).toHaveCount(0);
  await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(0);
});

test('a draft has no page', async ({ page }) => {
  expect((await page.goto('/writing/sample-draft/'))?.status()).toBe(404);
});

test('contents stay pinned while the meta list scrolls away, and the current section is marked', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 800 });
  await page.goto('/writing/sample-a/');
  const toc = page.locator('.toc');
  await expect(toc.locator('a')).toHaveText([/01\s*First heading/, /02\s*Second heading/, /03\s*Third heading/]);
  await page.locator('#third-heading').scrollIntoViewIfNeeded();
  await page.evaluate(() => document.querySelector('#third-heading')!.scrollIntoView({ block: 'start' }));
  const tocTop = await toc.evaluate((e) => e.getBoundingClientRect().top);
  const metaBottom = await page.locator('.meta-list').evaluate((e) => e.getBoundingClientRect().bottom);
  expect(tocTop).toBeGreaterThanOrEqual(0);
  expect(tocTop).toBeLessThan(200);
  expect(metaBottom).toBeLessThan(0);
  await expect(toc.locator('a[aria-current]')).toHaveText(/Third heading/);
});

test('a bare post has no contents, no paper button, and its closing section is titled Citation', async ({ page }) => {
  await page.goto('/writing/sample-c/');
  await expect(page.locator('.toc')).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Read the paper' })).toHaveCount(0);
  await expect(page.locator('.closing h2')).toHaveText('Citation');
  await expect(page.locator('.closing h3')).toHaveCount(0);
});

test('a full post shows the paper button and acknowledgments', async ({ page }) => {
  await page.goto('/writing/sample-a/');
  await expect(page.getByRole('link', { name: 'Read the paper' })).toHaveAttribute('href', 'https://example.org/paper.pdf');
  await expect(page.locator('.closing h2')).toHaveText('Acknowledgments');
  await expect(page.locator('.closing')).toContainText('Thanks to nobody in particular.');
});

test('citation copy button copies a BibTeX entry with the page URL', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/writing/sample-a/');
  await page.locator('.citebox button.copy').click();
  const text = await page.evaluate(() => navigator.clipboard.readText());
  expect(text.startsWith('@misc{author2026samplea,')).toBe(true);
  expect(text).toContain('url = {https://abrohamlee.github.io/writing/sample-a/}');
  expect(text).toContain('title = {Sample post A}');
});

test('code blocks get a copy button that copies the code', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/writing/sample-a/');
  const block = page.locator('.prose .code').first();
  await block.hover();
  await block.locator('button.copy').click();
  expect((await page.evaluate(() => navigator.clipboard.readText())).trim()).toBe('print("sample")');
});

test('focusing a footnote reference shows the footnote text, and the list stays at the end', async ({ page }) => {
  await page.goto('/writing/sample-a/');
  const ref = page.locator('.prose sup a').first();
  await ref.focus();
  const tip = page.locator('.prose .fn-tip').first();
  await expect(tip).toBeVisible();
  await expect(tip).toHaveText('The text of the sample footnote.');
  await expect(page.locator('.prose .footnotes li')).toHaveCount(1);
});

test('figures are numbered and labelled in the page language', async ({ page }) => {
  const label = (n: number) => page.locator('.prose figure.fig figcaption b').nth(n).evaluate((e) => getComputedStyle(e, '::before').content);
  await page.goto('/writing/sample-a/');
  await expect(page.locator('.prose figure.fig')).toHaveCount(2);
  expect(await label(0)).toBe('"FIGURE 1"');
  expect(await label(1)).toBe('"FIGURE 2"');
  await page.goto('/zh/writing/sample-a/');
  expect(await label(0)).toBe('"图 1"');
});

test('math is rendered by KaTeX with fonts from this site', async ({ page }) => {
  await page.goto('/writing/sample-a/');
  await expect(page.locator('.prose .katex-display')).toHaveCount(1);
  await page.evaluate(() => document.fonts.ready);
  const katexFonts = await page.evaluate(() => [...document.fonts].filter((f) => f.family.includes('KaTeX') && f.status === 'loaded').length);
  expect(katexFonts).toBeGreaterThan(0);
});

test('share image exists and is a PNG; share tags are set', async ({ page, request }) => {
  await page.goto('/writing/sample-a/');
  const image = await page.locator('meta[property="og:image"]').getAttribute('content');
  expect(image).toBe('https://abrohamlee.github.io/og/sample-a.png');
  const res = await request.get('/og/sample-a.png');
  expect(res.status()).toBe(200);
  expect(res.headers()['content-type']).toBe('image/png');
  expect((await res.body()).subarray(1, 4).toString()).toBe('PNG');
  await expect(page.locator('meta[property="og:description"]')).toHaveAttribute('content', /sample post with headings/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://abrohamlee.github.io/writing/sample-a/');
});

test('previous and next link to the neighbouring posts', async ({ page }) => {
  await page.goto('/writing/sample-a/');
  await expect(page.locator('.next a')).toHaveCount(2);
  await expect(page.locator('.next a').first()).toHaveAttribute('href', '/writing/sample-c/');
  await expect(page.locator('.next a').last()).toHaveAttribute('href', '/zh/writing/sample-b/');
});

test('post page makes no request to another host', async ({ page, baseURL }) => {
  const hosts = new Set<string>();
  page.on('request', (r) => { if (r.url().startsWith('http')) hosts.add(new URL(r.url()).host); });
  await page.goto('/writing/sample-a/');
  await page.waitForLoadState('networkidle');
  expect([...hosts]).toEqual([new URL(baseURL!).host]);
});

test('phone width: no sideways scroll and the contents bar expands', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 800 } });
  const page = await context.newPage();
  await page.goto('/writing/sample-a/');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  const bar = page.locator('details.toc-bar');
  await expect(bar).toBeVisible();
  await bar.locator('summary').click();
  await expect(bar.locator('a', { hasText: 'Second heading' })).toBeVisible();
  await context.close();
});

test('wide figures never overlap the contents or the side column', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/writing/sample-a/');
  const box = async (sel: string) => (await page.locator(sel).first().boundingBox())!;
  const fig = await box('.prose figure.fig');
  const left = await box('.side.left');
  const right = await box('.side.right');
  expect(fig.x).toBeGreaterThanOrEqual(left.x + left.width);
  expect(fig.x + fig.width).toBeLessThanOrEqual(right.x);
});

test('a code block inside a list also gets a copy button', async ({ page }) => {
  await page.goto('/writing/sample-a/');
  await expect(page.locator('.prose li .code button.copy')).toHaveCount(1);
});

test('Escape hides an open footnote card; focusing the reference again shows it', async ({ page }) => {
  await page.goto('/writing/sample-a/');
  const ref = page.locator('.prose sup a').first();
  const tip = page.locator('.prose .fn-tip').first();
  await ref.focus();
  await expect(tip).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(tip).toBeHidden();
  await page.locator('.toc a').first().focus();
  await ref.focus();
  await expect(tip).toBeVisible();
});

test('Escape also hides a footnote card that was opened by hovering', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/writing/sample-a/');
  const tip = page.locator('.prose .fn-tip').first();
  await page.locator('.prose sup a').first().hover();
  await expect(tip).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(tip).toBeHidden();
});

test("a post with its own cover uses that cover as its share image", async ({ page }) => {
  await page.goto('/writing/sample-c/');
  const corner = await page.evaluate(async () => {
    const img = new Image();
    img.src = '/og/sample-c.png';
    await img.decode();
    const c = document.createElement('canvas');
    c.width = img.width; c.height = img.height;
    const g = c.getContext('2d')!;
    g.drawImage(img, 0, 0);
    return [img.width, img.height, ...g.getImageData(4, 4, 1, 1).data.slice(0, 3)];
  });
  expect(corner).toEqual([1200, 630, 0xeb, 0xe9, 0xdf]);
});

test('the share image never comes from a draft version', async ({ request }) => {
  // sample-b is published in Chinese; its English version is a draft with its own cover.
  const res = await request.get('/og/sample-b.png');
  const own = await request.get('/og/sample-c.png');
  expect(res.status()).toBe(200);
  expect((await res.body()).equals(await own.body())).toBe(false);
});

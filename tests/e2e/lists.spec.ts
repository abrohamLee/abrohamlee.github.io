import { test, expect } from '@playwright/test';

test('the writing page lists every published post, newest first', async ({ page }) => {
  await page.goto('/writing/');
  await expect(page.locator('.rows a .t')).toHaveText(['示例文章 B', 'Sample post A', 'Sample post C']);
  await expect(page.locator('body')).not.toContainText(/draft/i);
  await page.goto('/zh/writing/');
  await expect(page.locator('.rows a .t')).toHaveText(['示例文章 B', '示例文章 A', 'Sample post C']);
});

test('a section page lists only its posts, and the menu count matches', async ({ page }) => {
  await page.goto('/writing/section/science/');
  await expect(page.locator('h1')).toHaveText('Science');
  await expect(page.locator('.rows a .t')).toHaveText(['Sample post A', 'Sample post C']);
  const menuCount = await page.locator('header .panel a[href="/writing/section/science/"] small').textContent();
  expect(Number(menuCount)).toBe(2);
  await expect(page.locator('.chips a[aria-current="page"]')).toContainText('Science');
});

test('a section with no posts still has a page that says so', async ({ page }) => {
  expect((await page.goto('/writing/section/economics/'))?.status()).toBe(200);
  await expect(page.locator('h1')).toHaveText('Economics');
  await expect(page.locator('.empty')).toHaveText('Nothing here yet.');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
});

test('the feed is valid XML with absolute links, and Chinese-only posts link to /zh', async ({ page, request }) => {
  const xml = await (await request.get('/rss.xml')).text();
  const links = await page.evaluate((x) => {
    const doc = new DOMParser().parseFromString(x, 'application/xml');
    if (doc.querySelector('parsererror')) throw new Error('feed does not parse');
    return [...doc.querySelectorAll('item > link')].map((l) => l.textContent);
  }, xml);
  expect(links).toEqual([
    'https://abrohamlee.github.io/zh/writing/sample-b/',
    'https://abrohamlee.github.io/writing/sample-a/',
    'https://abrohamlee.github.io/writing/sample-c/',
  ]);
  const zh = await (await request.get('/zh/rss.xml')).text();
  expect(zh).toContain('https://abrohamlee.github.io/zh/writing/sample-a/');
  expect(zh).toContain('<title>示例文章 A</title>');
});

test('the research page shows papers that are not hidden, and no empty Talks heading', async ({ page }) => {
  await page.goto('/research/');
  await expect(page.locator('.papers h3')).toHaveText(['Sample paper one']);
  await expect(page.locator('body')).not.toContainText('Sample hidden paper');
  await expect(page.getByRole('heading', { name: 'Talks' })).toHaveCount(0);
  await expect(page.locator('header nav.wide a.pill[href="/research/"]')).toHaveAttribute('aria-current', 'page');
});

test('the sitemap lists pages in both languages', async ({ request }) => {
  const xml = await (await request.get('/sitemap-0.xml')).text();
  expect(xml).toContain('https://abrohamlee.github.io/writing/sample-a/');
  expect(xml).toContain('https://abrohamlee.github.io/zh/writing/sample-b/');
});

test('every internal link on the main pages leads somewhere', async ({ page, request }) => {
  const seen = new Set<string>();
  for (const start of ['/', '/zh/', '/writing/', '/zh/writing/', '/research/', '/writing/sample-a/', '/zh/writing/sample-b/']) {
    await page.goto(start);
    const hrefs = await page.locator('a[href], link[rel="alternate"][href], link[rel="icon"][href]').evaluateAll((els) => els.map((e) => (e as HTMLAnchorElement).href));
    for (const h of hrefs) {
      const u = new URL(h);
      if (u.protocol.startsWith('http') && (u.host === new URL(page.url()).host || u.host === 'abrohamlee.github.io')) seen.add(u.pathname);
    }
  }
  expect(seen.size).toBeGreaterThan(10);
  for (const path of seen) expect((await request.get(path)).status(), path).toBe(200);
});

test('on a short page the footer still sits at the bottom of the window', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1200 });
  await page.goto('/research/');
  const footer = (await page.locator('body > footer').boundingBox())!;
  expect(Math.round(footer.y + footer.height)).toBe(1200);
});

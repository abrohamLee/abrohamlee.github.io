import { expect, test } from 'vitest';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import rehypeStringify from 'rehype-stringify';
import { remarkFigure } from '../../src/plugins/remark-figure';

const render = async (md: string) => String(await unified().use(remarkParse).use(remarkFigure).use(remarkRehype).use(rehypeStringify).process(md));

test('an image alone in a paragraph becomes a numbered figure with its alt text as caption', async () => {
  const html = await render('Intro.\n\n![First caption](a.png)\n\nText with ![inline](b.png) image.\n\n![Second caption](c.png)\n');
  const figures = [...html.matchAll(/<figure class="fig">(.*?)<\/figure>/gs)].map((m) => m[1]);
  expect(figures).toHaveLength(2);
  expect(figures[0]).toContain('<img src="a.png" alt="First caption">');
  expect(figures[0]).toContain('<figcaption><b data-fig="1"></b><span>First caption</span></figcaption>');
  expect(figures[1]).toContain('<b data-fig="2"></b><span>Second caption</span>');
});

test('an inline image stays inside its paragraph', async () => {
  const html = await render('Text with ![inline](b.png) image.\n');
  expect(html).not.toContain('<figure');
  expect(html).toContain('<p>Text with <img src="b.png" alt="inline"> image.</p>');
});

test('an image without alt text gets a figure and a label but no empty caption text', async () => {
  const html = await render('![](a.png)\n');
  expect(html).toContain('<figcaption><b data-fig="1"></b></figcaption>');
});

test('a linked image alone in a paragraph is also a figure and keeps its link', async () => {
  const html = await render('[![Cap](a.png)](https://example.org)\n');
  expect(html).toMatch(/<figure class="fig"><a href="https:\/\/example.org"><img src="a.png" alt="Cap"><\/a><figcaption>/);
});

test('a reference-style image alone in a paragraph is a figure too', async () => {
  const html = await render('![Ref caption][plot]\n\n[plot]: a.png\n');
  expect(html).toContain('<figure class="fig"><img src="a.png" alt="Ref caption"><figcaption><b data-fig="1"></b><span>Ref caption</span></figcaption></figure>');
});

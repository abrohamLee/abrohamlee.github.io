import { expect, test } from 'vitest';
import { bibtex } from '../../src/lib/bibtex';
import type { PostVersion } from '../../src/lib/posts';

const base: PostVersion = { slug: 'my-post-2', lang: 'en', title: 'Plain title', date: new Date('2026-11-24'), section: 'science', topics: [], summary: '', authors: ['Abraham Li'], draft: false };
const balanced = (s: string) => {
  let depth = 0;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '\\') { i++; continue; }
    if (s[i] === '{') depth++;
    if (s[i] === '}') depth--;
    if (depth < 0) return false;
  }
  return depth === 0;
};

test('produces a misc entry with key, author, year and url', () => {
  const out = bibtex(base, 'https://example.org/writing/my-post-2/');
  expect(out.startsWith('@misc{li2026mypost2,')).toBe(true);
  expect(out).toContain('author = {Li, Abraham}');
  expect(out).toContain('year = {2026}');
  expect(out).toContain('howpublished = {Personal blog}');
  expect(out).toContain('url = {https://example.org/writing/my-post-2/}');
});

test('escapes characters that would break BibTeX and keeps braces balanced', () => {
  const out = bibtex({ ...base, title: 'A {brace} & "quote" 中文’s 100%' }, 'https://example.org/x/');
  expect(out).toContain('title = {A \\{brace\\} \\& "quote" 中文’s 100\\%}');
  expect(balanced(out)).toBe(true);
});

test('joins several authors with "and" and keys on the first family name', () => {
  const out = bibtex({ ...base, authors: ['Ada B. Lovelace', 'Abraham Li'] }, 'https://example.org/x/');
  expect(out).toContain('author = {Lovelace, Ada B. and Li, Abraham}');
  expect(out).toMatch(/^@misc\{lovelace2026/);
});

test('key is ascii even when the author name or slug is not', () => {
  const out = bibtex({ ...base, slug: 'ünï-code', authors: ['李 明'] }, 'https://example.org/x/');
  expect(out.match(/^@misc\{([^,]+),/)![1]).toMatch(/^[a-z]+\d{4}[a-z0-9]+$/);
});

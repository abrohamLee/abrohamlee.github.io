import { describe, expect, test } from 'vitest';
import { alternateOf, groupPosts, neighbours, postUrl, related, sectionCounts, versionFor, type PostVersion } from '../../src/lib/posts';

const v = (slug: string, lang: 'en' | 'zh', date: string, section: string, extra: Partial<PostVersion> = {}): PostVersion => ({
  slug, lang, title: `${slug}-${lang}`, date: new Date(date), section, topics: [], summary: '', authors: ['Test Author'], draft: false, ...extra,
});
const versions = [
  v('a', 'en', '2026-03-10', 'science', { topics: ['x'] }),
  v('a', 'zh', '2026-03-10', 'science', { topics: ['x'] }),
  v('b', 'zh', '2026-04-02', 'engineering', { topics: ['x'] }),
  v('c', 'en', '2026-02-01', 'science'),
  v('d', 'en', '2026-05-01', 'science', { draft: true }),
];
const posts = groupPosts(versions, { includeDrafts: false });
const bySlug = (s: string) => posts.find((p) => p.slug === s)!;

describe('groupPosts', () => {
  test('merges two language versions into one post', () => {
    expect(Object.keys(bySlug('a').versions).sort()).toEqual(['en', 'zh']);
  });
  test('drops drafts unless asked to include them', () => {
    expect(posts.map((p) => p.slug)).toEqual(['b', 'a', 'c']);
    expect(groupPosts(versions, { includeDrafts: true }).map((p) => p.slug)).toEqual(['d', 'b', 'a', 'c']);
  });
  test('a post whose only version is a draft disappears, a post with one published version stays', () => {
    const mixed = [v('m', 'en', '2026-01-01', 'science'), v('m', 'zh', '2026-01-01', 'science', { draft: true })];
    const out = groupPosts(mixed, { includeDrafts: false });
    expect(out).toHaveLength(1);
    expect(Object.keys(out[0].versions)).toEqual(['en']);
  });
});

test('postUrl puts English at /writing and Chinese under /zh', () => {
  expect(postUrl('x', 'en')).toBe('/writing/x/');
  expect(postUrl('x', 'zh')).toBe('/zh/writing/x/');
});

describe('single-language posts', () => {
  test('versionFor falls back to the only version', () => {
    expect(versionFor(bySlug('b'), 'en').lang).toBe('zh');
    expect(versionFor(bySlug('a'), 'zh').lang).toBe('zh');
  });
  test('alternateOf is undefined without a second version', () => {
    expect(alternateOf(bySlug('b'), 'zh')).toBeUndefined();
    expect(alternateOf(bySlug('a'), 'en')).toEqual({ lang: 'zh', href: '/zh/writing/a/' });
  });
});

test('sectionCounts counts a post once however many languages it has', () => {
  expect(sectionCounts(posts)).toEqual({ science: 2, engineering: 1 });
});

test('neighbours follow list order: prev is older, next is newer', () => {
  expect(neighbours(posts, 'a').prev?.slug).toBe('c');
  expect(neighbours(posts, 'a').next?.slug).toBe('b');
  expect(neighbours(posts, 'b').next).toBeUndefined();
});

describe('related', () => {
  test('never returns the post itself and respects the limit', () => {
    const r = related(posts, 'a', 1);
    expect(r).toHaveLength(1);
    expect(r[0].slug).not.toBe('a');
  });
  test('prefers the same section over a shared topic', () => {
    expect(related(posts, 'a', 2).map((p) => p.slug)).toEqual(['c', 'b']);
  });
  test('returns nothing for an unrelated post', () => {
    const lone = groupPosts([...versions, v('z', 'en', '2026-01-01', 'economics')], { includeDrafts: false });
    expect(related(lone, 'z', 3)).toEqual([]);
  });
});

test('a published post that still has the TODO summary from ./new stops the build', () => {
  const todo = v('e', 'en', '2026-06-01', 'science', { summary: 'TODO: one sentence' });
  expect(() => groupPosts([todo], { includeDrafts: false })).toThrow(/summary/);
  expect(groupPosts([{ ...todo, draft: true }], { includeDrafts: true })).toHaveLength(1);
});

test('two versions of one post in different sections stop the build', () => {
  expect(() => groupPosts([v('f', 'en', '2026-06-01', 'science'), v('f', 'zh', '2026-06-01', 'economics')], { includeDrafts: false })).toThrow(/section/);
});

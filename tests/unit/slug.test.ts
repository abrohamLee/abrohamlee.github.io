import { expect, test } from 'vitest';
import { slugFromTitle } from '../../src/lib/slug';

test('an English title becomes lowercase words joined by hyphens', () => {
  expect(slugFromTitle('Why TabPFN can read a curve!')).toBe('why-tabpfn-can-read-a-curve');
});
test('a title with no ASCII letters or digits gives null', () => {
  expect(slugFromTitle('训练曲线')).toBeNull();
  expect(slugFromTitle('  —— ')).toBeNull();
});
test('only the ASCII words of a mixed title are kept', () => {
  expect(slugFromTitle('TabPFN 为什么')).toBe('tabpfn');
});
test('the slug is at most 60 characters and never starts or ends with a hyphen', () => {
  const slug = slugFromTitle('-- ' + 'word '.repeat(30) + ' --')!;
  expect(slug.length).toBeLessThanOrEqual(60);
  expect(slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  expect(slugFromTitle("It's 2026: now what?")).toBe('its-2026-now-what');
});

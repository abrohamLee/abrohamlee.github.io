import { describe, expect, test } from 'vitest';
import { bannerSvg, coverSvg, paperPlaceholderSvg, wavesPath } from '../../src/lib/art';

const ids = (svg: string) => [...svg.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
// Well-formed enough for a browser: every opened element is closed, in order.
function wellFormed(svg: string): boolean {
  const stack: string[] = [];
  for (const m of svg.matchAll(/<(\/?)([a-zA-Z]+)[^>]*?(\/?)>/g)) {
    if (m[3]) continue;
    if (m[1]) { if (stack.pop() !== m[2]) return false; } else stack.push(m[2]);
  }
  return stack.length === 0;
}

describe('coverSvg', () => {
  test('is the same for the same seed and different for another', () => {
    expect(coverSvg('a')).toBe(coverSvg('a'));
    expect(coverSvg('a')).not.toBe(coverSvg('b'));
  });
  test('is a well-formed svg at the requested size with no NaN', () => {
    for (const seed of ['a', 'tabpfn-curves', '中文', '']) {
      const svg = coverSvg(seed, { width: 1200, height: 630 });
      expect(svg.startsWith('<svg')).toBe(true);
      expect(svg).toContain('viewBox="0 0 1200 630"');
      expect(wellFormed(svg)).toBe(true);
      expect(svg).not.toMatch(/NaN|undefined|Infinity/);
    }
  });
  test('clip ids are unique inside one svg and across svgs on a page', () => {
    const all: string[] = [];
    for (let i = 0; i < 200; i++) {
      const one = ids(coverSvg(`seed-${i}`));
      expect(new Set(one).size).toBe(one.length);
      all.push(...one);
    }
    expect(new Set(all).size).toBe(all.length);
  });
  test('every clip-path reference points at an id defined in the same svg', () => {
    const svg = coverSvg('refs');
    const defined = new Set(ids(svg));
    for (const m of svg.matchAll(/url\(#([^)]+)\)/g)) expect(defined.has(m[1])).toBe(true);
  });
});

test('bannerSvg returns the wave block geometry the client redraws', () => {
  const { svg, waves } = bannerSvg();
  expect(wellFormed(svg)).toBe(true);
  expect(svg).toContain('data-waves');
  expect(waves.w).toBeGreaterThan(0);
  expect(wavesPath(waves.seed, waves.x, waves.y, waves.w, waves.h, 300)).not.toBe(wavesPath(waves.seed, waves.x, waves.y, waves.w, waves.h, 500));
});

test('paperPlaceholderSvg is deterministic and well formed', () => {
  expect(paperPlaceholderSvg('p')).toBe(paperPlaceholderSvg('p'));
  expect(wellFormed(paperPlaceholderSvg('p'))).toBe(true);
});

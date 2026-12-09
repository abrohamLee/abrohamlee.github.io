import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { load } from 'js-yaml';
import { beforeEach, expect, test } from 'vitest';
import { sections } from '../../src/lib/data';

let dir: string;
beforeEach(() => { dir = mkdtempSync(path.join(tmpdir(), 'new-post-')); });
const run = (...args: string[]) =>
  spawnSync('node', ['scripts/new-post.mjs', ...args], { env: { ...process.env, POSTS_DIR: dir }, encoding: 'utf8', input: '' });
const frontmatter = (file: string) => load(/^---\n([\s\S]*?)\n---\n/.exec(readFileSync(file, 'utf8'))![1]) as Record<string, unknown>;

test('an English title creates a draft post with valid frontmatter', () => {
  const r = run('Why curves bend: a note');
  expect(r.status).toBe(0);
  const file = path.join(dir, 'why-curves-bend-a-note', 'index.md');
  const fm = frontmatter(file);
  expect(fm.title).toBe('Why curves bend: a note');
  expect(fm.lang).toBe('en');
  expect(fm.draft).toBe(true);
  expect(Number.isNaN(new Date(fm.date as string).getTime())).toBe(false);
  expect(String(fm.date instanceof Date ? fm.date.toISOString() : fm.date)).toMatch(/^\d{4}-\d{2}-\d{2}/);
  expect(sections().map((s) => s.id)).toContain(fm.section);
  expect(String(fm.summary).startsWith('TODO')).toBe(true);
  expect(r.stdout).toContain(file);
  // The starter text must not point at an image that does not exist: that breaks preview.
  expect(readFileSync(file, 'utf8')).not.toMatch(/!\[/);
});

test('a Chinese title with a slug argument creates a Chinese post', () => {
  expect(run('训练曲线里有什么', 'whats-in-a-curve').status).toBe(0);
  expect(frontmatter(path.join(dir, 'whats-in-a-curve', 'index.md')).lang).toBe('zh');
});

test('a Chinese title with no slug and no terminal exits 2 and creates nothing', () => {
  const r = run('训练曲线');
  expect(r.status).toBe(2);
  expect(r.stderr).toMatch(/slug/);
  expect(readdirSync(dir)).toEqual([]);
});

test('an existing slug exits 1 and leaves the first file untouched', () => {
  run('First title', 'same');
  const file = path.join(dir, 'same', 'index.md');
  const before = readFileSync(file, 'utf8');
  const r = run('Second title', 'same');
  expect(r.status).toBe(1);
  expect(readFileSync(file, 'utf8')).toBe(before);
});

test('a slug that is not lowercase-and-hyphens exits 1', () => {
  for (const bad of ['Bad Slug', '../escape', 'a--b', '-a']) {
    expect(run('Title', bad).status, bad).toBe(1);
  }
  expect(readdirSync(dir)).toEqual([]);
  expect(existsSync(path.join(dir, '..', 'escape'))).toBe(false);
});

test('no title exits 1 with usage', () => {
  const r = run();
  expect(r.status).toBe(1);
  expect(r.stderr).toMatch(/new "/);
});

test('a Chinese title that happens to contain an ASCII word still asks for a slug', () => {
  const r = run('TabPFN 为什么能读懂一条训练曲线');
  expect(r.status).toBe(2);
  expect(readdirSync(dir)).toEqual([]);
});

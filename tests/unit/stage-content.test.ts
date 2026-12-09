import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { expect, test } from 'vitest';

const script = path.resolve('scripts/stage-content.mjs');
const post = (draft: string | false, body = 'Body') => `---\ntitle: T\n${draft ? `${draft}\n` : ''}---\n${body}\n`;

function repo() {
  const root = mkdtempSync(path.join(tmpdir(), 'stage-'));
  const git = (...a: string[]) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.invalid', ...a], { cwd: root, encoding: 'utf8' });
  const write = (file: string, text: string) => {
    mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    writeFileSync(path.join(root, file), text);
  };
  git('init', '-q');
  const stage = () => spawnSync('node', [script], { cwd: root, encoding: 'utf8' });
  const staged = () => git('diff', '--cached', '--name-only').trim().split('\n').filter(Boolean).sort();
  return { root, git, write, stage, staged };
}

test('publishing stages finished posts, the files they use, and site data; never drafts or anything else', () => {
  const { write, stage, staged } = repo();
  write('src/content/posts/ready/index.md', post(false, '![Fig](./fig.png)'));
  write('src/content/posts/ready/fig.png', 'x');
  write('src/content/posts/ready/notes.md', 'private notes');
  write('src/content/posts/ready/unused.png', 'x');
  write('src/content/posts/wip/index.md', post('draft: true'));
  write('src/content/posts/wip2/index.md', post('draft: True  # soon'));
  write('src/content/posts/wip3/index.md', post('"draft": true'));
  write('src/content/posts/half/index.md', post(false));
  write('src/content/posts/half/index.zh.md', post('draft: true', '![图](./zh-only.png)'));
  write('src/content/posts/half/zh-only.png', 'x');
  write('src/content/posts/zh-only/index.zh.md', post(false));
  write('src/data/site.yaml', 'name: x\n');
  write('public/papers/shot.png', 'x');
  write('notes/private.md', 'secret');
  write('src/lib/code.ts', 'export {}\n');
  const r = stage();
  expect(r.status, r.stderr).toBe(0);
  expect(staged()).toEqual([
    'public/papers/shot.png',
    'src/content/posts/half/index.md',
    'src/content/posts/ready/fig.png',
    'src/content/posts/ready/index.md',
    'src/content/posts/zh-only/index.zh.md',
    'src/data/site.yaml',
  ]);
  for (const name of ['wip', 'wip2', 'wip3', 'unused.png', 'notes.md']) expect(r.stdout).toContain(name);
});

test('turning a published post back into a draft is staged, so the live site drops it; deleting one is staged too', () => {
  const { root, git, write, stage, staged } = repo();
  write('src/content/posts/old/index.md', post(false));
  write('src/content/posts/gone/index.md', post(false));
  git('add', '-A'); git('commit', '-q', '-m', 'first');
  write('src/content/posts/old/index.md', post('draft: true'));
  rmSync(path.join(root, 'src/content/posts/gone'), { recursive: true });
  expect(stage().status).toBe(0);
  expect(staged()).toEqual(['src/content/posts/gone/index.md', 'src/content/posts/old/index.md']);
});

test('it refuses to run when something else is already staged', () => {
  const { git, write, stage, staged } = repo();
  write('src/lib/code.ts', 'export {}\n');
  git('add', 'src/lib/code.ts');
  write('src/content/posts/ready/index.md', post(false));
  const r = stage();
  expect(r.status).toBe(1);
  expect(r.stderr).toMatch(/already staged/);
  expect(staged()).toEqual(['src/lib/code.ts']);
});

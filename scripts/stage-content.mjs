#!/usr/bin/env node
// Stage what ./publish is allowed to publish: finished posts and the files they use, site data, public files.
// Drafts stay on this machine, and so does everything else (code is committed separately, after review).
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { load } from 'js-yaml';

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' });
const POSTS = 'src/content/posts';
const VERSION = /^index(\.(en|zh))?\.md$/;

if (git('diff', '--cached', '--name-only').trim()) {
  console.error('Some changes are already staged in git. Commit or unstage them first; ./publish only commits posts and site data. Nothing was changed.');
  process.exit(1);
}

/** Same reading of `draft` as the site build: YAML frontmatter, true means draft. Unreadable counts as draft. */
function isDraft(file) {
  try {
    const m = /^---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(file, 'utf8'));
    return !m || load(m[1])?.draft === true;
  } catch {
    return true;
  }
}

const tracked = new Set(git('ls-files', '--', POSTS, 'src/data', 'public').split('\n').filter(Boolean));
const add = [];
const skipped = [];

// Changes to files that are already public, including deletions and a post turned back into a draft.
if (tracked.size) git('add', '-u', '--', ...tracked);

for (const p of ['src/data', 'public']) if (existsSync(p)) add.push(p);

for (const slug of existsSync(POSTS) ? readdirSync(POSTS).sort() : []) {
  const dir = path.join(POSTS, slug);
  if (!statSync(dir).isDirectory()) continue;
  const files = readdirSync(dir, { recursive: true }).map(String).filter((f) => statSync(path.join(dir, f)).isFile());
  const ready = files.filter((f) => VERSION.test(f) && !isDraft(path.join(dir, f)));
  if (!ready.length) {
    if (!files.some((f) => tracked.has(path.join(dir, f)))) skipped.push(`${slug} (draft)`);
    continue;
  }
  const text = ready.map((f) => readFileSync(path.join(dir, f), 'utf8')).join('\n');
  for (const f of files) {
    const file = path.join(dir, f);
    if (ready.includes(f)) add.push(file);
    else if (tracked.has(file)) continue;
    else if (VERSION.test(f)) skipped.push(`${slug}/${f} (draft)`);
    else if (text.includes(f.split(path.sep).join('/'))) add.push(file); // only files a finished version mentions
    else skipped.push(`${slug}/${f} (not used by a finished version)`);
  }
}

if (add.length) git('add', '--', ...add);
if (skipped.length) console.log(`Left out:\n${skipped.map((s) => `  ${s}`).join('\n')}`);

#!/usr/bin/env node
// ./new "<title>" [slug]  — create a draft post folder with its frontmatter filled in.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { createInterface } from 'node:readline/promises';
import { slugFromTitle } from '../src/lib/slug.ts';

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const fail = (code, message) => { console.error(message); process.exit(code); };

const [title, slugArg] = process.argv.slice(2).map((a) => a.trim());
if (!title) fail(1, 'Usage: ./new "<title>" [slug]');

const CJK = /[\u3400-\u9fff\uf900-\ufaff]/;
// A title with Chinese in it never gets an automatic folder name: the leftover ASCII words would be a poor one.
let slug = slugArg || (CJK.test(title) ? null : slugFromTitle(title));
if (!slug) {
  if (!process.stdin.isTTY) fail(2, `Cannot make a folder name from "${title}". Give a slug: ./new "${title}" my-post-name`);
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  slug = (await rl.question('Folder name for this post (lowercase letters, digits, hyphens): ')).trim();
  rl.close();
}
if (!SLUG.test(slug)) fail(1, `"${slug}" is not a valid folder name: use lowercase letters, digits and single hyphens, like my-post-name.`);

const postsDir = path.resolve(process.env.POSTS_DIR ?? 'src/content/posts');
const dir = path.join(postsDir, slug);
if (existsSync(dir)) fail(1, `A post named "${slug}" already exists at ${dir}. Pick another name.`);

const lang = CJK.test(title) ? 'zh' : 'en';
const now = new Date();
const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
const file = path.join(dir, 'index.md');
mkdirSync(dir, { recursive: true });
writeFileSync(file, `---
title: ${JSON.stringify(title)}
date: ${today}
lang: ${lang}
section: science          # alignment | interpretability | engineering | science | economics | societal-impacts
topics: []
summary: "TODO: one sentence that says what this post shows"
# paper: https://...      # adds the "Read the paper" button
# cover: ./cover.png      # otherwise a cover is drawn for you
# acknowledgments: |
#   Thanks to ...
draft: true               # delete this line when the post is ready
---

Write here.
`, { flag: 'wx' });
console.log(`Created ${file}\nRun ./preview to see it while you write.`);

# Abraham Li's personal site

Astro static site, deployed to GitHub Pages from `main`. Design: `docs/superpowers/specs/2026-12-09-personal-site-design.md`.

## Writing a post

```
./new "Title of the post"        # English title -> folder name is made from it
./new "中文标题" folder-name       # Chinese title -> give the folder name yourself
./preview                         # local preview; drafts show here only
./publish                         # build, commit, push (deploys)
```

A post is one folder in `src/content/posts/<slug>/`:

- `index.md` — the original, in whichever language it was written (`lang: en` or `lang: zh`).
- `index.zh.md` or `index.en.md` — the other language, if there is one. Same folder, same slug.
- images next to it, used as `![Caption](./figure.png)`. An image alone in a paragraph becomes a numbered figure and its alt text is the caption.

Frontmatter: `title`, `date`, `lang`, `section` (an id from `src/data/sections.yaml`), `summary` (one sentence; shown on cards, in feeds and share previews), optional `topics`, `paper` (URL; adds "Read the paper"), `cover` (image; otherwise one is drawn), `acknowledgments`, `authors`, `draft`.

URLs: English at `/writing/<slug>/`, Chinese at `/zh/writing/<slug>/`. A post with one language has one page and no language switch.

Math is `$...$` and `$$...$$`. Footnotes are `[^name]`. `##` headings make the contents list.

## When the user says "发布这篇" / "publish this"

1. Read the post. Remove `draft: true`. Check the summary is a real sentence (a `TODO` summary fails the build).
2. Unless the user says not to, translate the original into the other language as `index.<lang>.md` with `lang` set and `translated: auto` added. Translate title, summary, acknowledgments and prose. Keep code, math, figure paths, links, footnote names and the `date`, `section`, `topics`, `paper`, `cover` values unchanged. Write natural prose in the target language, not word-for-word.
3. Run `./preview` or `npm run build` and look at both pages.
4. Run `./publish`.

## Other content

- `src/data/site.yaml` — name, hero, about, questions, contact links.
- `src/data/papers.yaml`, `src/data/talks.yaml` — research page. `hidden: true` keeps an entry off the site. Paper screenshots go in `public/papers/`.

## Rules

- Do not name the user's employer or institution anywhere on the site. No GitHub profile link.
- Never push placeholder or sample content. `design/` and `tests/fixtures/` are not site content.
- No requests to other hosts from any page: fonts, scripts and images are served from this site.
- Every hover effect has a keyboard-focus equivalent; motion respects `prefers-reduced-motion`.
- Commit messages go through a file (`git commit -F <file>`), never `-m`.
- Code changes (not posts) get a codex review before commit, and tests first: `npm test` (unit), `npm run e2e` (pages, needs Chrome).
- npm installs: `--registry=https://registry.npmmirror.com`.

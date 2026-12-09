import { getCollection, type CollectionEntry } from 'astro:content';
import { sections } from './data';
import { groupPosts, type Post, type PostVersion } from './posts';
import type { Lang } from './i18n';

export type PostEntry = CollectionEntry<'posts'>;
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** "my-post/index.zh" -> { slug: "my-post", fileLang: "zh" }. */
function parseId(id: string): { slug: string; fileLang?: Lang } {
  const [slug, file] = id.split('/');
  const m = /^index(?:\.(en|zh))?$/.exec(file ?? '');
  if (!slug || !m) throw new Error(`Unexpected post file "${id}.md": expected <slug>/index.md or <slug>/index.<lang>.md`);
  return { slug, fileLang: m[1] as Lang | undefined };
}

function toVersion(entry: PostEntry, sectionIds: Set<string>): PostVersion {
  const { slug, fileLang } = parseId(entry.id);
  const d = entry.data;
  if (!SLUG.test(slug)) throw new Error(`Post folder "${slug}" must be lowercase letters, digits and hyphens`);
  if (fileLang && fileLang !== d.lang) throw new Error(`${entry.id}.md says lang: ${d.lang} but its file name says ${fileLang}`);
  if (!sectionIds.has(d.section)) throw new Error(`${entry.id}.md: unknown section "${d.section}". Known: ${[...sectionIds].join(', ')}`);
  return { slug, lang: d.lang, title: d.title, date: d.date, section: d.section, topics: d.topics, summary: d.summary, paper: d.paper, acknowledgments: d.acknowledgments, authors: d.authors, draft: d.draft };
}

export interface Loaded {
  posts: Post[];
  /** The collection entry behind a given version, for rendering. */
  entryOf: (slug: string, lang: Lang) => PostEntry | undefined;
}

/** All published posts (drafts too while running the dev server). */
export async function loadPosts(): Promise<Loaded> {
  const sectionIds = new Set(sections().map((s) => s.id));
  const entries = await getCollection('posts');
  const byKey = new Map<string, PostEntry>();
  const versions = entries.map((e) => {
    const v = toVersion(e, sectionIds);
    byKey.set(`${v.slug}/${v.lang}`, e);
    return v;
  });
  const posts = groupPosts(versions, { includeDrafts: import.meta.env.DEV });
  return { posts, entryOf: (slug, lang) => byKey.get(`${slug}/${lang}`) };
}

import { localePath, other, type Lang } from './i18n';

export interface PostVersion {
  slug: string;
  lang: Lang;
  title: string;
  date: Date;
  section: string;
  topics: string[];
  summary: string;
  paper?: string;
  acknowledgments?: string;
  authors: string[];
  draft: boolean;
}

export interface Post {
  slug: string;
  versions: Partial<Record<Lang, PostVersion>>;
}

const anyVersion = (post: Post): PostVersion => (post.versions.en ?? post.versions.zh)!;
/** The date a post sorts by: its earliest version, so a later translation does not reorder it. */
const postDate = (post: Post): number => Math.min(...Object.values(post.versions).map((v) => v!.date.getTime()));

/** Group language versions by slug, newest post first. */
export function groupPosts(versions: PostVersion[], opts: { includeDrafts: boolean }): Post[] {
  const bySlug = new Map<string, Post>();
  for (const v of versions) {
    if (v.draft && !opts.includeDrafts) continue;
    if (!v.draft && v.summary.startsWith('TODO')) throw new Error(`Post "${v.slug}" (${v.lang}) still has the TODO summary. Write its one-sentence summary, or mark it draft: true.`);
    const post = bySlug.get(v.slug) ?? { slug: v.slug, versions: {} };
    if (post.versions[v.lang]) throw new Error(`Post "${v.slug}" has two ${v.lang} versions`);
    const twin = post.versions.en ?? post.versions.zh;
    if (twin && twin.section !== v.section) throw new Error(`Post "${v.slug}": its two versions are in different sections (${twin.section} and ${v.section}). Use one section for both.`);
    post.versions[v.lang] = v;
    bySlug.set(v.slug, post);
  }
  return [...bySlug.values()].sort((a, b) => postDate(b) - postDate(a) || a.slug.localeCompare(b.slug));
}

/** English lives at /writing/<slug>/, Chinese at /zh/writing/<slug>/, always. */
export const postUrl = (slug: string, lang: Lang): string => localePath(lang, `/writing/${slug}/`);

/** The version to show in a list for a given interface language. */
export const versionFor = (post: Post, uiLang: Lang): PostVersion => post.versions[uiLang] ?? anyVersion(post);

/** The other-language page of a post, if it has one. */
export function alternateOf(post: Post, lang: Lang): { lang: Lang; href: string } | undefined {
  const o = other(lang);
  return post.versions[o] ? { lang: o, href: postUrl(post.slug, o) } : undefined;
}

export const sectionOf = (post: Post): string => anyVersion(post).section;

export function sectionCounts(posts: Post[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const p of posts) counts[sectionOf(p)] = (counts[sectionOf(p)] ?? 0) + 1;
  return counts;
}

/** Neighbours in the newest-first list: prev is the older post, next the newer one. */
export function neighbours(posts: Post[], slug: string): { prev?: Post; next?: Post } {
  const i = posts.findIndex((p) => p.slug === slug);
  if (i < 0) return {};
  return { prev: posts[i + 1], next: posts[i - 1] };
}

/** Other posts in the same section first, then posts sharing a topic. */
export function related(posts: Post[], slug: string, n: number): Post[] {
  const self = posts.find((p) => p.slug === slug);
  if (!self) return [];
  const topics = new Set(Object.values(self.versions).flatMap((v) => v!.topics));
  const shares = (p: Post) => Object.values(p.versions).some((v) => v!.topics.some((x) => topics.has(x)));
  const rest = posts.filter((p) => p.slug !== slug);
  const sameSection = rest.filter((p) => sectionOf(p) === sectionOf(self));
  const sameTopic = rest.filter((p) => sectionOf(p) !== sectionOf(self) && shares(p));
  return [...sameSection, ...sameTopic].slice(0, n);
}

import { papers, sections, talks } from './data';
import { localePath, t, type Lang } from './i18n';
import { sectionCounts, type Post } from './posts';

export interface MenuItem { label: string; href: string; count: number }

export const sectionUrl = (lang: Lang, id: string): string => localePath(lang, `/writing/section/${id}/`);

/** Overview plus every section that has at least one post. Empty when there are no posts. */
export function writingMenu(posts: Post[], lang: Lang): MenuItem[] {
  if (!posts.length) return [];
  const counts = sectionCounts(posts);
  return [
    { label: t(lang, 'overview'), href: localePath(lang, '/writing/'), count: posts.length },
    ...sections().filter((s) => counts[s.id]).map((s) => ({ label: s[lang], href: sectionUrl(lang, s.id), count: counts[s.id] })),
  ];
}

export const hasResearch = (): boolean => papers().length + talks().length > 0;

import { papers, sections, talks } from './data';
import { localePath, t, type Lang } from './i18n';
import { sectionCounts, type Post } from './posts';

export interface MenuItem { label: string; href: string; count: number }

export const sectionUrl = (lang: Lang, id: string): string => localePath(lang, `/writing/section/${id}/`);

/** Overview plus every section, in the order of sections.yaml. A count of 0 means nothing there yet. */
export function writingMenu(posts: Post[], lang: Lang): MenuItem[] {
  const counts = sectionCounts(posts);
  return [
    { label: t(lang, 'overview'), href: localePath(lang, '/writing/'), count: posts.length },
    ...sections().map((s) => ({ label: s[lang], href: sectionUrl(lang, s.id), count: counts[s.id] ?? 0 })),
  ];
}

export const hasResearch = (): boolean => papers().length + talks().length > 0;

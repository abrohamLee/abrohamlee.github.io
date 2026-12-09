import { loadPosts } from './content';
import { site } from './data';
import { localePath, type Lang } from './i18n';
import { postUrl, versionFor } from './posts';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** RSS 2.0 for one interface language: every post, in that language when it has one. */
export async function feed(lang: Lang, origin: URL): Promise<Response> {
  const { posts } = await loadPosts();
  const abs = (p: string) => new URL(p, origin).href;
  const self = abs(localePath(lang, '/rss.xml'));
  const items = posts.slice(0, 50).map((p) => {
    const v = versionFor(p, lang);
    const url = abs(postUrl(v.slug, v.lang));
    return `<item><title>${esc(v.title)}</title><link>${esc(url)}</link><guid isPermaLink="true">${esc(url)}</guid><pubDate>${v.date.toUTCString()}</pubDate><description>${esc(v.summary)}</description></item>`;
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${esc(site().name)}</title><link>${esc(abs(localePath(lang, '/')))}</link><description>${esc(site().name)}</description><language>${lang === 'zh' ? 'zh-CN' : 'en'}</language><atom:link href="${esc(self)}" rel="self" type="application/rss+xml"/>
${items.join('\n')}
</channel></rss>
`;
  return new Response(xml, { headers: { 'content-type': 'application/rss+xml; charset=utf-8' } });
}

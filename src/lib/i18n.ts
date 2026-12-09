export type Lang = 'en' | 'zh';
export const LANGS: Lang[] = ['en', 'zh'];
export const other = (lang: Lang): Lang => (lang === 'en' ? 'zh' : 'en');

/** Prefix a site path with the language segment. English has none. */
export const localePath = (lang: Lang, path: string): string => (lang === 'zh' ? `/zh${path}` : path);

/** Pick a localized field, falling back to the other language. */
export function pick<T>(field: { en?: T; zh?: T } | undefined, lang: Lang): T | undefined {
  if (!field) return undefined;
  return field[lang] ?? field[other(lang)];
}

const STRINGS: Record<string, Record<Lang, string>> = {
  writing: { en: 'Writing', zh: '文章' },
  research: { en: 'Research', zh: '研究' },
  contact: { en: 'Contact', zh: '联系' },
  about: { en: 'About', zh: '关于' },
  menu: { en: 'Menu', zh: '菜单' },
  language: { en: 'Language', zh: '语言' },
  overview: { en: 'Overview', zh: '全部' },
  allPosts: { en: 'All posts', zh: '全部文章' },
  fullList: { en: 'Full list', zh: '完整列表' },
  papers: { en: 'Papers', zh: '论文' },
  talks: { en: 'Talks', zh: '演讲' },
  questions: { en: 'Questions I keep coming back to', zh: '我反复回到的几个问题' },
  writeToMe: { en: 'Write to me', zh: '给我写信' },
  copyEmail: { en: 'Copy email address', zh: '复制邮箱地址' },
  copy: { en: 'Copy', zh: '复制' },
  copied: { en: 'Copied', zh: '已复制' },
  openPdf: { en: 'Open PDF', zh: '打开 PDF' },
  readPaper: { en: 'Read the paper', zh: '阅读论文' },
  contents: { en: 'Contents', zh: '目录' },
  published: { en: 'Published', zh: '发布' },
  section: { en: 'Section', zh: '栏目' },
  topics: { en: 'Topics', zh: '主题' },
  related: { en: 'Related articles', zh: '相关文章' },
  previous: { en: 'Previous', zh: '上一篇' },
  next: { en: 'Next', zh: '下一篇' },
  acknowledgments: { en: 'Acknowledgments', zh: '致谢' },
  citation: { en: 'Citation', zh: '引用' },
  footnotes: { en: 'Footnotes', zh: '脚注' },
  inChinese: { en: '中文', zh: '中文' },
  inEnglish: { en: 'English', zh: 'English' },
  noPosts: { en: 'Nothing here yet.', zh: '这里还没有文章。' },
  noResearch: { en: 'Nothing listed yet.', zh: '这里还没有内容。' },
  notFound: { en: 'This page does not exist.', zh: '这个页面不存在。' },
  backHome: { en: 'Back to the home page', zh: '回到首页' },
  bannerAlt: { en: 'Collage of sounding lines, a chart of depths, a shell and a training curve', zh: '由等深线、水深图、螺壳和训练曲线组成的拼贴画' },
  coverAlt: { en: 'Generated cover illustration', zh: '自动生成的题图' },
};

export function t(lang: Lang, key: string): string {
  const s = STRINGS[key];
  if (!s) throw new Error(`Missing UI string: ${key}`);
  return s[lang];
}

export function formatDate(date: Date, lang: Lang): string {
  return lang === 'zh'
    ? `${date.getUTCFullYear()} 年 ${date.getUTCMonth() + 1} 月 ${date.getUTCDate()} 日`
    : date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });
}

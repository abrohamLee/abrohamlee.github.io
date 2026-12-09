import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import sitemap from '@astrojs/sitemap';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { remarkFigure } from './src/plugins/remark-figure.ts';

export default defineConfig({
  site: 'https://abrohamlee.github.io',
  trailingSlash: 'always',
  integrations: [sitemap()],
  markdown: {
    // The remark pipeline (rather than Astro's default engine) so math and the figure plugin work.
    processor: unified({
      remarkPlugins: [remarkMath, remarkFigure],
      rehypePlugins: [rehypeKatex],
    }),
    shikiConfig: { theme: 'github-dark-default' },
  },
});

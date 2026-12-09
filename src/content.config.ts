import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Tests point CONTENT_ROOT at fixture folders; the real site reads src/content.
const root = process.env.CONTENT_ROOT ?? 'src/content';

const posts = defineCollection({
  // One folder per post: index.md is the original, index.<lang>.md the other language.
  loader: glob({
    base: `${root}/posts`,
    pattern: '*/index{,.en,.zh}.md',
    generateId: ({ entry }) => entry.replace(/\.md$/, ''),
  }),
  schema: ({ image }) =>
    z.object({
      title: z.string().min(1),
      date: z.coerce.date(),
      lang: z.enum(['en', 'zh']),
      section: z.string().min(1),
      topics: z.array(z.string()).default([]),
      summary: z.string().min(1),
      paper: z.url().optional(),
      cover: image().optional(),
      acknowledgments: z.string().optional(),
      authors: z.array(z.string().min(1)).min(1).default(['Abraham Li']),
      draft: z.boolean().default(false),
      translated: z.literal('auto').optional(),
    }),
});

export const collections = { posts };

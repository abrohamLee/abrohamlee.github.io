import type { APIRoute, GetStaticPaths } from 'astro';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { load } from 'js-yaml';
import sharp from 'sharp';
import { coverSvg } from '../../lib/art';
import { loadPosts, type PostEntry } from '../../lib/content';

// The share image for a post: its own cover if it names one, otherwise the generated one, at the size social cards expect.
export const getStaticPaths: GetStaticPaths = async () => {
  const { posts, entryOf } = await loadPosts();
  // p.versions holds only what is published, so a draft translation's cover is never used.
  return posts.map((p) => ({ params: { slug: p.slug }, props: { entry: entryOf(p.slug, (p.versions.en ?? p.versions.zh)!.lang) } }));
};

/** The cover file a post names in its frontmatter, as a path on disk. */
function ownCover(entry?: PostEntry): string | undefined {
  if (!entry?.filePath || !entry.data.cover) return undefined;
  const raw = /^---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(entry.filePath, 'utf8'))?.[1];
  const cover = raw && (load(raw) as { cover?: unknown }).cover;
  return typeof cover === 'string' ? path.resolve(path.dirname(entry.filePath), cover) : undefined;
}

export const GET: APIRoute = async ({ params, props }) => {
  const own = ownCover(props.entry as PostEntry | undefined);
  const source = own ? sharp(own, { density: 300 }) : sharp(Buffer.from(coverSvg(params.slug!, { width: 1200, height: 630 })));
  const png = await source.resize(1200, 630, { fit: 'cover' }).png().toBuffer();
  return new Response(new Uint8Array(png), { headers: { 'content-type': 'image/png' } });
};

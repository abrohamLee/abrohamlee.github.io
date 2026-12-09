/**
 * Folder name for a post, from its title: lowercase ASCII words joined by hyphens, at most 60 characters.
 * Null when the title has no ASCII letters or digits (a Chinese title, say), so the caller must ask for one.
 */
export function slugFromTitle(title: string): string | null {
  const words = title.toLowerCase().replace(/['’]/g, '').match(/[a-z0-9]+/g);
  if (!words) return null;
  let slug = '';
  for (const w of words) {
    const next = slug ? `${slug}-${w}` : w;
    if (next.length > 60) break;
    slug = next;
  }
  return slug || words[0].slice(0, 60);
}

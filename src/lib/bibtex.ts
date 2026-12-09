import type { PostVersion } from './posts';

const escape = (s: string): string => s.replace(/[{}&%$#_]/g, (c) => `\\${c}`);
const asciiLetters = (s: string): string => s.normalize('NFKD').toLowerCase().replace(/[^a-z]/g, '');
const asciiAlnum = (s: string): string => s.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g, '');

/** "Ada B. Lovelace" -> { family: "Lovelace", given: "Ada B." }. A single word is a family name. */
function splitName(name: string): { family: string; given: string } {
  const parts = name.trim().split(/\s+/);
  return { family: parts[parts.length - 1], given: parts.slice(0, -1).join(' ') };
}

/** A BibTeX @misc entry for one version of a post. */
export function bibtex(v: PostVersion, absoluteUrl: string): string {
  const names = (v.authors.length ? v.authors : ['Unknown']).map(splitName);
  const year = v.date.getUTCFullYear();
  const key = `${asciiLetters(names[0].family) || 'author'}${year}${asciiAlnum(v.slug) || 'post'}`;
  const author = names.map((n) => (n.given ? `${n.family}, ${n.given}` : n.family)).map(escape).join(' and ');
  return [
    `@misc{${key},`,
    `  author = {${author}},`,
    `  title = {${escape(v.title)}},`,
    `  year = {${year}},`,
    `  howpublished = {Personal blog},`,
    `  url = {${absoluteUrl}}`,
    `}`,
  ].join('\n');
}

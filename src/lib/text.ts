import type { Lang } from './i18n';

/** Split text into its first sentence and the rest, for the two-voice headline. */
export function leadSentence(text: string): [string, string] {
  const m = /^(.*?[.!?。！？])(\s*)(.*)$/s.exec(text.trim());
  return m && m[3] ? [m[1], m[3]] : [text.trim(), ''];
}

/** Words (or word-like segments in Chinese) with the whitespace between them kept as separate items. */
export function segments(text: string, lang: Lang): { text: string; word: boolean }[] {
  const seg = new Intl.Segmenter(lang, { granularity: 'word' });
  const out: { text: string; word: boolean }[] = [];
  for (const s of seg.segment(text)) {
    const space = !s.segment.trim();
    const last = out[out.length - 1];
    // Punctuation rides with the word before it so it never starts a line or animates alone.
    if (!space && !s.isWordLike && last?.word) last.text += s.segment;
    else out.push({ text: s.segment, word: !space });
  }
  return out;
}

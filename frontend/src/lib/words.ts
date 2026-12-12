/** Words in plain text. Intl.Segmenter so Thai (no spaces) counts properly — same approach as the backend. */
export function countWords(text: string): number {
  let words = 0;
  for (const part of new Intl.Segmenter(undefined, { granularity: "word" }).segment(text)) if (part.isWordLike) words++;
  return words;
}

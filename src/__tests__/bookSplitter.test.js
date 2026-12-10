import { describe, expect, it } from 'vitest';
import { countWords, splitBook } from '../books/bookSplitter';

const para = (n, w = 'كلمة') => `${Array(n).fill(w).join(' ')}.`;
const chapter = (title, paras, wordsEach) =>
  `${title}\n\n${Array.from({ length: paras }, () => para(wordsEach)).join('\n\n')}`;

describe('splitBook', () => {
  it('returns [] for empty text', () => {
    expect(splitBook('   ')).toEqual([]);
  });

  it('keeps a short book as one part', () => {
    const parts = splitBook(chapter('الفصل الأول', 2, 50), 1000);
    expect(parts).toHaveLength(1);
    expect(parts[0].titles).toEqual(['الفصل الأول']);
  });

  it('packs small Arabic chapters together and keeps their titles', () => {
    const book = ['الباب الأول', 'الباب الثاني', 'الباب الثالث', 'الباب الرابع']
      .map((t) => chapter(t, 2, 100))
      .join('\n\n');
    const parts = splitBook(book, 450);
    expect(parts).toHaveLength(2);
    expect(parts[0].titles).toEqual(['الباب الأول', 'الباب الثاني']);
    expect(parts[1].titles).toEqual(['الباب الثالث', 'الباب الرابع']);
  });

  it('splits an oversized chapter at paragraph breaks with numbered titles', () => {
    const parts = splitBook(chapter('Chapter 1 Origins', 6, 100), 250);
    expect(parts.length).toBe(3);
    expect(parts[0].titles[0]).toBe('Chapter 1 Origins (1/3)');
    expect(parts.every((p) => p.words <= 300)).toBe(true);
  });

  it('detects markdown headings as chapters', () => {
    const parts = splitBook(`# One\n${para(300)}\n# Two\n${para(300)}`, 400);
    expect(parts.map((p) => p.titles)).toEqual([['One'], ['Two']]);
  });

  it('never loses or duplicates words', () => {
    const book = ['الفصل 1', 'الفصل 2', 'الفصل 3'].map((t) => chapter(t, 5, 137)).join('\n\n');
    const total = splitBook(book, 400).reduce((n, p) => n + p.words, 0);
    expect(total).toBe(countWords(book));
  });

  it('cuts a run-on block with no breaks by word count', () => {
    const parts = splitBook(Array(1000).fill('w').join(' '), 300);
    expect(parts.length).toBe(4);
    expect(parts.every((p) => p.words <= 300)).toBe(true);
  });

  it('does not treat a long sentence starting with "الفصل" as a chapter', () => {
    const line = `الفصل ${'بين الأمور '.repeat(30)}`;
    expect(splitBook(`${line}\n${para(50)}`, 1000)[0].titles).toEqual([]);
  });
});

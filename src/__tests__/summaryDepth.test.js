import { describe, expect, it } from 'vitest';
import { summaryTarget } from '../skills/summaryDepth';

describe('book summary length scales with the book and the level', () => {
  it('a longer source asks for a longer summary at the same level', () => {
    const short = summaryTarget('متوسط متوازن', 4000).words;
    const long = summaryTarget('متوسط متوازن', 15000).words;
    expect(long).toBeGreaterThan(short);
  });

  it('a more detailed level asks for more words', () => {
    expect(summaryTarget('تلخيص شامل ومفصّل', 12000).words).toBeGreaterThan(summaryTarget('ملخص تنفيذي سريع', 12000).words);
  });

  it('flags sources too big for one reply', () => {
    expect(summaryTarget('Comprehensive Chapter-by-Chapter', 60000).multiPart).toBe(true);
    expect(summaryTarget('Comprehensive Chapter-by-Chapter', 5000).multiPart).toBe(false);
  });
});

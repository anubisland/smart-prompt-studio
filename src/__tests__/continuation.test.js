import { describe, expect, it } from 'vitest';
import { appendContinuation, hasContinuationCue } from '../utils/continuation';

describe('reply pasted in parts', () => {
  const part1 = '# محاضرة\n## المحور الأول\nشرح.\n\n**— يتبع: اكتب «أكمل» لأتابع من المحور التالي —**';

  it('detects the «أكمل» cue the lecture prompt asks for', () => {
    expect(hasContinuationCue(part1)).toBe(true);
    expect(hasContinuationCue('# محاضرة\nشرح كامل.')).toBe(false);
  });

  it('merges the next part and drops the cue line', () => {
    const merged = appendContinuation(part1, '## المحور الثاني\nشرح.');
    expect(merged).toBe('# محاضرة\n## المحور الأول\nشرح.\n\n## المحور الثاني\nشرح.');
  });

  it('keeps slide separators between deck parts', () => {
    expect(appendContinuation('[LAYOUT: COVER]\n# عرض', '[LAYOUT: BULLETS]\n## ب')).toContain('\n---\n');
  });
});

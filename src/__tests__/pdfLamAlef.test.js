import { describe, expect, it } from 'vitest';
import { normalizeGlyphs } from '../utils/pdfText';

describe('PDF lam-alef with hamza (real Word PDF finding)', () => {
  it('restores the article before a hamza alef', () => {
    expect(normalizeGlyphs('اإلمام النووي صحيح األحاديث وطريق اآلخرة واألرقام'))
      .toBe('الإمام النووي صحيح الأحاديث وطريق الآخرة والأرقام');
  });
  it('leaves «إلى» and «إلا» alone', () => {
    expect(normalizeGlyphs('إلى إبراز إلا قليلاً')).toBe('إلى إبراز إلا قليلاً');
    expect(normalizeGlyphs('الألوان الإله الآلة لألم فالأمر')).toBe('الألوان الإله الآلة لألم فالأمر');
  });
});

import { describe, expect, it } from 'vitest';
import { brandFooter, brandKicker, isolateLatinParens, slideFooter } from '../utils/bidiText';

const RLM = '\u200F';

describe('bidi-safe brand text', () => {
  it('puts Arabic first and pins separators right-to-left', () => {
    expect(brandKicker('صانع عروض تقديمية', true)).toBe(`صانع عروض تقديمية ${RLM}•${RLM} ANUBISLAND`);
    expect(brandFooter(true)).toBe(`جسر البرومبت الذكي ${RLM}|${RLM} Smart Prompt Bridge`);
  });

  it('writes slide numbers in words for Arabic so they cannot flip', () => {
    expect(slideFooter(2, 6, true)).toMatch(/^الشريحة 2 من 6/);
  });

  it('leaves English lines plain', () => {
    expect(brandKicker('Presentations', false)).toBe('ANUBISLAND • Presentations');
    expect(slideFooter(2, 6, false)).toBe('2 / 6 • Smart Prompt Bridge');
    expect(brandFooter(false)).not.toContain(RLM);
  });
});

describe('isolateLatinParens', () => {
  it('pins English in parentheses inside Arabic to the RTL paragraph', () => {
    expect(isolateLatinParens('الذكاء الضيق (Narrow AI) هو')).toBe('الذكاء الضيق \u200F(\u200FNarrow AI\u200F)\u200F هو');
  });

  it('leaves Arabic-only and Quran-reference brackets alone', () => {
    expect(isolateLatinParens('(ملاحظة) ﴿ اقْرَأْ ﴾ [العلق: 1]')).toBe('(ملاحظة) ﴿ اقْرَأْ ﴾ [العلق: 1]');
  });
});


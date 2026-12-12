import { describe, expect, it } from 'vitest';
import { fitFontSize } from '../utils/pptxTextFit';

const box = { widthIn: 7.4, heightIn: 2.75, maxPt: 20 };

describe('fitFontSize', () => {
  it('keeps the full size for three short bullets', () => {
    expect(fitFontSize(['نقطة قصيرة', 'نقطة ثانية', 'ثالثة'], box)).toBe(20);
  });

  it('shrinks for three long paragraphs (the slide 6 case)', () => {
    const para = 'يُقسَّم الذكاء الاصطناعي عملياً إلى نوعين رئيسيين. الذكاء الضيق (Narrow AI) يُتقن مهمة واحدة محددة، وهو كل ما نستخدمه اليوم تقريباً، مثل المساعدات الصوتية وأنظمة التوصية.';
    const pt = fitFontSize([para, para, para], box);
    expect(pt).toBeLessThan(16);
    expect(pt).toBeGreaterThanOrEqual(11);
  });

  it('never goes below the minimum', () => {
    expect(fitFontSize(Array(12).fill('x'.repeat(400)), box)).toBe(11);
  });
});

import { blockWidthFor } from '../utils/pptxTextFit';

describe('blockWidthFor', () => {
  it('narrows the box to the longest short bullet', () => {
    expect(blockWidthFor(['قصير', 'نقطة متوسطة الطول هنا'], 18, 7.4)).toBeLessThan(4);
  });
  it('never exceeds the full width for long bullets', () => {
    expect(blockWidthFor(['x'.repeat(300)], 18, 7.4)).toBe(7.4);
  });
});

import { visibleLength } from '../utils/pptxTextFit';

describe('visibleLength', () => {
  it('ignores Arabic diacritics, which take no width', () => {
    expect(visibleLength('وَمَا خَلَقْتُ')).toBe('وما خلقت'.length);
  });
});

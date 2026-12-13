import { describe, expect, it } from 'vitest';
import { parseSlidesFromMarkdown } from '../utils/markdownParser';
import { expandSlides } from '../utils/slideSet';
import { findFitScale } from '../components/useSlideFit';

const longPoint = 'هذه نقطة طويلة جداً تشرح فكرة كاملة بتفصيل واسع يتجاوز ما تحتمله الشريحة الواحدة من نص ظاهر للجمهور';
const deck = `[LAYOUT: COVER]\n# عرض\n---\n[LAYOUT: BULLETS]\n## أثر التحول\n${Array.from({ length: 12 }, () => `- ${longPoint}`).join('\n')}\n> ملاحظات المتحدث: شرح.`;

describe('preview and export share one slide set', () => {
  const slides = expandSlides(parseSlidesFromMarkdown(deck));

  it('splits a dense slide into continuation slides in the preview set', () => {
    expect(slides.length).toBeGreaterThan(2);
    expect(slides[2].title).toMatch(/\(تابع\)/);
    expect(slides.map((s) => s.index)).toEqual(slides.map((_, i) => i + 1));
  });

  it('split pages point to the whole original slide for editing', () => {
    expect(slides[1].editSource.bullets).toHaveLength(12);
    expect(slides[0].editSource).toBeUndefined();
  });

  it('is idempotent, so the exporter re-running it changes nothing', () => {
    expect(expandSlides(slides).map((s) => s.title)).toEqual(slides.map((s) => s.title));
  });
});

describe('preview auto-fit', () => {
  it('returns the largest scale that fits, never below the floor', () => {
    expect(findFitScale(() => false)).toBe(1);
    expect(findFitScale((s) => s > 0.8)).toBe(0.76);
    expect(findFitScale(() => true)).toBeGreaterThanOrEqual(0.55);
  });
});

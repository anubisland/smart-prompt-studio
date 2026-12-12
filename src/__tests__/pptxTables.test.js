import { describe, expect, it } from 'vitest';
import { paginateTable, paginateTableSlides, trimEmptyColumns } from '../utils/pptxTables';

const geo = { widthIn: 8.3, maxHeightIn: 3.4, fontPt: 13 };
const table = (n) => ({ headers: ['البند', 'القيمة', 'ملاحظة'], rows: Array.from({ length: n }, (_, i) => [`بند ${i}`, `${i * 1000}`, 'ملاحظة قصيرة']) });

describe('pptx tables', () => {
  it('keeps a short table on one slide', () => {
    expect(paginateTable(table(4), geo)).toHaveLength(1);
  });
  it('splits a 12-row table without losing rows', () => {
    const pages = paginateTable(table(12), geo);
    expect(pages.length).toBeGreaterThan(1);
    expect(pages.flatMap((p) => p.rows)).toHaveLength(12);
    expect(pages.every((p) => p.headers[0] === 'البند')).toBe(true);
  });
  it('drops columns that are empty everywhere', () => {
    expect(trimEmptyColumns({ headers: ['a', '', ''], rows: [['1', '', '']] })).toEqual({ headers: ['a'], rows: [['1']] });
  });
  it('marks continuation slides and keeps notes only on the first', () => {
    const out = paginateTableSlides([{ layout: 'TABLE', title: 'التقديرات', notes: 'n', table: table(14) }], geo, '(تابع)');
    expect(out[1].title).toBe('التقديرات (تابع)');
    expect(out[1].notes).toBe('');
  });
});

import { parseSlidesFromMarkdown } from '../utils/markdownParser';

describe('several tables under one heading', () => {
  it('are parsed as separate table slides, so the preview shows every table', () => {
    const md = '# P\n## التقديرات\nالتكاليف:\n| البند | المبلغ |\n|---|---|\n| ديكور | 180,000 |\nالإيرادات:\n| المصدر | % | المبلغ |\n|---|---|---|\n| المقهى | 79% | 131,400 |';
    const slides = parseSlidesFromMarkdown(md);
    // The lead-in lines («التكاليف:», «الإيرادات:») are content too.
    expect(slides[1].bullets).toEqual(['التكاليف:', 'الإيرادات:']);
    expect(slides[2].table.headers).toEqual(['البند', 'المبلغ']);
    expect(slides[3].title).toBe('التقديرات (تابع)');
    expect(slides[3].table.headers).toEqual(['المصدر', '%', 'المبلغ']);
    expect(slides.map((x) => x.index)).toEqual([1, 2, 3, 4]);
  });
  it('each gets its own slide on export', () => {
    const md = '# P\n## التقديرات\n| a | b |\n|---|---|\n| 1 | 2 |\nنص\n| c | d |\n|---|---|\n| 3 | 4 |';
    const out = paginateTableSlides(parseSlidesFromMarkdown(md), geo, '(تابع)');
    expect(out.map((x) => x.title)).toEqual(['P', 'التقديرات', 'التقديرات', 'التقديرات (تابع)']);
    expect(out[1].bullets).toEqual(['نص']);
  });
});

import { splitDenseTwoColSlides } from '../utils/pptxTables';

describe('dense two-column slides', () => {
  const long = 'نقطة طويلة جداً تشرح فكرة الكتاب بالتفصيل مع مثال واقعي من حياة المؤلف ودراسة حالة كاملة. '.repeat(2);
  it('keeps a normal comparison as two columns', () => {
    const s = [{ layout: 'TWO_COL', title: 'م', columns: [{ heading: 'أ', items: ['x', 'y'] }, { heading: 'ب', items: ['z'] }] }];
    expect(splitDenseTwoColSlides(s)).toHaveLength(1);
  });
  it('gives each overfull column its own bullet slide', () => {
    const s = [{ layout: 'TWO_COL', title: 'الفصول', notes: 'n', columns: [{ heading: 'المقدمة', items: Array(7).fill(long) }, { heading: 'الفصل الأول', items: Array(7).fill(long) }] }];
    const out = splitDenseTwoColSlides(s);
    expect(out.map((x) => x.title)).toEqual(['الفصول: المقدمة', 'الفصول: الفصل الأول']);
    expect(out[0].layout).toBe('BULLETS');
  });
});

import { splitDenseBulletSlides } from '../utils/pptxTables';

describe('dense bullet slides', () => {
  const para = 'شرح مطوّل لفكرة من أفكار المحاضرة مع مثال واقعي من حياة الطلاب وتطبيق عملي واضح يمكن قياسه. '.repeat(2);
  it('keeps a question with its answer options', () => {
    const bullets = [para, para, para, 'سبب تسمية الموطأ بهذا الاسم هو:', 'أ) التوطئة', 'ب) التسهيل', 'ج) الموافقة'];
    const pages = splitDenseBulletSlides([{ layout: 'BULLETS', title: 'اختبار', bullets }], '(تابع)');
    const withQuestion = pages.find((p) => p.bullets.some((b) => b.endsWith('هو:')));
    expect(withQuestion.bullets).toContain('أ) التوطئة');
  });
  it('leaves no one-line orphan page', () => {
    const pages = splitDenseBulletSlides([{ layout: 'BULLETS', title: 'م', bullets: [para, para, para, para, 'سطر أخير'] }], '(تابع)');
    expect(pages.length).toBeGreaterThan(1);
    expect(pages.every((p) => p.bullets.length >= 2)).toBe(true);
  });
});

describe('quiz questions stay whole', () => {
  it('a question ending in ؟ keeps all its options on one slide', () => {
    const para = 'شرح مطوّل لفكرة من أفكار المحاضرة مع مثال واقعي وتطبيق عملي واضح يمكن قياسه. '.repeat(2);
    const bullets = [para, para, 'في أي مدينة ولد الإمام مالك وتوفي؟', 'أ) مكة المكرمة', 'ب) المدينة المنورة', 'ج) البصرة', 'د) القيروان', para];
    const pages = splitDenseBulletSlides([{ layout: 'BULLETS', title: 'اختبار', bullets }], '(تابع)');
    const page = pages.find((p) => p.bullets.some((b) => b.endsWith('وتوفي؟')));
    expect(page.bullets).toEqual(expect.arrayContaining(['أ) مكة المكرمة', 'د) القيروان']));
  });
});

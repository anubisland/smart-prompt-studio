import { describe, expect, it } from 'vitest';
import {
  detectIsArabic,
  parseMarkdownDocument,
  parseSlidesFromMarkdown
} from '../utils/markdownParser';
import { WORKFLOWS } from '../data/workflows';

const DECK = `[LAYOUT: COVER]
# التحول الرقمي
خطة عام 2027
---
[LAYOUT: KPI]
## أثر السنة الأولى
- 38% | تقليص الوقت المهدر
- 4 ساعات | متوسط إنجاز الطلب
- 1,200+ | ساعة موفّرة شهرياً
> ملاحظات المتحدث: هذه الأرقام هي العائد المباشر.
---
[LAYOUT: TWO_COL]
## الوضع الحالي مقابل المستهدف
### الآن
- إجراءات يدوية
### بعد التحول
- أتمتة كاملة
---
[LAYOUT: TABLE]
## مقارنة
| البند | قبل | بعد |
| --- | --- | --- |
| الوقت | 4 أيام | 4 ساعات |`;

describe('parseSlidesFromMarkdown — layout contract', () => {
  const slides = parseSlidesFromMarkdown(DECK);

  it('splits on --- separators', () => {
    expect(slides).toHaveLength(4);
  });

  it('reads the cover title and subtitle', () => {
    expect(slides[0]).toMatchObject({ layout: 'COVER', title: 'التحول الرقمي', subtitle: 'خطة عام 2027' });
  });

  it('parses KPI rows and strips the speaker-notes label', () => {
    expect(slides[1].layout).toBe('KPI');
    expect(slides[1].kpis[0]).toEqual({ metric: '38%', label: 'تقليص الوقت المهدر' });
    expect(slides[1].notes).toBe('هذه الأرقام هي العائد المباشر.');
  });

  it('parses two columns', () => {
    expect(slides[2].layout).toBe('TWO_COL');
    expect(slides[2].columns.map((c) => c.heading)).toEqual(['الآن', 'بعد التحول']);
  });

  it('parses a table and drops the separator row', () => {
    expect(slides[3].table.headers).toEqual(['البند', 'قبل', 'بعد']);
    expect(slides[3].table.rows).toEqual([['الوقت', '4 أيام', '4 ساعات']]);
  });

  it('marks Arabic decks', () => {
    expect(slides.every((s) => s.isArabic)).toBe(true);
  });
});

describe('parseSlidesFromMarkdown — tolerant input', () => {
  it('splits on layout tags when the model forgot --- separators', () => {
    const slides = parseSlidesFromMarkdown('[LAYOUT: COVER]\n# Title\n[LAYOUT: BULLETS]\n## Two\n- a\n- b');
    expect(slides).toHaveLength(2);
    expect(slides[1].bullets).toEqual(['a', 'b']);
  });

  it('accepts Windows line endings', () => {
    expect(parseSlidesFromMarkdown('# A\r\n---\r\n## B\r\n- x')).toHaveLength(2);
  });

  it('returns [] for empty input', () => {
    expect(parseSlidesFromMarkdown('   ')).toEqual([]);
  });

  it('falls back to a numbered title when a slide has none', () => {
    const slides = parseSlidesFromMarkdown('# Deck\n---\n- only a bullet\n- another\n---\n## Third\n- x');
    expect(slides[1].title).toBe('Slide 2');
  });
});

describe('parseMarkdownDocument', () => {
  it('takes the first H1 as title and hides layout tags', () => {
    const doc = parseMarkdownDocument('[LAYOUT: COVER]\n# Title\nSub line\n## Section\n- point');
    expect(doc.title).toBe('Title');
    expect(doc.subtitle).toBe('Sub line');
    expect(JSON.stringify(doc.blocks)).not.toContain('LAYOUT');
  });
});

describe('demo responses round-trip through the parser', () => {
  for (const wf of WORKFLOWS) {
    for (const lang of ['ar', 'en']) {
      it(`${wf.id} (${lang}) has a title and content`, () => {
        const doc = parseMarkdownDocument(wf.demoResponse[lang]);
        expect(doc.title).toBeTruthy();
        expect(doc.blocks.length).toBeGreaterThan(0);
        expect(detectIsArabic(wf.demoResponse[lang])).toBe(lang === 'ar');
      });
    }
  }
});

describe('KPI bullets in documents', () => {
  it('turns "value | label" into a bold value and a dash', () => {
    const doc = parseMarkdownDocument('# T\n- 38% | تقليص الهدر\n- 1,200+ | ساعة موفّرة\n- <4 hrs | turnaround');
    const items = doc.blocks.find((b) => b.type === 'ul').items;
    expect(items).toEqual(['**38%** — تقليص الهدر', '**1,200+** — ساعة موفّرة', '**<4 hrs** — turnaround']);
  });

  it('leaves ordinary bullets with a pipe alone', () => {
    const doc = parseMarkdownDocument('# T\n- Plan A | Plan B comparison');
    expect(doc.blocks.find((b) => b.type === 'ul').items[0]).toBe('Plan A | Plan B comparison');
  });

  it('keeps slides parsing KPIs from the raw pipe', () => {
    expect(parseSlidesFromMarkdown('# D\n---\n[LAYOUT: KPI]\n## K\n- 38% | a\n- 2 | b\n- 3 | c')[1].kpis).toHaveLength(3);
  });
});

describe('parseMarkdownDocument — ragged input', () => {
  it('does not hang on a table row without a closing pipe', () => {
    const doc = parseMarkdownDocument('# T\n| a | b\n|---|---|\n| 1 | 2 | 3 |');
    expect(doc.blocks).toEqual([{ type: 'table', headers: ['a', 'b', ''], rows: [['1', '2', '3']] }]);
  });

  it('does not hang on a line that only looks like a block start', () => {
    const doc = parseMarkdownDocument('# T\n---note');
    expect(doc.blocks).toEqual([{ type: 'paragraph', text: '---note' }]);
  });
});

describe('documents exported as slides', () => {
  it('a stray --- rule in a letter does not collapse it into two slides', () => {
    const letter = '# خطاب رسمي\n\n## المقدمة\nنص\n\n## الخبرات\n- أ\n- ب\n\n## الإنجازات\n- ج\n\n---\n\n## الخطوة المقترحة\nنص الختام';
    const slides = parseSlidesFromMarkdown(letter);
    expect(slides.map((s) => s.title)).toEqual(['خطاب رسمي', 'المقدمة', 'الخبرات', 'الإنجازات', 'الخطوة المقترحة']);
  });
});

describe('KPI auto-detection', () => {
  it('does not turn CV job lines with a pipe into metric cards', () => {
    const s = parseSlidesFromMarkdown('# CV\n## الخبرة\n- مدير مشاريع تقنية — [الشركة] | [20XX – الحاضر]\n- منسق مشاريع — [الشركة] | [20XX – 20XX]');
    expect(s[1].layout).not.toBe('KPI');
  });
  it('still detects real metrics', () => {
    const s = parseSlidesFromMarkdown('# D\n## أرقام\n- 38% | تقليص\n- 1,200+ | ساعة');
    expect(s[1].layout).toBe('KPI');
  });
});

import { splitSlideChunks } from '../utils/markdownParser';

describe('slide editor chunk mapping', () => {
  it('every slide points at the raw chunk it came from, including table continuations', () => {
    const md = '# P\n\n## أ\n- x\n\n## ب\nنص\n| a | b |\n|---|---|\n| 1 | 2 |\nنص\n| c | d |\n|---|---|\n| 3 | 4 |\n\n## ج\n- y';
    const chunks = splitSlideChunks(md);
    const slides = parseSlidesFromMarkdown(md);
    // Chunk 2 = an intro line («نص») + two tables: bullets slide, table, table.
    expect(slides.map((s) => s.chunkIndex)).toEqual([0, 1, 2, 2, 2, 3]);
    expect(slides[3].isContinuation).toBe(true);
    expect(chunks[slides[5].chunkIndex]).toContain('## ج');
  });
});

describe('ordered lists keep the author numbering', () => {
  it('a list interrupted by a verse continues at 3', () => {
    const doc = parseMarkdownDocument('# T\n1. أ\n2. ب\n\n﴿قُلْ إِنَّ صَلَاتِي﴾ [الأنعام: 162]\n\n3. ج');
    const lists = doc.blocks.filter((b) => b.type === 'ol');
    expect(lists.map((l) => l.start)).toEqual([1, 3]);
  });
});

describe('no silent content loss on slides', () => {
  it('keeps every bullet of a long slide', () => {
    const md = '# D\n## اختبار\n' + Array.from({ length: 12 }, (_, i) => `- بند ${i + 1}`).join('\n');
    expect(parseSlidesFromMarkdown(md)[1].bullets).toHaveLength(12);
  });
});

describe('no slide layout drops content', () => {
  it('a table slide with explanatory bullets keeps both', () => {
    const md = '# D\n## الملخص التنفيذي\n- الفكرة: مقهى مختص\n- الفرصة: سوق نامٍ\n| البند | القيمة |\n|---|---|\n| الاستثمار | 560,000 |';
    const s = parseSlidesFromMarkdown(md);
    expect(s.map((x) => x.layout)).toEqual(['COVER', 'BULLETS', 'TABLE']);
    expect(s[1].bullets).toEqual(['الفكرة: مقهى مختص', 'الفرصة: سوق نامٍ']);
  });
  it('a cover with several lines keeps them all', () => {
    const s = parseSlidesFromMarkdown('# عنوان\n- سطر أول\n- سطر ثان\n- سطر ثالث\n## ب\n- x');
    const all = s.flatMap((x) => [x.subtitle, ...x.bullets]).filter(Boolean);
    expect(all).toEqual(expect.arrayContaining(['سطر أول', 'سطر ثان', 'سطر ثالث']));
  });
  it('a KPI slide keeps non-metric lines', () => {
    const s = parseSlidesFromMarkdown('# D\n---\n[LAYOUT: KPI]\n## أرقام\n- 38% | أ\n- 12 | ب\n- 7 | ج\n- ملاحظة مهمة على الأرقام\n---\n## ج\n- y');
    expect(s.some((x) => x.bullets.includes('ملاحظة مهمة على الأرقام') && x.layout === 'BULLETS')).toBe(true);
  });
});

describe('sub-sections and cover tables are not dropped', () => {
  it('### sections on a bullet slide become lead-in lines with their items', () => {
    const s = parseSlidesFromMarkdown('# D\n## اختبار\n- سؤال 1\n### نموذج الإجابة\n- ب: لأنه قابل للقياس\n## ج\n- y');
    expect(s[1].bullets).toEqual(['سؤال 1', 'نموذج الإجابة:', 'ب: لأنه قابل للقياس']);
  });
  it('a table under the main title gets its own slide', () => {
    const s = parseSlidesFromMarkdown('# تقرير\n| البند | التفاصيل |\n|---|---|\n| التاريخ | اليوم |\n## أ\n- x');
    expect(s.some((x) => x.layout === 'TABLE' && x.table.rows[0][0] === 'التاريخ')).toBe(true);
  });
});

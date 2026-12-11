// Cases raised by the independent reviewers of the QA sweep.
import { describe, expect, it } from 'vitest';
import { checkResponse } from '../quality/responseCheck';
import { normalizeResponse } from '../quality/responseNormalizer';
import { isolateLatinParens, bidiSafeSlide } from '../utils/bidiText';
import { officeFontFor } from '../utils/officeFonts';
import { FONT_OPTIONS } from '../skills/themeLibrary';
import { parseTableLines } from '../utils/markdownParser';

describe('unformatted status does not fire on valid replies', () => {
  it('Arabic-Indic numbered lists count as formatting', () => {
    const t = 'خطة العمل للأسبوع الأول من المشروع الجديد\n١. تحديد الهدف بدقة ووضوح\n٢. جمع البيانات من المصادر\n٣. كتابة المسودة الأولى للتقرير\n٤. المراجعة والتسليم';
    expect(checkResponse(t, 'documents').status).not.toBe('unformatted');
  });
  it('bold section labels count as formatting', () => {
    const t = '**الخطاف:** هل تعرف سر العطر الشرقي؟\n**النص:** عطر يحمل عبق التاريخ ودفء الشرق\n**الدعوة:** اطلب الآن\n**الوسوم:** #عطور #شرقي';
    expect(checkResponse(t, 'content').status).not.toBe('unformatted');
  });
  it('keeps blocking issues visible next to the re-copy steps', () => {
    const t = 'سطر عادي بلا تنسيق\nسطر ثان بلا تنسيق\nسطر ثالث بلا تنسيق\nسطر رابع بلا تنسيق '.repeat(3);
    const r = checkResponse(t, 'research');
    expect(r.status).toBe('unformatted');
    expect(r.blockingCount).toBeGreaterThan(0);
    expect(r.issues.length).toBeGreaterThan(0);
  });
});

describe('sign-off removal keeps real calls to action', () => {
  for (const cta of ['Do you want to grow your sales? Contact us today.', 'هل ترغب في معرفة المزيد؟ زر موقعنا', 'Would you like a refund? Visit the help page.']) {
    it(`keeps: ${cta}`, () => {
      expect(normalizeResponse(`# Post\n\n${cta}`).text).toContain(cta);
    });
  }
  it('still drops an offer to change the reply', () => {
    expect(normalizeResponse('# T\n- x\n\nWould you like me to adjust the tone?').text).toBe('# T\n- x');
    expect(normalizeResponse('# T\n- x\n\nهل تريد أن أضيف شريحة أخرى؟').text).toBe('# T\n- x');
  });
});

describe('slide-heading rewrite', () => {
  it('only runs for presentations', () => {
    const doc = '# Report\n\nSlide 3: Results were strong this quarter.';
    expect(checkResponse(doc, 'documents').text).toContain('Slide 3: Results');
  });
  it('ignores "Slide 2.5 …" inside a sentence', () => {
    expect(normalizeResponse('# D\nSlide 2.5 shows the results').text).toContain('Slide 2.5 shows');
  });
  it('pulls notes written on the line after a lone label', () => {
    const t = normalizeResponse('# D\n---\n## A\n- x\n**Speaker Notes:**\nSay this out loud').text;
    expect(t).toContain('> Speaker Notes: Say this out loud');
  });
});

describe('bidi helpers', () => {
  it('leave inline code untouched', () => {
    expect(isolateLatinParens('استدعِ `fn(x)` ثم (Narrow AI)')).toBe('استدعِ `fn(x)` ثم \u200F(\u200FNarrow AI\u200F)\u200F');
  });
  it('tolerate slides without kpis/columns and keep extra fields', () => {
    const s = bidiSafeSlide({ isArabic: true, title: 't', subtitle: '', bullets: ['a'], table: null, kpis: [{ metric: '1', label: 'x', icon: 'i' }] });
    expect(s.columns).toEqual([]);
    expect(s.kpis[0].icon).toBe('i');
  });
});

describe('office fonts', () => {
  it('every font the user can pick maps to an Office font', () => {
    for (const f of FONT_OPTIONS) expect(['Arial', 'Calibri', 'Times New Roman']).toContain(officeFontFor(f.id, true));
  });
  it('unknown fonts fall back instead of passing through', () => {
    expect(officeFontFor('Noto Kufi Arabic', true)).toBe('Arial');
  });
});

describe('tables', () => {
  it('pads short body rows to the table width', () => {
    expect(parseTableLines(['| a | b | c |', '|---|---|---|', '| 1 | 2'])).toEqual({ headers: ['a', 'b', 'c'], rows: [['1', '2', '']] });
  });
});

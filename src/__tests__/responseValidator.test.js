import { describe, expect, it } from 'vitest';
import { validateResponse } from '../quality/responseValidator';
import { checkResponse } from '../quality/responseCheck';
import { WORKFLOWS } from '../data/workflows';

const codes = (issues) => issues.map((i) => i.code);

describe('validateResponse — demo responses are the quality bar', () => {
  for (const wf of WORKFLOWS) {
    for (const lang of ['ar', 'en']) {
      it(`${wf.id}/${lang} demo never needs a trip back to the AI`, () => {
        const r = checkResponse(wf.demoResponse[lang], wf.id);
        expect(r.status, JSON.stringify(r.issues)).not.toBe('needsAi');
      });
    }
  }
});

describe('validateResponse — presentations', () => {
  const filler = 'word '.repeat(30);
  it('flags slides without layout tags and missing notes', () => {
    const deck = `# Deck\nsub\n---\n## A\n- ${filler}\n---\n## B\n- x\n---\n## C\n- y`;
    const c = codes(validateResponse(deck, 'presentations'));
    expect(c).toContain('missingLayoutTags');
    expect(c).toContain('longBullet');
    expect(c).toContain('missingNotes');
    expect(c).toContain('noClosing');
  });

  it('flags a KPI slide with fewer than 3 metrics', () => {
    const deck = `[LAYOUT: COVER]\n# D\n---\n[LAYOUT: KPI]\n## K\n- 1 | a\n- 2 | b\n> Speaker Notes: n\n---\n[LAYOUT: BULLETS]\n## B\n- x ${filler}\n> Speaker Notes: n\n---\n[LAYOUT: CLOSING]\n## End\n- go\n> Speaker Notes: n`;
    expect(codes(validateResponse(deck, 'presentations'))).toContain('weakKpi');
  });
});

describe('validateResponse — common', () => {
  it('detects truncation from an unclosed code fence', () => {
    const text = `# T\n${'word '.repeat(100)}\n## A\n## B\n## C\n\`\`\`prompt\nhalf`;
    expect(codes(validateResponse(text, 'documents'))).toContain('truncated');
  });

  it('returns nothing for empty input', () => {
    expect(validateResponse('  ', 'lectures')).toEqual([]);
  });
});

describe('checkResponse', () => {
  it('only cosmetic notes do not send the user back to the AI', () => {
    const b = `- ${'w '.repeat(12)}\n`.repeat(3);
    // slide 2 has no speaker notes: a cosmetic note only
    const deck = `[LAYOUT: COVER]\n# D\nsub\n---\n[LAYOUT: BULLETS]\n## A\n${b}---\n[LAYOUT: BULLETS]\n## B\n${b}> Speaker Notes: n\n---\n[LAYOUT: CLOSING]\n## End\n${b}> Speaker Notes: n`;
    const r = checkResponse(deck, 'presentations');
    expect(r.status).toBe('minorNotes');
  });

  it('a cut-off reply needs the AI', () => {
    expect(checkResponse(`# T\n${'w '.repeat(100)}\n## A\n## B\n## C\n\`\`\`prompt\nhalf`, 'documents').status).toBe('needsAi');
  });
});

describe('checkResponse — unformatted paste', () => {
  it('flags a long reply with no markdown as a copy problem, not an AI problem', () => {
    const plain = 'التوجيه الفني أيقونة متجر عطور شرقية\nالطابع البصري فخامة ملكية شرقية تجمع بين الكحلي العميق والذهب اللامع\nلوحة الألوان المقترحة الكحلي الملكي والذهبي الفاخر #0B1B3B #D4AF37 #F8F4E3 #6B4E2E\nالبرومبت الموصى به Luxury 3D app icon for an Arabic perfume store\nالمقاس 1024 في 1024 لأيقونة التطبيق في المتاجر';
    expect(checkResponse(plain, 'design').status).toBe('unformatted');
  });
  it('a dense but formatted deck is only a cosmetic note', () => {
    const long = 'كلمة '.repeat(40);
    const deck = `[LAYOUT: COVER]\n# عنوان\nسطر\n---\n[LAYOUT: BULLETS]\n## أ\n- ${long}\n> ملاحظات المتحدث: ن\n---\n[LAYOUT: BULLETS]\n## ب\n- ${long}\n> ملاحظات المتحدث: ن\n---\n[LAYOUT: CLOSING]\n## الخلاصة\n- خطوة\n> ملاحظات المتحدث: ن`;
    expect(checkResponse(deck, 'presentations').status).toBe('minorNotes');
  });
});

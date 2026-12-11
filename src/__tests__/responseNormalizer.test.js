import { describe, expect, it } from 'vitest';
import { normalizeResponse } from '../quality/responseNormalizer';

describe('normalizeResponse', () => {
  it('leaves a clean response untouched', () => {
    const clean = '# Title\n\n## A\n- x';
    expect(normalizeResponse(clean)).toEqual({ text: clean, fixes: [] });
  });

  it('unwraps a response wrapped in a single markdown fence', () => {
    const r = normalizeResponse('```markdown\n# Title\n- x\n```');
    expect(r.text).toBe('# Title\n- x');
    expect(r.fixes).toContain('unwrappedFence');
  });

  it('keeps inner code blocks (design prompts) intact', () => {
    const src = '# Brief\n```prompt\na cat\n```\n## Next';
    expect(normalizeResponse(src).text).toBe(src);
  });

  it('drops a short conversational preamble', () => {
    const r = normalizeResponse('بالتأكيد! إليك العرض المطلوب:\n\n[LAYOUT: COVER]\n# عنوان');
    expect(r.text.startsWith('[LAYOUT: COVER]')).toBe(true);
    expect(r.fixes).toContain('droppedPreamble');
  });

  it('drops trailing chatter', () => {
    const r = normalizeResponse('# T\n- x\n\nLet me know if you want changes!');
    expect(r.text).toBe('# T\n- x');
  });

  it('normalizes decorated layout tags and separators', () => {
    const r = normalizeResponse('**[layout: two col]**\n## A\n***\n`[LAYOUT: kpi]`\n## B');
    expect(r.text).toBe('[LAYOUT: TWO_COL]\n## A\n---\n[LAYOUT: KPI]\n## B');
  });

  it('handles preamble + fence + decorated tag together (real ChatGPT shape)', () => {
    const r = normalizeResponse('بالتأكيد! إليك العرض:\n\n```markdown\n**[layout: cover]**\n# عنوان\n***\n## ثانية\n- x\n```');
    expect(r.text).toBe('[LAYOUT: COVER]\n# عنوان\n---\n## ثانية\n- x');
    expect(r.fixes).toEqual(expect.arrayContaining(['droppedPreamble', 'unwrappedFence', 'normalizedLayoutTags']));
  });

  it('strips invisible direction marks', () => {
    expect(normalizeResponse('\u200f# عنوان').text).toBe('# عنوان');
  });
});

describe('normalizeResponse — real-model quirks', () => {
  it('drops a DeepSeek <think> block of any length', () => {
    const r = normalizeResponse(`<think>\n${'reasoning '.repeat(80)}\n</think>\n\n# Title\n- x`);
    expect(r.text).toBe('# Title\n- x');
    expect(r.fixes).toContain('droppedReasoning');
  });

  it('unwraps a fence that has both a preamble and a sign-off', () => {
    const r = normalizeResponse('بالتأكيد! إليك العرض:\n\n```markdown\n# عنوان\n- نقطة\n```\n\nهل تريد إضافة شرائح؟');
    expect(r.text).toBe('# عنوان\n- نقطة');
  });

  it('turns Gemini "**Slide N: Title**" lines into headings', () => {
    const r = normalizeResponse('**Slide 1: Deck**\n\n**Slide 2: Numbers**\n- a\n\n## الشريحة 3: الخلاصة\n- b');
    expect(r.text).toBe('# Deck\n\n## Numbers\n- a\n\n## الخلاصة\n- b');
  });

  it('keeps an existing deck title and makes slide headings level two', () => {
    expect(normalizeResponse('# Deck\n**Slide 1: Intro**').text).toBe('# Deck\n## Intro');
  });

  it('turns bare speaker-notes lines into note quotes', () => {
    expect(normalizeResponse('# T\n*Speaker Notes:* pause here').text).toBe('# T\n> Speaker Notes: pause here');
    expect(normalizeResponse('# T\nملاحظات المتحدث: ابدأ بقصة').text).toBe('# T\n> ملاحظات المتحدث: ابدأ بقصة');
  });
});

describe('speaker-notes normalization needs a label with a colon', () => {
  it('converts "*Speaker Notes:* text" and "ملاحظات المتحدث: نص"', () => {
    expect(normalizeResponse('## A\n- x\n*Speaker Notes:* say this').text).toContain('> Speaker Notes: say this');
    expect(normalizeResponse('## A\n- x\nملاحظات المتحدث: قل هذا').text).toContain('> ملاحظات المتحدث: قل هذا');
  });
  it('leaves a sentence that only starts with the words', () => {
    const t = '## A\nSpeaker notes are optional in this deck.';
    expect(normalizeResponse(t).text).toBe(t);
  });
});

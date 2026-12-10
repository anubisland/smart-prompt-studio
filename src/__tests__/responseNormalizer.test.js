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

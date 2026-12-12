import { describe, expect, it } from 'vitest';
import { WORKFLOWS } from '../data/workflows';
import { compileSkillPrompt } from '../skills/skillRegistry';
import { checkResponse } from '../quality/responseCheck';
import { parseMarkdownDocument, parseSlidesFromMarkdown } from '../utils/markdownParser';
import { getDefaultThemeForWorkflow } from '../skills/themeLibrary';

const base = (wf, lang, extraValues = {}) => ({
  workflow: wf, idea: 'Topic X', sourceContent: '', answers: {}, extraValues,
  theme: getDefaultThemeForWorkflow(wf.id), outputLang: lang, uiLang: lang, modelId: 'chatgpt'
});

describe('expert block in every prompt', () => {
  for (const wf of WORKFLOWS) {
    it(`${wf.id}: plan + review instruction present, closing rules still last`, () => {
      const ar = compileSkillPrompt(base(wf, 'ar'));
      const en = compileSkillPrompt(base(wf, 'en'));
      expect(ar).toMatch(/خطة الخبير/);
      expect(ar).toMatch(/راجع هذه الخطة بخبرتك أولاً/);
      expect(ar).toMatch(/> ملاحظة الخبير: …/);
      expect(en).toMatch(/Expert plan/);
      expect(en).toMatch(/> Expert note: …/);
      expect(ar.indexOf('خطة الخبير')).toBeLessThan(ar.indexOf('قاعدة الآيات'));
      expect(ar.indexOf('قاعدة الآيات')).toBeLessThan(ar.indexOf('قاعدة الإخراج النهائية'));
      expect(en.trim().endsWith('paste it into the app.')).toBe(true);
    });
  }

  it('includes the user vision only when given', () => {
    const wf = WORKFLOWS.find((w) => w.id === 'lectures');
    expect(compileSkillPrompt(base(wf, 'ar', { vision: 'أريدها قصصية للأطفال' }))).toMatch(/رؤية المستخدم للعمل[\s\S]*أريدها قصصية للأطفال/);
    expect(compileSkillPrompt(base(wf, 'ar'))).not.toMatch(/رؤية المستخدم للعمل/);
  });

  it('keeps the presentations layout contract', () => {
    const wf = WORKFLOWS.find((w) => w.id === 'presentations');
    expect(compileSkillPrompt(base(wf, 'ar'))).toMatch(/\[LAYOUT:/);
  });
});

describe('the closing expert note in replies', () => {
  const note = '\n\n> ملاحظة الخبير: أضفت شريحة أرقام لأن الخطة خلت من دليل.';
  it('becomes speaker notes of the last slide in a deck, not a slide of its own', () => {
    const wf = WORKFLOWS.find((w) => w.id === 'presentations');
    const before = parseSlidesFromMarkdown(checkResponse(wf.demoResponse.ar, 'presentations').text);
    const check = checkResponse(wf.demoResponse.ar + note, 'presentations');
    const slides = parseSlidesFromMarkdown(check.text);
    expect(slides).toHaveLength(before.length);
    expect(slides.at(-1).notes).toMatch(/ملاحظة الخبير: أضفت شريحة أرقام/);
    expect(check.issues.length).toBe(checkResponse(wf.demoResponse.ar, 'presentations').issues.length);
  });

  it('becomes a quote block in documents', () => {
    const wf = WORKFLOWS.find((w) => w.id === 'documents');
    const last = parseMarkdownDocument(checkResponse(wf.demoResponse.ar + note, 'documents').text).blocks.at(-1);
    expect(last.type).toBe('quote');
    expect(last.text).toMatch(/ملاحظة الخبير/);
  });
});

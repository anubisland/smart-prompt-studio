import { describe, expect, it } from 'vitest';
import { compileSkillPrompt } from '../skills/skillRegistry';
import { WORKFLOWS } from '../data/workflows';
import { getDefaultThemeForWorkflow } from '../skills/themeLibrary';

const base = (wf, overrides = {}) => ({
  workflow: wf,
  idea: 'Topic X',
  sourceContent: '',
  answers: {},
  extraValues: {},
  theme: getDefaultThemeForWorkflow(wf.id),
  outputLang: 'en',
  uiLang: 'en',
  modelId: 'chatgpt',
  ...overrides
});

describe('compileSkillPrompt — every workflow, both languages', () => {
  for (const wf of WORKFLOWS) {
    for (const lang of ['ar', 'en']) {
      const prompt = compileSkillPrompt(base(wf, { outputLang: lang, uiLang: lang }));

      it(`${wf.id}/${lang}: includes the user idea`, () => {
        expect(prompt).toContain('Topic X');
      });

      it(`${wf.id}/${lang}: leaks no undefined/null/[object Object]`, () => {
        expect(prompt).not.toMatch(/undefined|null|\[object Object\]/);
      });

      it(`${wf.id}/${lang}: has no runs of 3+ blank lines`, () => {
        expect(prompt).not.toMatch(/\n[ \t]*\n[ \t]*\n[ \t]*\n/);
      });
    }
  }
});

describe('compileSkillPrompt — source material', () => {
  it('embeds uploaded source content inside delimiters for presentations', () => {
    const wf = WORKFLOWS.find((w) => w.id === 'presentations');
    const prompt = compileSkillPrompt(base(wf, { sourceContent: '# Chapter 1\nBody text' }));
    expect(prompt).toContain('<<<SOURCE_CONTENT');
    expect(prompt).toContain('Body text');
  });
});

describe('compileSkillPrompt — registry', () => {
  it('throws for an unknown workflow instead of silently using a generic prompt', () => {
    expect(() => compileSkillPrompt(base({ id: 'nope', questions: [] }))).toThrow(/nope/);
  });
});

describe('compileSkillPrompt — text-only reply rule', () => {
  for (const wf of WORKFLOWS) {
    it(`${wf.id}: ends by forbidding generated images and web content`, () => {
      expect(compileSkillPrompt(base(wf, { outputLang: 'ar', uiLang: 'ar' }))).toMatch(/لا تولّد أي صور/);
      expect(compileSkillPrompt(base(wf))).toMatch(/Do not generate any images/);
    });
  }
});

describe('design prompt asks for a single recommended image prompt', () => {
  const wf = WORKFLOWS.find((w) => w.id === 'design');
  it('Arabic: one prompt, no alternative or poster sections', () => {
    const p = compileSkillPrompt(base(wf, { outputLang: 'ar', uiLang: 'ar' }));
    expect(p).toContain('برومبتاً واحداً فقط');
    expect(p).not.toMatch(/البرومبت البديل|برومبت الغلاف/);
  });
  it('English: exactly one prompt', () => {
    const p = compileSkillPrompt(base(wf));
    expect(p).toContain('Give exactly ONE prompt');
    expect(p).not.toMatch(/Alternative Artistic|Cover \/ Hero/);
  });
});

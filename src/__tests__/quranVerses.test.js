import { describe, expect, it } from 'vitest';
import { normalizeResponse } from '../quality/responseNormalizer';
import { parseInlineTokens } from '../utils/markdownParser';
import { compileSkillPrompt } from '../skills/skillRegistry';
import { WORKFLOWS } from '../data/workflows';

const verse = 'لِيَبْلُوَكُمْ أَيُّكُمْ أَحْسَنُ عَمَلًا';

describe('quoted verses are rewritten to the scholarly convention', () => {
  it('the exact shape from the screenshot', () => {
    const r = normalizeResponse(`# د\n## الغاية\nجملة قرآنية محورية: "${verse}" (سورة هود، الآية 7)`);
    expect(r.text).toContain(`﴿${verse}﴾ [هود: 7]`);
    expect(r.text).not.toContain('جملة قرآنية');
  });
  it('other common shapes', () => {
    expect(normalizeResponse(`# د\nقال تعالى: «${verse}» (هود: 7)`).text).toContain(`قال تعالى: ﴿${verse}﴾ [هود: 7]`);
    expect(normalizeResponse(`# د\n“${verse}” [سورة هود، آية ٧]`).text).toContain(`﴿${verse}﴾ [هود: ٧]`);
    expect(normalizeResponse(`# د\n"${verse}" (سورة هود، الآيات 7-8)`).text).toContain('[هود: 7-8]');
  });
  it('never turns a hadith or an author quote into a verse (review finding)', () => {
    for (const t of [
      '# د\nقال ﷺ: "إنما الأعمال بالنيات" (رواه البخاري، 1)',
      '# د\nقال ﷺ: «إنما الأعمال بالنيات» (رواه مسلم، 1907)',
      '# د\n"العلم نور" (الغزالي، 1998)',
      '# د\n«الصبر ضياء» (صحيح مسلم، 223)'
    ]) {
      expect(normalizeResponse(t).text).toBe(t);
    }
  });

  it('all 114 surahs are known', async () => {
    const { SURAH_COUNT, isSurahName } = await import('../quality/surahNames');
    expect(SURAH_COUNT).toBe(114);
    expect(isSurahName('الاسراء')).toBe(true);
    expect(isSurahName('آل عمران')).toBe(true);
    expect(isSurahName('البخاري')).toBe(false);
  });

  it('leaves ordinary quotes and hadith alone', () => {
    const t = '# د\nقال ﷺ: «إنما الأعمال بالنيات» [متفق عليه]\nيقول المؤلف: "العادة نظام" (ص 12)';
    expect(normalizeResponse(t).text).toBe(t);
  });
  it('keeps an already correct verse as is', () => {
    const t = `# د\n﴿${verse}﴾ [هود: 7]`;
    expect(normalizeResponse(t).text).toBe(t);
  });
});

describe('verse tokens', () => {
  it('a verse and its reference form one token', () => {
    expect(parseInlineTokens(`قال تعالى: ﴿${verse}﴾ [هود: 7] وهذا`)).toEqual([
      { type: 'text', value: 'قال تعالى: ' },
      { type: 'quran', value: `﴿${verse}﴾ [هود: 7]` },
      { type: 'text', value: ' وهذا' }
    ]);
  });
});

describe('every prompt carries the verse convention', () => {
  for (const wf of WORKFLOWS) {
    it(wf.id, () => {
      const p = compileSkillPrompt({ workflow: wf, idea: 'x', sourceContent: '', answers: {}, extraValues: {}, outputLang: 'ar', uiLang: 'ar', modelId: 'chatgpt' });
      expect(p).toContain('﴿ ﴾');
    });
  }
});

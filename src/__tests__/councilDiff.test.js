import { describe, expect, it } from 'vitest';
import { buildMergePrompt, compareReplies } from '../expert/council';
import { countItems, defaultChoices, diffReplies, headingKey, mergeSummary } from '../expert/councilDiff';

const filler = (n) => Array.from({ length: n }, () => 'شرح').join(' ');
const R1 = `# أسماء الله\n## المحور الأول: معنى الأسماء\n${filler(40)}\nمثال: كذا.\n﴿وَلِلَّهِ الْأَسْمَاءُ الْحُسْنَىٰ﴾ [الأعراف: 180]\n## المحور الثاني: الصفات\n${filler(30)}\n## أسئلة التقويم\n- ما معنى الاسم؟`;
const R2 = `# أسماء الله\n## المحور الأول — معنى الأسماء\n${filler(120)}\nمثال: كذا. مثال آخر.\n﴿وَلِلَّهِ الْأَسْمَاءُ الْحُسْنَىٰ﴾ [الأعراف: 180]\n﴿لَيْسَ كَمِثْلِهِ شَيْءٌ﴾ [الشورى: 11]\nرواه البخاري.\n## المحور الثاني: الصفات\n${filler(32)}\n## المحور الثالث: أثر الإيمان بالأسماء\n${filler(50)}\n## أسئلة التقويم\n- ما معنى الاسم؟\n- اذكر صفة؟`;
const names = [{ ar: 'الرد 1 (ChatGPT)', en: 'Reply 1 (ChatGPT)' }, { ar: 'الرد 2 (Gemini)', en: 'Reply 2 (Gemini)' }];

describe('council differences', () => {
  const diff = diffReplies([R1, R2], names);

  it('matches the same axis despite different numbering punctuation', () => {
    expect(headingKey('المحور الأول: معنى الأسماء')).toBe(headingKey('المحور الأول — معنى الأسماء'));
    expect(diff.rows.map((r) => r.present)).toEqual([[true, true], [true, true], [true, true], [false, true]]);
  });

  it('writes a sentence for a section only one reply has', () => {
    expect(diff.sentences.map((s) => s.ar)).toContain('الرد 2 (Gemini) يتناول «أثر الإيمان بالأسماء» ولا يقابله قسم في الرد 1 (ChatGPT).');
  });

  it('reports depth and item counts', () => {
    const ar = diff.sentences.map((s) => s.ar).join('\n');
    expect(ar).toMatch(/«معنى الأسماء» أعمق في الرد 2 \(Gemini\)/);
    expect(ar).toMatch(/عدد الآيات: الرد 1 \(ChatGPT\) 1، الرد 2 \(Gemini\) 2/);
    expect(countItems(R2).hadith).toBe(1);
  });

  it('preselects the only or the deeper reply, and merge when equal', () => {
    expect(defaultChoices(diff)).toEqual([1, 'merge', 1, 1]);
  });

  it('builds the merge prompt from the choices and the user direction', () => {
    const p = buildMergePrompt({ replies: [R1, R2], comparisons: compareReplies([R1, R2], 'lectures', null), workflow: 'lectures', lang: 'ar', diff, choices: defaultChoices(diff), guidance: 'أبقِ الأسلوب بسيطاً', names });
    expect(p).toMatch(/«المحور الثالث: أثر الإيمان بالأسماء»: خذه من الرد 2 \(Gemini\)/);
    expect(p).toMatch(/«المحور الثاني: الصفات»: ادمج/);
    expect(p).toMatch(/توجيه المستخدم للمجلس: أبقِ الأسلوب بسيطاً/);
  });

  it('summarises what the merge changed', () => {
    const s = mergeSummary(R2, [R1, R2]);
    expect(s.gained).toEqual(['المحور الثالث: أثر الإيمان بالأسماء']);
    expect(s.dropped).toEqual([]);
    expect(s.keptVerses).toBe(2);
    expect(mergeSummary(R1, [R1, R2]).dropped).toContain('المحور الثالث: أثر الإيمان بالأسماء');
  });
});

describe('merge prompt sends the sections chosen from each reply (2-hour lecture finding)', () => {
  it('keeps a late section of reply 2 that the user picked, even when reply 1 is long', async () => {
    const { diffReplies, defaultChoices } = await import('../expert/councilDiff');
    const { buildMergePrompt, compareReplies } = await import('../expert/council');
    const long = 'شرح '.repeat(3000);
    const r1 = `# م\n## الأهداف\n1. يحدد\n## المحور الأول: التأصيل\n${long}\n## الإلحاد في الأسماء\n${long}`;
    const r2 = `# م\n## الأهداف\n1. يشرح\n## مقدمة طويلة\n${'كلام '.repeat(9000)}\n## أدلة الثبوت من الكتاب والسنة\nنص فريد في الرد الثاني ﴿قُلْ هُوَ اللَّهُ أَحَدٌ﴾ [الإخلاص: 1]`;
    const diff = diffReplies([r1, r2]);
    const choices = defaultChoices(diff);
    const k = diff.rows.findIndex((row) => row.title.includes('مقدمة'));
    choices[k] = 0; // the user does not want reply 2's long intro
    const prompt = buildMergePrompt({ replies: [r1, r2], comparisons: compareReplies([r1, r2], 'lectures', null), workflow: 'lectures', lang: 'ar', diff, choices });
    expect(prompt).toContain('نص فريد في الرد الثاني');
    expect(prompt).not.toContain('كلام كلام كلام');
    expect(prompt).not.toContain('اختُصرت');
  });
});

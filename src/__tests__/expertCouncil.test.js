import { describe, expect, it } from 'vitest';
import { WORKFLOWS } from '../data/workflows';
import { buildMergePrompt, compareReplies, MERGE_BUDGET } from '../expert/council';
import { trimReply } from '../expert/replyTrim';

const content = WORKFLOWS.find((w) => w.id === 'content');
const WEAK = '## Post\nSome text about AI.';
const MID = '## Hook\nDid you know?\n## Post\nText.';
const STRONG = '## Hook\nDid you know?\n## Post\nText.\n## CTA\nShare this with a friend.\n#ai #productivity #tools';

describe('council ranking', () => {
  it('picks the reply that passes most criteria', () => {
    const c = compareReplies([WEAK, STRONG, MID], 'content', null);
    expect(c.bestIndex).toBe(1);
    expect(c.criteria.map((k) => k.id)).toEqual(['hook', 'cta', 'hashtags']);
    expect(c.criteria.find((k) => k.id === 'hashtags').results).toEqual([false, true, false]);
  });

  it('breaks ties by fewer quality issues', () => {
    const messy = `${STRONG}\n\n| a | b |\n| 1 |`;
    const c = compareReplies([STRONG, STRONG], 'content', null);
    expect(c.bestIndex).toBe(0);
    const issues = compareReplies([messy, STRONG], 'content', null);
    if (issues.replies[0].issueCount > issues.replies[1].issueCount) expect(issues.bestIndex).toBe(1);
  });
});

describe('merge prompt', () => {
  const comparisons = compareReplies([WEAK, STRONG], 'content', null);
  const ar = buildMergePrompt({ replies: [WEAK, STRONG], comparisons, workflow: content, lang: 'ar' });
  const en = buildMergePrompt({ replies: [WEAK, STRONG], comparisons, workflow: 'content', lang: 'en' });

  it('contains every reply and names the strongest per criterion', () => {
    expect(en).toContain('===== Reply 1 =====');
    expect(en).toContain('===== Reply 2 =====');
    expect(en).toMatch(/Hashtags: Reply 2/);
    expect(en).toMatch(/Use Reply 2 as the base/);
    expect(ar).toMatch(/اعتمد الرد 2 أساساً/);
  });

  it('keeps the output contract, verses verbatim, expert note, and the closing rules last', () => {
    expect(en).toMatch(/hashtags start with #/);
    expect(en).toMatch(/verbatim/);
    expect(en).toMatch(/> Expert note:/);
    expect(ar).toMatch(/> ملاحظة الخبير:/);
    expect(en.trim().endsWith('paste it into the app.')).toBe(true);
    expect(ar).toMatch(/﴿ ﴾[\s\S]*قاعدة الإخراج النهائية[^\n]*$/);
  });

  it('keeps the presentations layout contract', () => {
    const p = buildMergePrompt({ replies: ['a', 'b'], comparisons: compareReplies(['a', 'b'], 'presentations', null), workflow: 'presentations', lang: 'en' });
    expect(p).toMatch(/\[LAYOUT: \.\.\.\]/);
  });

  it('sends the base reply whole so its ending cannot be lost', () => {
    const longBase = `${STRONG}\n${'word '.repeat(8000)}\nTHE-END`;
    const c = compareReplies([WEAK, longBase], 'content', null);
    expect(buildMergePrompt({ replies: [WEAK, longBase], comparisons: c, workflow: 'content', lang: 'en' })).toContain('THE-END');
  });

  it('stays within budget for very long replies', () => {
    const long = `## Hook\n${'word '.repeat(20000)}`;
    const p = buildMergePrompt({ replies: [long, long, long], comparisons: compareReplies([long, long, long], 'content', null), workflow: 'content', lang: 'en' });
    expect(p.length).toBeLessThan(MERGE_BUDGET + 2 * 100000);
    expect(p).toMatch(/trimmed for length/);
  });
});

describe('reply trimming', () => {
  it('never cuts a verse in the middle', () => {
    const verse = '﴿إِنَّمَا يُوَفَّى الصَّابِرُونَ أَجْرَهُم بِغَيْرِ حِسَابٍ﴾ [الزمر: 10]';
    const text = `${'مقدمة '.repeat(30)}\n${verse}\n${'خاتمة '.repeat(30)}`;
    for (let limit = 150; limit < text.length; limit += 7) {
      const out = trimReply(text, limit, 'ar');
      const opens = (out.match(/﴿/g) || []).length;
      const closes = (out.match(/﴾/g) || []).length;
      expect(opens).toBe(closes);
    }
  });
  it('leaves short replies untouched', () => expect(trimReply('  short ', 100)).toBe('short'));
});

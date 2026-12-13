import { describe, expect, it } from 'vitest';
import { buildExpertPlan } from '../expert/expertPlan';
import { buildImprovePrompt, extractExpertNote, reviewContent } from '../expert/expertReview';

const passIds = (review) => review.filter((r) => r.pass).map((r) => r.id);
const failIds = (review) => review.filter((r) => !r.pass).map((r) => r.id);

const LECTURE_AR = `# محاضرة: الصبر
## الأهداف التعليمية
- أن يحدد الطالب معنى الصبر لغة واصطلاحاً.
- تطبيق خطوات الصبر على موقف يومي.
## الجدول الزمني
| المرحلة | الزمن |
| --- | --- |
| التمهيد | 5 دقائق |
| المحور الأول | 10 دقائق |
| المحور الثاني | 10 دقائق |
| التقويم | 5 دقائق |
## المحور الأول: معنى الصبر
مثال: صبر الطالب على المذاكرة.
قال تعالى: ﴿إِنَّمَا يُوَفَّى الصَّابِرُونَ أَجْرَهُم بِغَيْرِ حِسَابٍ﴾ [الزمر: 10]
## المحور الثاني: أنواع الصبر
على سبيل المثال: الصبر على الطاعة.
## أسئلة التقويم
- عرّف الصبر.
- طبّق خطوات الصبر على موقف.`;

const LECTURE_EN_BAD = `# Lecture: Patience
## Learning Objectives
- Understand patience.
- Know the types of patience.
## Axis 1: Meaning
Patience is important.
## Assessment
- What is patience?
> Expert note: none`;

describe('lecture rubric', () => {
  it('passes a well-built Arabic lecture on structure (its axes are too short for depth)', () => {
    const plan = buildExpertPlan('lectures', { answers: { duration: '30 دقيقة' }, lang: 'ar' });
    expect(failIds(reviewContent('lectures', LECTURE_AR, plan))).toEqual(['depthForDuration']);
  });

  it('fails vague English objectives, missing agenda, missing example, too few questions', () => {
    const plan = buildExpertPlan('lectures', { answers: { duration: '30 Minutes' }, lang: 'en' });
    expect(failIds(reviewContent('lectures', LECTURE_EN_BAD, plan))).toEqual(['measurableObjectives', 'assessmentPerObjective', 'agendaSum', 'examplePerAxis', 'depthForDuration']);
  });

  it('flags an agenda that does not add up to the duration', () => {
    const plan = buildExpertPlan('lectures', { answers: { duration: '45-60 دقيقة' }, lang: 'ar' });
    const item = reviewContent('lectures', LECTURE_AR, plan).find((r) => r.id === 'agendaSum');
    expect(item.pass).toBe(false);
    expect(item.detail.ar).toMatch(/30.*55/);
  });

  it('flags a cited verse without Quranic brackets', () => {
    const bad = LECTURE_AR.replace('﴿', '"').replace('﴾', '"');
    expect(failIds(reviewContent('lectures', bad, null))).toContain('versesFormat');
  });
});

const deck = (titles, extra = '') => titles.map((t, i) => `[LAYOUT: ${i ? 'BULLETS' : 'COVER'}]\n## ${t}\n- point ${i}${i === 2 ? '\n- 45% of users churn; revenue $2 million' : ''}`).join('\n\n') + extra;

describe('presentation rubric', () => {
  const plan = buildExpertPlan('presentations', { answers: { slidesCount: '6 Focused Slides' }, lang: 'en' });
  it('passes a deck with why, numbers, CTA, right size and message titles', () => {
    const text = deck(['Saving water at home', 'Why households waste a third of their water', 'Leaks cost families the most every month', 'Smart meters cut waste in half within weeks', 'We roll out in three cities by June', 'Book your free audit this week']);
    expect(failIds(reviewContent('presentations', text, plan))).toEqual([]);
  });

  it('fails label titles, no CTA, wrong size, no numbers, no why', () => {
    const text = '[LAYOUT: COVER]\n## Water\n\n[LAYOUT: BULLETS]\n## Introduction\n- a\n\n[LAYOUT: BULLETS]\n## Conclusion\n- b';
    expect(failIds(reviewContent('presentations', text, plan))).toEqual(['whySlide', 'evidenceNumbers', 'closingCta', 'slideCount', 'messageTitles']);
  });

  it('works on Arabic decks', () => {
    const text = deck(['ترشيد المياه', 'لماذا تهدر الأسر ثلث مياهها كل شهر', 'التسربات تكلّف الأسرة الكثير سنوياً', 'العدادات الذكية تخفض الهدر للنصف', 'نطلق الخدمة في ثلاث مدن بحلول يونيو', 'احجز فحصك المجاني هذا الأسبوع']).replace('45% of users churn; revenue $2 million', '45٪ من الأسر و2 مليون ريال');
    expect(failIds(reviewContent('presentations', text, plan))).toEqual([]);
  });
});

describe('business rubric', () => {
  const good = `## تحليل SWOT\n### نقاط القوة\n- a\n### نقاط الضعف\n- b\n### الفرص\n- c\n### التهديدات\n- d\n## المنافسون\n- مقهى أ\n## التحليل المالي\n- نقطة التعادل: 420 كوباً شهرياً\n- فترة الاسترداد: 14 شهراً\n## خطة أول 90 يوماً\n- الأسبوع الأول: التراخيص`;
  it('passes a full Arabic plan', () => expect(failIds(reviewContent('business', good))).toEqual([]));
  it('fails missing quadrants and number-less break-even in English', () => {
    const bad = '## SWOT\n### Strengths\n- a\n### Opportunities\n- b\n## Financials\nWe will reach break-even soon.';
    expect(failIds(reviewContent('business', bad))).toEqual(['swotQuadrants', 'breakEven', 'payback', 'competitors', 'actionPlan']);
  });
});

describe('research rubric', () => {
  it('passes thesis, takeaways, application, table, limits (EN)', () => {
    const text = '## Central idea\nX\n## Key takeaways\n- a\n## Application\n- do\n| A | B |\n|---|---|\n| 1 | 2 |\n## Limitations\n- c';
    expect(failIds(reviewContent('research', text))).toEqual([]);
  });
  it('fails an Arabic summary that only lists chapters', () => {
    expect(failIds(reviewContent('research', '## الفصل الأول\nنص\n## الفصل الثاني\nنص'))).toEqual(['thesis', 'takeaways', 'application', 'comparisonTable', 'limits']);
  });
});

describe('documents rubric', () => {
  const letterPlan = buildExpertPlan('documents', { answers: { docType: 'خطاب رسمي' }, lang: 'ar' });
  const cvPlan = buildExpertPlan('documents', { answers: { docType: 'Professional CV' }, lang: 'en' });
  it('passes a complete Arabic letter', () => {
    const text = 'التاريخ: 12/03/2026\nسعادة مدير الموارد البشرية المحترم\nالموضوع: طلب إجازة\nنص\nوتفضلوا بقبول فائق الاحترام';
    expect(failIds(reviewContent('documents', text, letterPlan))).toEqual([]);
  });
  it('fails a letter with no frame', () => {
    expect(failIds(reviewContent('documents', 'أرجو الموافقة على الإجازة.', letterPlan))).toEqual(['date', 'recipient', 'subject', 'closing']);
  });
  it('passes a quantified CV and fails a vague one', () => {
    const good = '## Summary\nX\n## Experience\n- Cut costs by 20%\n- Grew sales 3x\n- Led 12 engineers\n## Skills\n- SQL\n## Education\n- BSc';
    expect(failIds(reviewContent('documents', good, cvPlan))).toEqual([]);
    expect(failIds(reviewContent('documents', good.replace(/\d+/g, 'many'), cvPlan))).toEqual(['quantified']);
  });
});

describe('apps, design, content rubrics', () => {
  it('apps: MVP list + stack table + roadmap', () => {
    const good = '## MVP features\n- a\n- b\n- c\n## Tech stack\n| Layer | Tech |\n|---|---|\n| Frontend | React |\n## Roadmap\n- Phase 1';
    expect(failIds(reviewContent('apps', good))).toEqual([]);
    expect(failIds(reviewContent('apps', '## الفكرة\nتطبيق'))).toEqual(['mvpList', 'stackTable', 'roadmap']);
  });
  it('design: 5 hex + one prompt with Avoid', () => {
    const good = '#0B1B3B #C9A227 #F5F1E6 #1F2937 #E11D48\n```prompt\nA logo\nAvoid: text\n```';
    expect(failIds(reviewContent('design', good))).toEqual([]);
    expect(failIds(reviewContent('design', '#0B1B3B\n```prompt\nA\n```\n```prompt\nB\n```'))).toEqual(['fiveHex', 'onePrompt', 'avoidLine']);
  });
  it('content: hook, CTA, hashtags (AR and EN)', () => {
    expect(failIds(reviewContent('content', '## الخطاف\nسؤال\n## الدعوة\nشارك المنشور\n#ذكاء_اصطناعي #إنتاجية #تقنية'))).toEqual([]);
    expect(failIds(reviewContent('content', '## Post\nSome text'))).toEqual(['hook', 'cta', 'hashtags']);
  });
});

describe('improve prompt and expert note', () => {
  const review = reviewContent('content', '## Hook\nQ\nshare this\n#a #b #c'.replace('#c', ''));
  it('asks to fix only the failed items and re-output the full reply', () => {
    const p = buildImprovePrompt(review, 'en');
    expect(p).toMatch(/Hashtags/);
    expect(p).not.toMatch(/Opening hook/);
    expect(p).toMatch(/whole reply/);
    expect(p).toMatch(/> Expert note:/);
    expect(buildImprovePrompt(review, 'ar')).toMatch(/أصلح هذه النقاط فقط/);
  });
  it('is empty when everything passed', () => {
    expect(buildImprovePrompt(review.map((r) => ({ ...r, pass: true })), 'ar')).toBe('');
  });
  it('extracts the expert note line', () => {
    expect(extractExpertNote('x\n\n> ملاحظة الخبير: أضفت نشاطاً.')).toBe('أضفت نشاطاً.');
    expect(extractExpertNote('x\n> **Expert note:** added a KPI slide')).toBe('added a KPI slide');
    expect(extractExpertNote('x')).toBe('');
  });
  it('no review for empty text', () => expect(reviewContent('lectures', '  ')).toEqual([]));
  it('every item has bilingual label and detail', () => {
    for (const r of reviewContent('lectures', LECTURE_AR, null)) {
      expect(r.label.ar && r.label.en && r.detail.ar && r.detail.en).toBeTruthy();
    }
    expect(passIds(reviewContent('lectures', LECTURE_AR, null))).toContain('versesFormat');
  });
});

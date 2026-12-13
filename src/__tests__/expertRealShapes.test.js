// Shapes seen in real AI replies during QA that the first rubric draft missed.
import { describe, expect, it } from 'vitest';
import { buildExpertPlan } from '../expert/expertPlan';
import { reviewContent } from '../expert/expertReview';
import { agendaMinutes } from '../expert/rubrics/agendaMinutes';

const byId = (review, id) => review.find((r) => r.id === id);

describe('real reply shapes', () => {
  it('reads a minutes column of bare numbers and skips the total row', () => {
    const text = '| الفقرة | الدقائق |\n|---|---|\n| التمهيد | 5 |\n| المحور الأول | 10 |\n| المحور الثاني | 40 |\n| **المجموع** | **55** |';
    expect(agendaMinutes(text)).toBe(55);
  });

  it('counts "دقيقتان" and skips the total-duration row', () => {
    const text = '| العنصر | التفاصيل |\n|---|---|\n| المدة الكلية | 55 دقيقة |\n| التمهيد | 5 دقائق |\n| المحاور | 48 دقيقة |\n| الختام | 2 دقيقتان |';
    expect(agendaMinutes(text)).toBe(55);
  });

  it('finds the example in a "### مثال عملي" sub-section of each axis', () => {
    const text = '## المحور الأول: TCP\n### الشرح\nنص\n### مثال عملي\nنص\n## المحور الثاني: DNS\n### مثال عملي\nنص';
    expect(byId(reviewContent('lectures', text, null), 'examplePerAxis').pass).toBe(true);
  });

  it('does not take an axis titled "تقييم المصادر" for the assessment, and ignores answer options and answer keys', () => {
    const text = '## الأهداف\n1. يحدد الرأي.\n2. يحلل الحجة.\n## المحور الثالث: تقييم المصادر\nمثال: خبر.\n## اختبار التقويم السريع\n1. سؤال؟\n   - أ) خيار\n   - ب) خيار\n2. سؤال؟\n### نموذج الإجابة\n1. أ\n2. ب';
    expect(byId(reviewContent('lectures', text, null), 'assessmentPerObjective').detail.en).toBe('Assessment items: 2 — objectives: 2.');
  });

  it('accepts MVP features written as a priority table', () => {
    const text = '## مصفوفة الميزات (MVP)\n| الميزة | الأولوية |\n|---|---|\n| إنشاء عادة | MVP |\n| تذكير | MVP |\n| إحصائيات | MVP |';
    expect(byId(reviewContent('apps', text), 'mvpList').pass).toBe(true);
  });

  it('counts KPI cards as evidence', () => {
    const plan = buildExpertPlan('presentations', { answers: {}, lang: 'ar' });
    const text = '[LAYOUT: COVER]\n# عنوان\n\n[LAYOUT: KPI]\n## لماذا يتحتم التحول الرقمي الآن\n- ~70% | من المبادرات تتعثر\n- 12 شهراً | مدة الخطة';
    expect(byId(reviewContent('presentations', text, plan), 'evidenceNumbers').pass).toBe(true);
  });

  it('reads "فترة استرداد" without the article as payback', () => {
    expect(byId(reviewContent('business', '| فترة استرداد CAC | نحو 6 أشهر |'), 'payback').pass).toBe(true);
  });
});

describe('lecture rubric on a real technical lecture (QA matrix finding)', () => {
  const reply = `# الشبكات
## الأهداف التعليمية القابلة للقياس
بنهاية المحاضرة يكون الطالب قادراً على أن:
1. **يشرح** وظيفة كل طبقة في نموذج TCP/IP.
2. **يتتبع** خطوات تحويل اسم نطاق إلى عنوان IP.
3. **يقارن** بين HTTP/2 وHTTP/3.
4. **يطبّق** أمري ping وdig.
## اختبار التقويم السريع
**السؤال الأول (الهدف 1):** ما ترتيب المصافحة؟
أ) ACK ب) SYN
**السؤال الثاني (الهدف 2):** ما ترتيب الاستعلام؟
**السؤال الثالث (الهدف 3):** ما ميزة HTTP/3؟
**السؤال الرابع (الهدف 4):** فسّر السبب.
### نموذج الإجابة المختصر
1. ب`;
  it('counts paragraph-style questions and accepts «يتتبع»', async () => {
    const { reviewContent } = await import('../expert/expertReview');
    const items = reviewContent('lectures', reply, null);
    const byId = Object.fromEntries(items.map((i) => [i.id, i.pass]));
    expect(byId.measurableObjectives).toBe(true);
    expect(byId.assessmentPerObjective).toBe(true);
  });
});

describe('lecture rubric: numbered bold questions (QA matrix finding)', () => {
  it('counts «**1. (الهدف 1)** …؟» questions and ignores options', async () => {
    const { reviewContent } = await import('../expert/expertReview');
    const reply = `# م\n## الأهداف\n1. **يحدد** أ\n2. **يشرح** ب\n## اختبار التقويم السريع\n**1. (الهدف 1)** أيّ مما يأتي صحيح؟\n\nأ) س  ب) ص\n\n**2. (الهدف 2)** ما المنهج؟\n\nأ) س  ب) ص\n### نموذج الإجابة المختصر\n1. ب`;
    const item = reviewContent('lectures', reply, null).find((i) => i.id === 'assessmentPerObjective');
    expect(item.pass).toBe(true);
  });
});

describe('agenda total row with an empty first cell (2-hour lecture finding)', () => {
  it('does not count «| | **المجموع** | **120** |» twice', async () => {
    const { agendaMinutes } = await import('../expert/rubrics/agendaMinutes');
    const t = '| م | الفقرة | الزمن (دقيقة) |\n|---|---|---|\n| 1 | التمهيد | 60 |\n| 2 | المحور | 60 |\n| | **المجموع** | **120** |';
    expect(agendaMinutes(t)).toBe(120);
  });
});

describe('two tables separated by a blank line (2-hour lecture finding)', () => {
  it('become two tables, not one merged table', async () => {
    const { parseSlidesFromMarkdown } = await import('../utils/markdownParser');
    const md = '# م\nس\n\n## بطاقة المحاضرة\n\n| البند | التفصيل |\n|---|---|\n| الفئة | عام |\n\n| م | الفقرة | الزمن |\n|---|---|---|\n| 1 | التمهيد | 9 |';
    const slides = parseSlidesFromMarkdown(md);
    const cardSlides = slides.filter((s) => s.title.startsWith('بطاقة المحاضرة'));
    expect(cardSlides.length).toBe(2);
    expect(cardSlides[0].table.headers).toEqual(['البند', 'التفصيل']);
    expect(cardSlides[1].table.headers).toEqual(['م', 'الفقرة', 'الزمن']);
  });
});

describe('agenda row whose topic mentions «المدة» (review finding)', () => {
  it('is counted', async () => {
    const { agendaMinutes } = await import('../expert/rubrics/agendaMinutes');
    const t = '| م | الفقرة | الزمن (دقيقة) |\n|---|---|---|\n| 1 | شرح أحكام المدة الشرعية للعدّة | 10 |\n| 2 | التطبيق | 20 |\n| | **المجموع** | **30** |';
    expect(agendaMinutes(t)).toBe(30);
  });
});

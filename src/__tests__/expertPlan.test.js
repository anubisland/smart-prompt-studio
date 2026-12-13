import { describe, expect, it } from 'vitest';
import { WORKFLOWS } from '../data/workflows';
import { buildExpertPlan } from '../expert/expertPlan';
import { parseDurationMinutes } from '../expert/plans/lectures';

const sumMinutes = (plan) => plan.sections.reduce((a, s) => a + s.minutes, 0);

describe('lecture plan — duration parsing', () => {
  it.each([
    ['45-60 دقيقة', 55], ['30 دقيقة', 30], ['ورشة ساعتين', 120],
    ['45-60 Minutes', 55], ['30 Minutes', 30], ['2-Hour Workshop', 120], ['٩٠ دقيقة', 90]
  ])('%s → %i', (value, minutes) => {
    expect(parseDurationMinutes(value)).toEqual({ series: false, minutes });
  });

  it('a series becomes sessions', () => {
    expect(parseDurationMinutes('سلسلة دروس').series).toBe(true);
    expect(parseDurationMinutes('Multi-part Course').series).toBe(true);
  });
});

describe('lecture plan — timed agenda', () => {
  for (const duration of ['30 دقيقة', '45-60 دقيقة', 'ورشة ساعتين', '45-60 Minutes', '']) {
    it(`agenda minutes sum exactly to the total (${duration || 'unanswered'})`, () => {
      const plan = buildExpertPlan('lectures', { idea: 'x', answers: { duration }, lang: 'ar' });
      expect(sumMinutes(plan)).toBe(plan.total ?? 45);
      expect(plan.sections).toHaveLength(4 + plan.depth.axes);
    });
  }

  it('a series is planned session by session', () => {
    const plan = buildExpertPlan('lectures', { answers: { duration: 'سلسلة دروس' }, lang: 'ar' });
    expect(plan.series).toBe(true);
    expect(plan.sections).toHaveLength(4);
    expect(sumMinutes(plan)).toBe(plan.total);
  });

  it('principles name Bloom verbs, 1:1 assessment and verse brackets', () => {
    const text = buildExpertPlan('lectures', { answers: {}, lang: 'ar' }).principles.join(' ');
    expect(text).toMatch(/بلوم/);
    expect(text).toMatch(/1:1/);
    expect(text).toContain('﴿ ﴾');
  });
});

describe('unanswered targets are suggestions, not graded', () => {
  it('no duration answer → no total to grade against', () => {
    expect(buildExpertPlan('lectures', { answers: {}, lang: 'ar' }).total).toBeNull();
  });
  it('no slide-count answer → no range to grade against', () => {
    const plan = buildExpertPlan('presentations', { answers: {}, lang: 'en' });
    expect(plan.range).toBeNull();
    expect(plan.principles.join()).toMatch(/suggested/);
  });
});

describe('presentation plan — storyline', () => {
  it.each([['6 شرائح مركّزة', 6], ['8-10 شرائح قياسية', 9], ['12 شريحة شاملة', 12], ['12 Comprehensive Slides', 12]])('%s → %i slides', (slidesCount, n) => {
    const plan = buildExpertPlan('presentations', { answers: { slidesCount }, lang: 'ar' });
    expect(plan.sections).toHaveLength(n);
    expect(plan.range[0]).toBeLessThanOrEqual(n);
    expect(plan.range[1]).toBeGreaterThanOrEqual(n);
  });

  it('opens with cover and why, ends with the call to action', () => {
    const plan = buildExpertPlan('presentations', { answers: { slidesCount: '8-10 Standard Slides' }, lang: 'en' });
    expect(plan.sections[0].heading).toMatch(/Cover/);
    expect(plan.sections[1].heading).toMatch(/Problem/);
    expect(plan.sections.at(-1).heading).toMatch(/call to action/i);
  });

  it('adapts the middle to the goal', () => {
    const pitch = buildExpertPlan('presentations', { answers: { purpose: 'Pitch & Persuade', slidesCount: '12 Comprehensive Slides' }, lang: 'en' });
    const teach = buildExpertPlan('presentations', { answers: { purpose: 'تعليمي وتدريبي', slidesCount: '12 شريحة شاملة' }, lang: 'en' });
    expect(pitch.sections.map((s) => s.heading).join()).toMatch(/Business model/);
    expect(teach.sections.map((s) => s.heading).join()).toMatch(/Learning objectives/);
  });

  it('uses the source analysis when the count is unanswered', () => {
    const plan = buildExpertPlan('presentations', { answers: {}, sourceAnalysis: { suggestedSlides: 7 }, lang: 'ar' });
    expect(plan.sections).toHaveLength(7);
  });
});

describe('other plans', () => {
  it('business plan has SWOT, financials with break-even/payback and a 90-day plan', () => {
    const plan = buildExpertPlan('business', { answers: {}, lang: 'ar' });
    const text = plan.sections.map((s) => `${s.heading} ${s.purpose}`).join(' ');
    expect(text).toMatch(/SWOT/);
    expect(text).toMatch(/نقطة التعادل/);
    expect(text).toMatch(/الاسترداد/);
    expect(text).toMatch(/90/);
  });

  it.each([['خطاب رسمي', 'letter'], ['Professional CV', 'cv'], ['تقرير إداري / تنفيذي', 'report'], ['Cover Letter', 'cover']])('document type %s → %s', (docType, kind) => {
    expect(buildExpertPlan('documents', { answers: { docType }, lang: 'ar' }).kind).toBe(kind);
  });

  it('research plan covers thesis, method, table, takeaways, application and limits', () => {
    const headings = buildExpertPlan('research', { answers: {}, lang: 'en' }).sections.map((s) => s.heading).join(' | ');
    for (const re of [/Thesis/, /Method/, /Comparison/, /takeaways/, /Application/, /Limits/]) expect(headings).toMatch(re);
  });

  it('apps plan has MVP, stack table and roadmap; design has one prompt; content has 5-day schedule', () => {
    expect(buildExpertPlan('apps', { lang: 'en' }).sections.map((s) => s.heading).join()).toMatch(/MVP.*stack.*Roadmap/s);
    expect(buildExpertPlan('design', { lang: 'en' }).sections.map((s) => s.purpose).join()).toMatch(/Exactly one prompt/);
    const video = buildExpertPlan('content', { answers: { platform: 'فيديو قصير (Reels / TikTok)' }, lang: 'ar' });
    expect(video.sections.map((s) => s.heading).join()).toMatch(/بالثواني/);
    expect(video.sections.at(-1).heading).toMatch(/5 أيام/);
  });

  for (const wf of WORKFLOWS) {
    for (const lang of ['ar', 'en']) {
      it(`${wf.id}/${lang}: plan is complete with no undefined`, () => {
        const plan = buildExpertPlan(wf.id, { idea: 'Topic', answers: {}, lang });
        expect(plan.sections.length).toBeGreaterThan(2);
        expect(plan.principles.length).toBeGreaterThan(1);
        expect(JSON.stringify([plan.title, plan.sections, plan.principles])).not.toMatch(/undefined|null|NaN/);
      });
    }
  }

  it('unknown workflow has no plan', () => {
    expect(buildExpertPlan('nope', {})).toBeNull();
  });
});

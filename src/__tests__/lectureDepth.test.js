import { describe, expect, it } from 'vitest';
import { buildExpertPlan } from '../expert/expertPlan';
import { lectureDepth, parseDurationMinutes } from '../expert/plans/lectures';
import { depthCheck } from '../expert/rubrics/lectures';

describe('lecture duration options', () => {
  it.each([
    ['ساعة', 60], ['ساعة ونصف', 90], ['ساعتين', 120], ['ورشة ساعتين', 120],
    ['1 Hour', 60], ['1.5 Hours', 90], ['2 Hours', 120], ['45-60 دقيقة', 55]
  ])('%s → %i minutes', (value, minutes) => {
    expect(parseDurationMinutes(value)).toEqual({ series: false, minutes });
  });
});

describe('depth scales with duration', () => {
  it('adds axes and words for longer sessions', () => {
    expect(lectureDepth(55)).toEqual({ axes: 3, wordsPerAxis: 250 });
    expect(lectureDepth(90)).toEqual({ axes: 4, wordsPerAxis: 400 });
    expect(lectureDepth(120).axes).toBeGreaterThanOrEqual(5);
  });

  it('the 2-hour plan has one agenda row per axis and still sums to 120', () => {
    const plan = buildExpertPlan('lectures', { idea: 'x', answers: { duration: 'ساعتين' }, lang: 'ar' });
    expect(plan.sections.filter((s) => /المحور/.test(s.heading))).toHaveLength(plan.depth.axes);
    expect(plan.sections.reduce((a, s) => a + s.minutes, 0)).toBe(120);
  });
});

const axis = (n, words) => `## المحور ${n}: عنوان\n${Array.from({ length: words }, () => 'شرح').join(' ')}\nمثال: كذا.`;

describe('depth rubric check', () => {
  const plan90 = buildExpertPlan('lectures', { answers: { duration: 'ساعة ونصف' }, lang: 'ar' });

  it('fails headline-only axes for a 90-minute session, with numbers in the detail', () => {
    const thin = [1, 2, 3, 4].map((n) => axis(n, 40)).join('\n');
    const res = depthCheck(thin, plan90);
    expect(res.pass).toBe(false);
    expect(res.detail.ar).toMatch(/400/);
  });

  it('fails too few axes even when each is long', () => {
    expect(depthCheck([1, 2, 3].map((n) => axis(n, 420)).join('\n'), plan90).pass).toBe(false);
  });

  it('passes full explanations', () => {
    expect(depthCheck([1, 2, 3, 4].map((n) => axis(n, 420)).join('\n'), plan90).pass).toBe(true);
  });
});

import { describe, expect, it } from 'vitest';
import { buildRepairPrompt } from '../quality/repairPrompt';
import { ISSUE_CODES, describeIssue } from '../quality/issueMessages';

describe('buildRepairPrompt', () => {
  it('is empty when there is nothing to fix', () => {
    expect(buildRepairPrompt([], 'ar')).toBe('');
  });

  it('asks only to continue when the reply was cut off', () => {
    const p = buildRepairPrompt([{ code: 'truncated', severity: 'high' }, { code: 'noClosing', severity: 'low' }], 'en');
    expect(p).toMatch(/continue exactly where you stopped/i);
    expect(p).not.toMatch(/CLOSING/);
  });

  it('lists the worst issues first with slide numbers filled in', () => {
    const p = buildRepairPrompt(
      [{ code: 'missingNotes', severity: 'low', slide: 3 }, { code: 'longBullet', severity: 'medium', slide: 2 }],
      'en'
    );
    expect(p.indexOf('Slide 2')).toBeLessThan(p.indexOf('Slide 3'));
  });
});

describe('issue messages', () => {
  for (const code of ISSUE_CODES) {
    it(`${code} has text in both languages for user and model`, () => {
      for (const lang of ['ar', 'en']) {
        for (const aud of ['user', 'model']) {
          expect(describeIssue({ code, slide: 1, count: 2, layout: 'X', title: 'T' }, lang, aud)).not.toMatch(/\{\w+\}|^\w+$/);
        }
      }
    });
  }
});

import { describe, expect, it } from 'vitest';
import { firstImagePrompt } from '../components/DesignNextStep';
import { WORKFLOWS } from '../data/workflows';

describe('firstImagePrompt', () => {
  it('takes the first fenced prompt block', () => {
    expect(firstImagePrompt('# T\n```prompt\nA gold icon\nAvoid: text\n```\n```prompt\nsecond\n```')).toBe('A gold icon\nAvoid: text');
  });
  it('returns empty when there is no prompt block', () => {
    expect(firstImagePrompt('# T\nno code')).toBe('');
  });
  it('finds a prompt in both design demo replies', () => {
    const wf = WORKFLOWS.find((w) => w.id === 'design');
    expect(firstImagePrompt(wf.demoResponse.ar)).not.toBe('');
    expect(firstImagePrompt(wf.demoResponse.en)).not.toBe('');
  });
});

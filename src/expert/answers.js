// Answers are stored as the option label in the UI language at the time they
// were picked. Plans and rubrics work on the option's position instead, so the
// same expertise applies whichever language the user answered in.
import { WORKFLOWS } from '../data/workflows';

export function optionIndex(workflowId, questionId, value) {
  if (!value) return -1;
  const wf = WORKFLOWS.find((w) => w.id === workflowId);
  const q = wf?.questions.find((x) => x.id === questionId);
  if (!q) return -1;
  return q.options.findIndex((o) => o.ar === value || o.en === value);
}

// Picks the string for the plan language: tr(lang)('عربي', 'English').
export const tr = (lang) => (ar, en) => (lang === 'ar' ? ar : en);

// Splits a whole into integer parts proportional to weights that sum exactly to
// the whole (largest-remainder rounding).
export function apportion(total, weights) {
  const sum = weights.reduce((a, b) => a + b, 0);
  const raw = weights.map((w) => (total * w) / sum);
  const parts = raw.map(Math.floor);
  let left = total - parts.reduce((a, b) => a + b, 0);
  const order = raw.map((r, i) => [r - Math.floor(r), i]).sort((a, b) => b[0] - a[0]);
  for (let k = 0; left > 0; k = (k + 1) % order.length, left -= 1) parts[order[k][1]] += 1;
  return parts;
}

export const section = (heading, purpose, budget, extra = {}) => ({ heading, purpose, budget, ...extra });

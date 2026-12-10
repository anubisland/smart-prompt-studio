// Builds a short follow-up prompt the user pastes into the same AI chat, so the
// model fixes its own answer. Costs the app nothing; the user's model does it.
import { describeIssue } from './issueMessages';

const SEVERITY_ORDER = { high: 0, medium: 1, low: 2 };
const MAX_ITEMS = 8; // long fix lists get ignored by models; send the worst first

export function buildRepairPrompt(issues, lang) {
  if (!issues.length) return '';
  const isAr = lang === 'ar';

  if (issues.some((i) => i.code === 'truncated')) {
    return describeIssue({ code: 'truncated' }, lang, 'model');
  }

  const items = [...issues]
    .sort((a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity])
    .map((i) => describeIssue(i, lang, 'model'))
    .filter((v, idx, arr) => arr.indexOf(v) === idx)
    .slice(0, MAX_ITEMS)
    .map((line, idx) => `${idx + 1}. ${line}`)
    .join('\n');

  return isAr
    ? `راجعتُ ردّك فوجدت أنه يخالف التنسيق المطلوب في النقاط التالية:\n${items}\n\nأعد إخراج الرد كاملاً بعد إصلاح هذه النقاط فقط، مع الالتزام بنفس التنسيق والمحتوى، وابدأ مباشرة بالمحتوى دون أي مقدمات.`
    : `I reviewed your reply and it breaks the required format in these points:\n${items}\n\nRe-output the full reply with only these points fixed, keeping the same format and content, and start directly with the content—no preamble.`;
}

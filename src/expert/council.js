// Council of experts: compares 2–3 replies to the same prompt, picks the best
// base, and builds one prompt that asks an AI to merge the strongest parts of
// each into a single final reply — like merging several engineers' designs.
import { checkResponse } from '../quality/responseCheck';
import { QURAN_RULE, TEXT_ONLY_RULE } from '../skills/skillRegistry';
import { OUTPUT_CONTRACTS } from './contracts';
import { EXPERT_NOTE_LABEL } from './expertPrompt';
import { reviewContent } from './expertReview';
import { trimReply } from './replyTrim';

export const MERGE_BUDGET = 24000;

export function evaluateReply(text, workflowId, plan) {
  const check = checkResponse(text, workflowId);
  const review = reviewContent(workflowId, check.text, plan);
  return { text: check.text, review, passed: review.filter((r) => r.pass).length, issueCount: check.issues.length, status: check.status };
}

// { criteria: [{ id, label, results: [bool per reply] }], replies, bestIndex }
export function compareReplies(texts, workflowId, plan) {
  const replies = texts.map((t) => evaluateReply(t, workflowId, plan));
  const criteria = (replies[0]?.review || []).map((c, k) => ({ id: c.id, label: c.label, results: replies.map((r) => Boolean(r.review[k]?.pass)) }));
  let bestIndex = 0;
  replies.forEach((r, i) => {
    const b = replies[bestIndex];
    if (r.passed > b.passed || (r.passed === b.passed && r.issueCount < b.issueCount)) bestIndex = i;
  });
  return { criteria, replies, bestIndex };
}

const replyName = (i, lang) => (lang === 'ar' ? `الرد ${i + 1}` : `Reply ${i + 1}`);

function strengthsLines(comparison, lang) {
  return comparison.criteria.map((c) => {
    const winners = c.results.map((ok, i) => (ok ? replyName(i, lang) : null)).filter(Boolean);
    const who = winners.length ? winners.join(lang === 'ar' ? ' و' : ', ') : (lang === 'ar' ? 'لا أحد — أكمله أنت' : 'none — write it yourself');
    return `- ${c.label[lang]}: ${who}`;
  });
}

function mergeInstructions(comparison, workflowId, lang) {
  const base = replyName(comparison.bestIndex, lang);
  const contract = OUTPUT_CONTRACTS[workflowId]?.[lang] || '';
  const note = EXPERT_NOTE_LABEL[lang];
  return lang === 'ar'
    ? [`اعتمد ${base} أساساً لأنه حقق أكثر المعايير، وخذ من الردود الأخرى أقوى أجزائها حسب الجدول أعلاه.`, `التزم بصيغة الإخراج نفسها تماماً: ${contract}`, 'انقل الآيات والأحاديث حرفياً كما هي دون تعديل.', 'أخرج رداً واحداً نهائياً كاملاً فقط، دون مقارنة أو شرح لعملية الدمج داخله.', `اختم بسطر واحد: \`> ${note}: …\` تذكر فيه ما أخذته من كل رد ولماذا.`]
    : [`Use ${base} as the base because it met the most criteria, and take the strongest parts of the others as listed above.`, `Keep exactly the same output format: ${contract}`, 'Copy verses and hadith verbatim, unchanged.', 'Output one complete final reply only — no comparison or merge commentary inside it.', `End with one line: \`> ${note}: …\` saying what you took from each reply and why.`];
}

export function buildMergePrompt({ replies, comparisons, workflow, lang = 'ar' }) {
  const workflowId = typeof workflow === 'string' ? workflow : workflow?.id;
  const title = typeof workflow === 'object' && workflow?.title ? workflow.title[lang] : workflowId;
  // The base reply is sent whole so the merge cannot lose its ending; only the
  // other replies share the remaining budget.
  const base = comparisons.bestIndex;
  const per = Math.max(2000, Math.floor((MERGE_BUDGET - replies[base].length) / Math.max(1, replies.length - 1)));
  const isAr = lang === 'ar';
  const blocks = replies.map((r, i) => `===== ${replyName(i, lang)} =====\n${i === base ? r.trim() : trimReply(r, per, lang)}\n===== ${isAr ? 'نهاية' : 'end of'} ${replyName(i, lang)} =====`);
  return [
    isAr ? `أنت كبير الخبراء في مجلس يراجع ${replies.length === 2 ? 'ردّين' : 'ثلاثة ردود'} كتبها خبراء مختلفون للعمل نفسه (${title}). مهمتك دمجها في رد واحد نهائي هو الأفضل.` : `You are the lead expert of a council reviewing ${replies.length} replies written by different experts for the same work (${title}). Merge them into one final, best reply.`,
    '',
    ...blocks,
    '',
    isAr ? 'الأقوى في كل معيار (فحص التطبيق):' : 'Strongest per criterion (the app\'s check):',
    ...strengthsLines(comparisons, lang),
    '',
    ...mergeInstructions(comparisons, workflowId, lang).map((l) => `- ${l}`),
    '',
    QURAN_RULE[lang],
    '',
    TEXT_ONLY_RULE[lang]
  ].join('\n');
}

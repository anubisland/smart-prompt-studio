// Council of experts: compares 2–3 replies to the same prompt, picks the best
// base, and builds one prompt that asks an AI to merge the strongest parts of
// each into a single final reply — like merging several engineers' designs.
import { checkResponse } from '../quality/responseCheck';
import { QURAN_RULE, TEXT_ONLY_RULE } from '../skills/skillRegistry';
import { OUTPUT_CONTRACTS } from './contracts';
import { EXPERT_NOTE_LABEL } from './expertPrompt';
import { reviewContent } from './expertReview';
import { selectedSections } from './councilDiff';
import { trimReply } from './replyTrim';

// Free chat tiers take roughly this much pasted text comfortably.
export const MERGE_BUDGET = 60000;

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
    ? [`اعتمد ${base} أساساً لأنه حقق أكثر المعايير، وخذ من الردود الأخرى أقوى أجزائها حسب الجدول أعلاه.`, `التزم بصيغة الإخراج نفسها تماماً: ${contract}`, 'انقل الآيات والأحاديث حرفياً كما هي دون تعديل.', 'أخرج رداً واحداً نهائياً كاملاً فقط، دون مقارنة أو شرح لعملية الدمج داخله.', 'رتّب الأقسام ترتيباً منطقياً وأعد ترقيم المحاور، واجعل الجدول الزمني (إن وُجد) مطابقاً للمحاور ومجموعه كما كان.', 'إن لم تتسع مساحة الرد للعمل كاملاً فلا تختصر: توقّف عند نهاية قسم كامل واكتب في سطر أخير «— يتبع: اكتب «أكمل» لأتابع —».', `اختم بسطر واحد: \`> ${note}: …\` تذكر فيه ما أخذته من كل رد ولماذا.`]
    : [`Use ${base} as the base because it met the most criteria, and take the strongest parts of the others as listed above.`, `Keep exactly the same output format: ${contract}`, 'Copy verses and hadith verbatim, unchanged.', 'Output one complete final reply only — no comparison or merge commentary inside it.', 'Order the sections logically and renumber the axes; keep any timed agenda matching the axes and its original total.', 'If the whole work does not fit in one reply, do not shorten it: stop at the end of a full section and write a last line "— continues: type «continue» —".', `End with one line: \`> ${note}: …\` saying what you took from each reply and why.`];
}

const labelOf = (i, names, lang) => names?.[i]?.[lang] || replyName(i, lang);

// The user's decisions from the differences report: per section, which reply
// to take it from or to merge both, plus their own free-text direction.
function decisionLines({ diff, choices, guidance, names }, lang) {
  const isAr = lang === 'ar';
  const lines = (diff?.rows || []).map((row, k) => {
    const c = choices?.[k];
    if (c == null) return null;
    const how = c === 'merge'
      ? (isAr ? 'ادمج أفضل ما في الردود دون تكرار' : 'merge the best of the replies without repetition')
      : (isAr ? `خذه من ${labelOf(c, names, lang)}` : `take it from ${labelOf(c, names, lang)}`);
    return `- «${row.title}»: ${how}`;
  }).filter(Boolean);
  const out = [];
  if (lines.length) out.push(isAr ? 'قرارات المستخدم لكل قسم (التزم بها):' : "The user's decision per section (follow it):", ...lines, '');
  if (guidance?.trim()) out.push(isAr ? `توجيه المستخدم للمجلس: ${guidance.trim()}` : `The user's direction to the council: ${guidance.trim()}`, '');
  return out;
}

export function buildMergePrompt({ replies, comparisons, workflow, lang = 'ar', diff, choices, guidance, names }) {
  const workflowId = typeof workflow === 'string' ? workflow : workflow?.id;
  const title = typeof workflow === 'object' && workflow?.title ? workflow.title[lang] : workflowId;
  // The base reply is sent whole so the merge cannot lose its ending; only the
  // other replies share the remaining budget.
  const base = comparisons.bestIndex;
  const isAr = lang === 'ar';
  // With per-section choices, each reply sends only the sections taken from it.
  const parts = replies.map((r, i) => (choices ? selectedSections(r, i, diff, choices, base) : r.trim()));
  const per = Math.max(6000, Math.floor((MERGE_BUDGET - parts[base].length) / Math.max(1, replies.length - 1)));
  const blocks = parts.map((r, i) => (r ? `===== ${replyName(i, lang)} =====\n${i === base ? r : trimReply(r, per, lang)}\n===== ${isAr ? 'نهاية' : 'end of'} ${replyName(i, lang)} =====` : null)).filter(Boolean);
  return [
    isAr ? `أنت كبير الخبراء في مجلس يراجع ${replies.length === 2 ? 'ردّين كتبهما خبيران مختلفان للعمل نفسه' : 'ثلاثة ردود كتبها خبراء مختلفون للعمل نفسه'} (${title}). مهمتك دمج${replies.length === 2 ? 'هما' : 'ها'} في رد واحد نهائي هو الأفضل. أرسلنا لك من كل رد الأقسام التي اختارها المستخدم منه فقط.` : `You are the lead expert of a council reviewing ${replies.length} replies written by different experts for the same work (${title}). Merge them into one final, best reply.`,
    '',
    ...blocks,
    '',
    isAr ? 'الأقوى في كل معيار (فحص التطبيق):' : 'Strongest per criterion (the app\'s check):',
    ...strengthsLines(comparisons, lang),
    '',
    ...decisionLines({ diff, choices, guidance, names }, lang),
    ...mergeInstructions(comparisons, workflowId, lang).map((l) => `- ${l}`),
    '',
    QURAN_RULE[lang],
    '',
    TEXT_ONLY_RULE[lang]
  ].join('\n');
}

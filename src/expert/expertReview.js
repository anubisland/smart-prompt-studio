// After the AI: the studio's own expert review of the reply's CONTENT (format
// is src/quality's job). Pass/fail items with plain explanations — no scores —
// and a request that asks the same chat to fix only what failed.
import { appsRubric } from './rubrics/apps';
import { businessRubric } from './rubrics/business';
import { contentRubric } from './rubrics/content';
import { designRubric } from './rubrics/design';
import { documentsRubric } from './rubrics/documents';
import { lecturesRubric } from './rubrics/lectures';
import { presentationsRubric } from './rubrics/presentations';
import { researchRubric } from './rubrics/research';
import { EXPERT_NOTE_LABEL } from './expertPrompt';

const RUBRICS = {
  lectures: lecturesRubric,
  presentations: presentationsRubric,
  research: researchRubric,
  business: businessRubric,
  documents: documentsRubric,
  apps: appsRubric,
  design: designRubric,
  content: contentRubric
};

export function reviewContent(workflowId, text = '', plan = null) {
  const rubric = RUBRICS[workflowId];
  if (!rubric || !text.trim()) return [];
  return rubric(text, plan);
}

// The AI's own one-line summary of what it changed, if it wrote one.
export function extractExpertNote(text = '') {
  const re = new RegExp(`^>\\s*\\**\\s*(?:${EXPERT_NOTE_LABEL.ar}|${EXPERT_NOTE_LABEL.en})\\s*\\**\\s*[:：]\\s*(.+)$`, 'im');
  return text.match(re)?.[1].replace(/\*+/g, '').trim() || '';
}

export function buildImprovePrompt(review, lang = 'ar') {
  const failed = review.filter((r) => !r.pass);
  if (!failed.length) return '';
  const isAr = lang === 'ar';
  const list = failed.map((r, i) => `${i + 1}. ${r.label[lang]} — ${r.detail[lang]}`).join('\n');
  const note = EXPERT_NOTE_LABEL[lang];
  return isAr
    ? `راجعتُ ردك السابق بمعايير الخبرة، وهذه النقاط لم تتحقق بعد:\n${list}\n\nأصلح هذه النقاط فقط، دون تغيير ما سواها من المحتوى الجيد. ثم أعد كتابة ردك كاملاً من أوله إلى آخره بنفس الصيغة والتنسيق تماماً (نفس العناوين والوسوم والجداول)، واكتب الآيات كما هي بين ﴿ ﴾. اختم بسطر واحد: \`> ${note}: …\` تذكر فيه ما أصلحته.`
    : `I reviewed your previous reply against expert criteria, and these points are not met yet:\n${list}\n\nFix only these points and keep all other good content unchanged. Then rewrite your whole reply from start to finish in exactly the same format (same headings, tags and tables), keeping any verses verbatim in ﴿ ﴾. End with one line: \`> ${note}: …\` saying what you fixed.`;
}

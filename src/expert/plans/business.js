// Business plan: the sections an investor or bank officer reads, with the
// financial questions they always ask (setup cost, monthly burn, break-even,
// payback) answered in numbers with stated assumptions.
import { optionIndex, section, tr } from '../answers';

const SCALE_HINT = [
  ['ميزانية تأسيس صغيرة وتشغيل بفريق 1–3', 'Small setup budget, team of 1–3'],
  ['ميزانية متوسطة وفريق 5–20', 'Medium budget, team of 5–20'],
  ['ميزانية مؤسسية مع حوكمة ومراحل اعتماد', 'Enterprise budget with governance and approval gates']
];
const HORIZON = [['90 يوماً', '90 days'], ['12 شهراً', '12 months'], ['3 سنوات', '3 years']];

export function buildBusinessPlan({ idea, answers = {}, lang }) {
  const t = tr(lang);
  const scale = SCALE_HINT[optionIndex('business', 'budgetScale', answers.budgetScale)] || SCALE_HINT[0];
  const horizon = HORIZON[optionIndex('business', 'horizon', answers.horizon)] || HORIZON[1];
  const s = (ar, en, par, pen) => section(t(ar, en), t(par, pen), '');
  const sections = [
    s('الملخص التنفيذي', 'Executive summary', 'الفكرة، العميل، الرقم الأهم، المطلوب', 'Idea, customer, the key number, the ask'),
    s('السوق والمنافسون', 'Market & competitors', 'حجم السوق وشرائحه + 3 منافسين ونقطة تميّزنا', 'Market size and segments + 3 competitors and our edge'),
    s('نموذج العمل', 'Business model', 'من يدفع، كم، وكم مرة', 'Who pays, how much, how often'),
    s('تحليل SWOT', 'SWOT analysis', 'أربعة أرباع: القوة، الضعف، الفرص، التهديدات', 'Four quadrants: strengths, weaknesses, opportunities, threats'),
    s('التحليل المالي', 'Financials', 'تكلفة التأسيس، التكاليف الشهرية، الإيرادات، نقطة التعادل، فترة الاسترداد', 'Setup cost, monthly costs, revenue, break-even, payback period'),
    s('خطة الدخول للسوق', 'Go-to-market', 'القنوات، الرسالة، أول 100 عميل', 'Channels, message, first 100 customers'),
    s('المخاطر والتخفيف', 'Risks & mitigation', 'أعلى 5 مخاطر مع إجراء لكل منها', 'Top 5 risks, each with a mitigation'),
    s('خطة أول 90 يوماً', 'First 90 days', 'مهام أسبوعية/شهرية بمسؤول ومؤشر', 'Weekly/monthly tasks with an owner and a metric')
  ];
  return {
    title: t(`خطة العمل: ${idea || 'المشروع'}`, `Business plan: ${idea || 'the venture'}`),
    sections,
    principles: [
      t(`حجم المشروع: ${scale[0]}؛ الأفق: ${horizon[0]}.`, `Scale: ${scale[1]}; horizon: ${horizon[1]}.`),
      t('كل رقم مالي معه افتراضه وعملته.', 'Every financial figure states its assumption and currency.'),
      t('نقطة التعادل وفترة الاسترداد بأرقام صريحة (عدد عملاء أو أشهر).', 'Break-even and payback as explicit numbers (customers or months).'),
      t('SWOT بأربعة أرباع كاملة لا تقل عن 3 نقاط لكل ربع.', 'SWOT with all four quadrants, at least 3 points each.')
    ]
  };
}

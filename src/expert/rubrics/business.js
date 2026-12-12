// Business rubric: what an investor or lender looks for before reading on.
import { has, hasNumber, item } from './textChecks';

const L = (ar, en) => ({ ar, en });
const QUADRANTS = [/نقاط القوة|القوة|strengths?/i, /نقاط الضعف|الضعف|weakness(es)?/i, /الفرص|opportunit(y|ies)/i, /التهديدات|المخاطر الخارجية|threats?/i];

// A keyword counts only when its line, or the line after it, carries a number
// (a heading followed by "8 months" counts too).
const numbered = (text, re) => {
  const lines = text.split('\n');
  return lines.some((l, i) => re.test(l) && (hasNumber(l) || hasNumber(lines[i + 1] || '')));
};

export function businessRubric(text) {
  const found = QUADRANTS.filter((re) => re.test(text)).length;
  const breakEven = /نقطة التعادل|التعادل|break[- ]?even/i;
  const payback = /استرداد|payback/i;
  return [
    item('swotQuadrants', L('SWOT بأربعة أرباع', 'SWOT has all 4 quadrants'), found === 4, L(`الأرباع الموجودة: ${found} من 4.`, `Quadrants present: ${found} of 4.`)),
    item('breakEven', L('نقطة التعادل برقم', 'Break-even stated as a number'), numbered(text, breakEven), L('اذكر عدد العملاء أو الأشهر للوصول للتعادل.', 'State the customers or months needed to break even.')),
    item('payback', L('فترة الاسترداد برقم', 'Payback period stated as a number'), numbered(text, payback), L('اذكر عدد الأشهر لاسترداد رأس المال.', 'State the months needed to recover the investment.')),
    item('competitors', L('تحليل المنافسين', 'Competitors analysed'), has(text, /منافس|المنافسة|competitor|competition/i), L('سمِّ المنافسين ونقطة التميز.', 'Name the competitors and the edge over them.')),
    item('actionPlan', L('خطة تنفيذ زمنية', 'Time-bound action plan'), has(text, /90 ?يوم|٩٠ ?يوم|90-day|first 90|خطة التنفيذ|خطة العمل الزمنية|الشهر الأول|month 1|week 1|الأسبوع الأول/i), L('خطة أول 90 يوماً أو مراحل زمنية.', 'A first-90-days plan or timed phases.'))
  ];
}

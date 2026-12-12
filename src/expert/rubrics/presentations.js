// Presentation rubric: what a pitch coach checks — a reason to care, proof in
// numbers, one closing ask, the agreed length, and titles that say something.
import { parseSlidesFromMarkdown } from '../../utils/markdownParser';
import { item, toLatinDigits } from './textChecks';

// Arabic count agreement: 3–10 take the plural «شرائح», others «شريحة».
const slidesAr = (n) => (n >= 3 && n <= 10 ? `${n} شرائح` : `${n} شريحة`);

const L = (ar, en) => ({ ar, en });
const WHY = /مشكل|تحد|تحدّي|لماذا|الفجوة|الألم|معاناة|الواقع الحالي|problem|why|challenge|pain|gap|status quo/i;
const FIGURE = /\d[\d.,]*\s*(%|٪|مليون|مليار|ألف|ريال|دولار|جنيه|درهم|شهر|أشهر|سنة|سنوات|عام|أعوام|يوم|أيام|ضعف|مرة|million|billion|k\b|x\b|\$|users|مستخدم|عميل|customers|months?|years?|days?|times)|[$€£]\s*\d/gi;
const ACTION = /ابدأ|تواصل|انضم|سجّل|سجل|اطلب|احجز|قرّر|قرار|الخطوة التالية|الخطوات التالية|ندعوك|ندعوكم|استثمر|جرّب|جرب|وافق|اعتمد|call to action|contact|join|start|sign up|book|next step|invest|try|approve|decide|schedule|email/i;
const LABELS = /^(مقدمة|المقدمة|تمهيد|نظرة عامة|الخلاصة|الخاتمة|ملخص|شكراً|شكرا|أسئلة|الأجندة|جدول الأعمال|introduction|intro|overview|agenda|summary|conclusion|thank you|thanks|q\s*&\s*a|questions)$/i;

const slideText = (s) => [s.title, s.subtitle, ...(s.bullets || []), ...(s.columns || []).flatMap((c) => [c.heading, ...c.items]), ...(s.table ? [s.table.headers, ...s.table.rows].flat() : [])].join(' ');

export function isLabelTitle(title = '') {
  const t = title.replace(/^[\d٠-٩]+[.)-]\s*/, '').trim();
  return LABELS.test(t) || t.split(/\s+/).filter(Boolean).length <= 2;
}

function checks(slides, plan, count) {
  const texts = slides.map(slideText);
  // KPI cards ("70% | of projects stall") are evidence by construction.
  const kpiFigures = slides.flatMap((s) => s.kpis || []).filter((k) => /\d/.test(toLatinDigits(k.metric || '')));
  const figures = [...(toLatinDigits(texts.join(' ')).match(FIGURE) || []), ...kpiFigures];
  const tail = texts.slice(-2).join(' ');
  const content = slides.slice(1);
  const labels = content.filter((s) => isLabelTitle(s.title));
  const [min, max] = plan?.range || [0, Infinity];
  return [
    item('whySlide', L('شريحة للمشكلة أو «لماذا»', 'Has a problem / why slide'), texts.slice(1).some((t) => WHY.test(t)), L('يُفترض أن تبدأ القصة بسبب يهم الجمهور.', 'The story should open with a reason the audience cares.')),
    item('evidenceNumbers', L('دليل بالأرقام', 'Evidence with numbers'), figures.length >= 2, L(`أرقام مؤثرة وجدتها: ${figures.length}.`, `Meaningful figures found: ${figures.length}.`)),
    item('closingCta', L('ختام بدعوة محددة لإجراء', 'Closing with a concrete call to action'), ACTION.test(tail), L('آخر شريحة يجب أن تطلب إجراءً واحداً واضحاً.', 'The last slide should ask for one clear action.')),
    item('slideCount', L('عدد الشرائح ضمن المطلوب', 'Slide count within the requested range'), count >= min && count <= max,
      plan?.range ? L(`${slidesAr(count)} — المطلوب ${min}–${max}.`, `${count} slides — requested ${min}–${max}.`) : L(`${slidesAr(count)}.`, `${count} slides.`)),
    item('messageTitles', L('العناوين رسائل لا تسميات', 'Titles are messages, not labels'), content.length > 0 && labels.length * 3 <= content.length,
      L(`عناوين قصيرة أو عامة: ${labels.length} من ${content.length}.`, `Short or generic titles: ${labels.length} of ${content.length}.`))
  ];
}

// Counts the slides the AI wrote (one [LAYOUT] tag each), not the preview's
// slides: the studio splits dense slides, which is not the AI's choice.
export function presentationsRubric(text, plan) {
  const slides = parseSlidesFromMarkdown(text);
  const tags = (text.match(/^\s*\[LAYOUT:/gim) || []).length;
  return checks(slides, plan, tags || slides.length);
}

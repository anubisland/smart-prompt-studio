// Lecture rubric: what an instructional designer checks first.
import { agendaMinutes } from './agendaMinutes';
import { lectureDepth } from '../plans/lectures';
import { has, item, sectionBody, sectionsWithChildren, topLevelItems } from './textChecks';

// Bloom verbs as Arabic present tense (يحدد) or verbal noun (تحديد / التحديد), and English.
const MEASURABLE = /(ي(حدد|حدّد|ذكر|عدد|عدّد|شرح|وضح|وضّح|فسر|فسّر|طبق|طبّق|حلل|حلّل|قارن|ميز|ميّز|صنف|صنّف|ستنتج|صمم|صمّم|قيم|قيّم|نتج|كتب|بني|ستخدم|رتب|رتّب|لخص|لخّص|ستخرج|برهن|حسب|قترح|كتشف|نفذ|نفّذ|عرّف|عرف)|(ال)?(تحديد|ذكر|تعداد|شرح|توضيح|تفسير|تطبيق|تحليل|مقارنة|تمييز|تصنيف|استنتاج|تصميم|تقييم|تقويم|إنتاج|كتابة|بناء|استخدام|ترتيب|تلخيص|استخراج|حساب|اقتراح|اكتشاف|تنفيذ|صياغة|إعداد)|\b(identify|list|name|define|explain|describe|apply|use|analy[sz]e|compare|contrast|classify|distinguish|design|evaluate|assess|create|build|write|calculate|demonstrate|summari[sz]e|solve|justify|propose|detect|recognize|recognise)\b)/i;
const VAGUE = /(^|[\s-])(يفهم|يعرف|يتعرف|يتعرّف|يدرك|يستوعب|يقدّر|(ال)?فهم|(ال)?معرفة|(ال)?تعرف|(ال)?تعرّف|(ال)?إدراك|(ال)?استيعاب)(\s|$)|\b(understand|know|learn|appreciate|be aware)\b/i;
const OBJECTIVES = /أهداف|الأهداف|objectives|learning outcomes|goals/i;
const ASSESS = /تقويم|اختبار|أسئلة|تقييم|assessment|quiz|check|questions/i;
const ANSWER_KEY = /إجاب|الحل|answer|key|solution/i;
const AXIS = /محور|المحور|الجزء|axis|part|section\s*\d/i;
const EXAMPLE = /مثال|أمثلة|مثلاً|على سبيل|تطبيق عملي|example|e\.g\.|for instance|case/i;

const L = (ar, en) => ({ ar, en });

export function objectivesOf(text) {
  return topLevelItems(sectionBody(text, OBJECTIVES));
}

// An objective that opens with an Arabic action verb (يتتبع، يصوغ، يوظّف…) is
// measurable unless it is one of the vague ones; a closed verb list wrongly
// failed «يتتبع» in a real reply.
const OPENS_WITH_VERB = /^[\s*_\d.)\-–•]*(?:أن\s+)?ي[\u0600-\u06FF]{2,}/;

function objectivesCheck(text) {
  const obj = objectivesOf(text);
  const vague = obj.filter((o) => VAGUE.test(o) || !(MEASURABLE.test(o) || OPENS_WITH_VERB.test(o)));
  const pass = obj.length > 0 && vague.length === 0;
  const detail = !obj.length
    ? L('لم أجد قسماً للأهداف بنقاط.', 'No objectives section with bullet points found.')
    : pass ? L(`${obj.length} أهداف بأفعال قابلة للقياس.`, `${obj.length} objectives with measurable verbs.`)
      : L(`أهداف بأفعال غير قابلة للقياس: ${vague.length} (مثل «يفهم/يعرف»).`, `${vague.length} objective(s) use unmeasurable verbs (like "understand/know").`);
  return item('measurableObjectives', L('الأهداف بأفعال قابلة للقياس', 'Objectives use measurable verbs'), pass, detail);
}

function assessmentCheck(text) {
  const obj = objectivesOf(text).length;
  // An axis titled "تقييم المصادر" is not the assessment section.
  const section = sectionsWithChildren(text, ANSWER_KEY).find((s) => ASSESS.test(s.heading) && !AXIS.test(s.heading));
  // Questions are written as list items or as paragraphs such as
  // «**السؤال الأول (الهدف 1):** …»; answer options are not questions.
  // Any formatting models use: «**السؤال الأول:**», «**1. (الهدف 1)** …؟»,
  // or a plain line ending in «؟» — but not an answer option «أ) ب)».
  const OPTION_LINE = /^[\s*_]*(?:[أابجده]|[a-dA-D])\s*[).]/;
  const questionLines = (section?.body || '')
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l && !OPTION_LINE.test(l))
    .filter((l) => /^[*_]*(?:السؤال|سؤال|س\s*\d|Q\s*\d|Question|\d+\s*[.)])/i.test(l) || /[؟?]\s*[*_]*$/.test(l)).length;
  const qs = Math.max(topLevelItems(section?.body).length, questionLines);
  const pass = qs > 0 && qs >= obj;
  return item('assessmentPerObjective', L('سؤال تقويم لكل هدف', 'One assessment item per objective'), pass,
    L(`أسئلة التقويم: ${qs} — الأهداف: ${obj}.`, `Assessment items: ${qs} — objectives: ${obj}.`));
}

function agendaCheck(text, plan) {
  const sum = agendaMinutes(text);
  const total = plan?.total;
  const pass = sum > 0 && (!total || Math.abs(sum - total) <= 2);
  const detail = !sum ? L('لا يوجد جدول زمني بالدقائق.', 'No timed agenda in minutes.')
    : L(`مجموع الدقائق ${sum}${total ? ` والمطلوب ${total}` : ''}.`, `Agenda adds up to ${sum} min${total ? `; expected ${total}` : ''}.`);
  return item('agendaSum', L('مجموع الجدول الزمني يساوي المدة', 'Agenda minutes add up to the duration'), pass, detail);
}

// Axes are the top-most axis headings; a "### Part 1" inside an axis is not another axis.
export function axesOf(text) {
  const all = sectionsWithChildren(text).filter((s) => AXIS.test(s.heading));
  const top = Math.min(...all.map((s) => s.level));
  return all.filter((s) => s.level === top);
}

const bodyWords = (body = '') => body.replace(/[#>*_|`-]/g, ' ').split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;

// An axis may run a little short (30% slack); the owner's complaint was
// whole lectures of headline bullets, which fall far below.
const DEPTH_SLACK = 0.7;

export function depthCheck(text, plan) {
  const depth = plan?.depth || lectureDepth();
  const axes = axesOf(text);
  const words = axes.map((s) => bodyWords(s.body));
  const floor = Math.round(depth.wordsPerAxis * DEPTH_SLACK);
  const thin = words.filter((w) => w < floor).length;
  const pass = axes.length >= depth.axes && thin === 0;
  const avg = words.length ? Math.round(words.reduce((a, b) => a + b, 0) / words.length) : 0;
  const detail = !axes.length ? L('لم أجد محاور بعناوين واضحة.', 'No clearly headed axes found.')
    : L(`المحاور ${axes.length} من ${depth.axes} مطلوبة؛ متوسط الشرح ${avg} كلمة للمحور والمطلوب نحو ${depth.wordsPerAxis}؛ محاور مختصرة: ${thin}.`,
      `${axes.length} of ${depth.axes} required axes; average ${avg} words per axis, target ~${depth.wordsPerAxis}; thin axes: ${thin}.`);
  return item('depthForDuration', L('عمق الشرح يناسب مدة المحاضرة', 'Explanation depth fits the session length'), pass, detail);
}

function examplesCheck(text) {
  const axes = axesOf(text);
  const missing = axes.filter((s) => !EXAMPLE.test(s.body));
  const pass = axes.length > 0 && missing.length === 0;
  const detail = !axes.length ? L('لم أجد محاور بعناوين واضحة.', 'No clearly headed axes found.')
    : L(`محاور بلا مثال: ${missing.length} من ${axes.length}.`, `Axes without an example: ${missing.length} of ${axes.length}.`);
  return item('examplePerAxis', L('مثال لكل محور', 'Every axis has an example'), pass, detail);
}

export function versesCheck(text) {
  const cites = has(text, /قال تعالى|قوله تعالى|\[[^\]\n]{2,20}:\s*[\d٠-٩]+\]/);
  const pass = !cites || text.includes('﴿');
  return item('versesFormat', L('الآيات بين ﴿ ﴾', 'Verses in ﴿ ﴾'), pass,
    !cites ? L('لا آيات في الرد.', 'No verses in the reply.') : pass ? L('الآيات مكتوبة بالقوسين القرآنيين.', 'Verses use the Quranic brackets.') : L('توجد إشارة لآية دون ﴿ ﴾.', 'A verse is cited without ﴿ ﴾.'));
}

export const lecturesRubric = (text, plan) => [objectivesCheck(text), assessmentCheck(text), agendaCheck(text, plan), examplesCheck(text), depthCheck(text, plan), versesCheck(text)];

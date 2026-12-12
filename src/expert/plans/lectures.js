// Lecture plan: a timed agenda whose minutes add up exactly to the session,
// built the way instructional designers plan a class (hook, three axes with
// an example each, practice, assessment aligned with the objectives, wrap-up).
import { apportion, optionIndex, section, tr } from '../answers';

const SERIES_SESSIONS = 4;
const SESSION_MINUTES = 45;

// '45-60 دقيقة' → 55 (midpoint rounded to 5), 'ورشة ساعتين' → 120, '30 دقيقة' → 30.
export function parseDurationMinutes(value = '') {
  const text = String(value).replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
  if (/سلسلة|multi-part|course|series/i.test(text)) return { series: true, minutes: SERIES_SESSIONS * SESSION_MINUTES };
  if (/ساعتين|ساعتان|2-hour|two hours|2 hours/i.test(text)) return { series: false, minutes: 120 };
  const nums = (text.match(/\d+/g) || []).map(Number);
  if (!nums.length) return { series: false, minutes: /ساعة|hour/i.test(text) ? 60 : 45 };
  const isHours = /ساعة|ساعات|hour/i.test(text) && !/دقيق|min/i.test(text);
  const avg = nums.length > 1 ? (nums[0] + nums[1]) / 2 : nums[0];
  const minutes = Math.round(avg / 5) * 5 * (isHours ? 60 : 1);
  return { series: false, minutes };
}

// Arabic counted noun: 3–10 take the plural (5 دقائق), otherwise singular.
export const arMinutes = (n) => `${n} ${n >= 3 && n <= 10 ? 'دقائق' : 'دقيقة'}`;

const AGENDA_WEIGHTS = [8, 22, 22, 22, 12, 9, 5];

function singleSessionSections(minutes, t) {
  const m = apportion(minutes, AGENDA_WEIGHTS);
  const min = (n) => t(arMinutes(n), `${n} min`);
  const axis = (n, k) => section(t(`المحور ${n}`, `Axis ${n}`), t('فكرة واحدة واضحة + مثال تطبيقي واحد', 'One clear idea + one worked example'), min(m[k]), { minutes: m[k] });
  return [
    section(t('التمهيد والخطاف', 'Hook & objectives'), t('سؤال أو موقف يثير الفضول ثم عرض الأهداف', 'A curious question or scenario, then the objectives'), min(m[0]), { minutes: m[0] }),
    axis(1, 1), axis(2, 2), axis(3, 3),
    section(t('نشاط تطبيقي', 'Practice activity'), t('تمرين فردي أو جماعي يطبّق المحاور', 'Individual or group task applying the axes'), min(m[4]), { minutes: m[4] }),
    section(t('التقويم', 'Assessment'), t('سؤال تقويم لكل هدف', 'One check question per objective'), min(m[5]), { minutes: m[5] }),
    section(t('الخلاصة والختام', 'Wrap-up'), t('ثلاث أفكار تبقى + تكليف قصير', 'Three takeaways + a short follow-up task'), min(m[6]), { minutes: m[6] })
  ];
}

function seriesSections(t) {
  const focus = [t('التأسيس والمفاهيم', 'Foundations'), t('التعمق والأمثلة', 'Deepening with examples'), t('التطبيق العملي', 'Hands-on practice'), t('المراجعة والتقويم', 'Review & assessment')];
  return focus.map((f, i) => section(t(`الجلسة ${i + 1}: ${f}`, `Session ${i + 1}: ${f}`), t('خطاف، محور رئيسي بمثال، نشاط، سؤالا تقويم', 'Hook, one main axis with an example, activity, two check questions'), t(arMinutes(SESSION_MINUTES), `${SESSION_MINUTES} min`), { minutes: SESSION_MINUTES }));
}

export function buildLecturesPlan({ idea, answers = {}, lang }) {
  const t = tr(lang);
  const { series, minutes } = parseDurationMinutes(answers.duration || '');
  const extras = optionIndex('lectures', 'extras', answers.extras);
  const sections = series ? seriesSections(t) : singleSessionSections(minutes, t);
  const principles = [
    t('اكتب الأهداف بأفعال قابلة للقياس (تصنيف بلوم): يحدد، يشرح، يطبّق، يحلّل، يقارن، يقيّم — لا «يفهم» ولا «يعرف».', 'Write objectives with measurable Bloom verbs (identify, explain, apply, analyse, compare, evaluate) — never "understand" or "know".'),
    t('مثال واحد ملموس على الأقل لكل محور.', 'At least one concrete example per axis.'),
    t('سؤال تقويم واحد على الأقل مقابل كل هدف (تطابق 1:1).', 'At least one assessment question for every objective (1:1 alignment).'),
    t(`جدول زمني بالدقائق مجموعه ${minutes} دقيقة بالضبط.`, `A timed agenda in minutes that adds up to exactly ${minutes} minutes.`),
    t('إن وردت آيات فبالرسم المضبوط بين ﴿ ﴾ مع [السورة: الآية].', 'Any verse in ﴿ ﴾ with full diacritics and [Surah: verse].')
  ];
  if (extras === 1 || extras === 3) principles.push(t('النشاط الجماعي بخطوات وزمن ومنتَج متوقع.', 'The group activity has steps, timing and an expected output.'));
  // An unanswered duration is only a suggestion; the review does not grade it.
  const total = answers.duration ? minutes : null;
  return { title: t(`خطة المحاضرة: ${idea || 'الموضوع'}`, `Lecture plan: ${idea || 'the topic'}`), total, series, sections, principles };
}

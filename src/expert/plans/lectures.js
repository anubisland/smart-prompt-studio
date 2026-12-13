// Lecture plan: a timed agenda whose minutes add up exactly to the session,
// built the way instructional designers plan a class (hook, 3–6 axes by
// duration, practice, assessment aligned with the objectives, wrap-up).
import { apportion, optionIndex, section, tr } from '../answers';

const SERIES_SESSIONS = 4;
const SESSION_MINUTES = 45;

// '45-60 دقيقة' → 55 (midpoint rounded to 5), 'ساعة ونصف' → 90,
// 'ساعتين' / 'ورشة ساعتين' → 120, 'ساعة' → 60, '30 دقيقة' → 30.
export function parseDurationMinutes(value = '') {
  const text = String(value).replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
  if (/سلسلة|multi-part|course|series/i.test(text)) return { series: true, minutes: SERIES_SESSIONS * SESSION_MINUTES };
  if (/ساعتين|ساعتان|2-hour|two hours|2 hours/i.test(text)) return { series: false, minutes: 120 };
  if (/ساعة\s*و\s*نصف|hour and a half|one and a half hours?|1\.5\s*-?\s*hours?/i.test(text)) return { series: false, minutes: 90 };
  const nums = (text.match(/\d+(?:\.\d+)?/g) || []).map(Number);
  if (!nums.length) return { series: false, minutes: /ساعة|hour/i.test(text) ? 60 : 45 };
  const isHours = /ساعة|ساعات|hour/i.test(text) && !/دقيق|min/i.test(text);
  const avg = nums.length > 1 ? (nums[0] + nums[1]) / 2 : nums[0];
  const minutes = isHours ? Math.round(avg * 60) : Math.round(avg / 5) * 5;
  return { series: false, minutes };
}

// How deep a session must go: more axes and a longer explanation per axis as
// the minutes grow. A lecturer speaks ~100 words a minute, but much of an
// axis is discussion and examples, so the written target is far lower.
export function lectureDepth(minutes = 45, series = false) {
  if (series) return { axes: SERIES_SESSIONS, wordsPerAxis: 250 };
  if (minutes <= 30) return { axes: 3, wordsPerAxis: 200 };
  if (minutes <= 60) return { axes: 3, wordsPerAxis: 250 };
  if (minutes <= 90) return { axes: 4, wordsPerAxis: 400 };
  if (minutes <= 120) return { axes: 5, wordsPerAxis: 400 };
  return { axes: 6, wordsPerAxis: 400 };
}

// Arabic counted noun: 3–10 take the plural (5 دقائق), otherwise singular.
export const arMinutes = (n) => `${n} ${n >= 3 && n <= 10 ? 'دقائق' : 'دقيقة'}`;

// Hook, the axes (two thirds of the time, shared equally), practice,
// assessment, wrap-up.
const agendaWeights = (axes) => [8, ...Array(axes).fill(66 / axes), 12, 9, 5];

function singleSessionSections(minutes, axes, t) {
  const m = apportion(minutes, agendaWeights(axes));
  const min = (n) => t(arMinutes(n), `${n} min`);
  const axis = (n) => section(t(`المحور ${n}`, `Axis ${n}`), t('شرح محاضر كامل: تعريف، دليل، مثال، خطأ شائع، انتقال', "A full lecturer's explanation: definition, evidence, example, misconception, transition"), min(m[n]), { minutes: m[n] });
  const tail = (k) => m[axes + k];
  return [
    section(t('التمهيد والخطاف', 'Hook & objectives'), t('سؤال أو موقف يثير الفضول ثم عرض الأهداف', 'A curious question or scenario, then the objectives'), min(m[0]), { minutes: m[0] }),
    ...Array.from({ length: axes }, (_, i) => axis(i + 1)),
    section(t('نشاط تطبيقي', 'Practice activity'), t('تمرين فردي أو جماعي يطبّق المحاور', 'Individual or group task applying the axes'), min(tail(1)), { minutes: tail(1) }),
    section(t('التقويم', 'Assessment'), t('سؤال تقويم لكل هدف', 'One check question per objective'), min(tail(2)), { minutes: tail(2) }),
    section(t('الخلاصة والختام', 'Wrap-up'), t('ثلاث أفكار تبقى + تكليف قصير', 'Three takeaways + a short follow-up task'), min(tail(3)), { minutes: tail(3) })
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
  const depth = lectureDepth(minutes, series);
  const sections = series ? seriesSections(t) : singleSessionSections(minutes, depth.axes, t);
  const principles = [
    t('اكتب الأهداف بأفعال قابلة للقياس (تصنيف بلوم): يحدد، يشرح، يطبّق، يحلّل، يقارن، يقيّم — لا «يفهم» ولا «يعرف».', 'Write objectives with measurable Bloom verbs (identify, explain, apply, analyse, compare, evaluate) — never "understand" or "know".'),
    t(`${depth.axes} محاور على الأقل، وكل محور شرح محاضر كامل بفقرات (لا عناوين نقطية): التعريف، الأدلة والمصادر، مثال تطبيقي مشروح، خطأ شائع وتصحيحه، ثم جملة انتقال — بما لا يقل عن ${depth.wordsPerAxis} كلمة للمحور.`, `At least ${depth.axes} axes, each a full lecturer's explanation in paragraphs (not bullet headlines): definition, evidence and sources, a worked example, a common misconception corrected, then a transition — at least ${depth.wordsPerAxis} words per axis.`),
    t('في الموضوعات الشرعية: الآيات بين ﴿ ﴾ مع [السورة: الآية]، والأحاديث بمصدرها ودرجتها (رواه البخاري / صحيح / حسن…).', 'For Islamic topics: verses in ﴿ ﴾ with [Surah: verse], hadith with source and grading (Bukhari / sahih / hasan…).'),
    t('سؤال تقويم واحد على الأقل مقابل كل هدف (تطابق 1:1).', 'At least one assessment question for every objective (1:1 alignment).'),
    t(`جدول زمني بالدقائق مجموعه ${minutes} دقيقة بالضبط.`, `A timed agenda in minutes that adds up to exactly ${minutes} minutes.`)
  ];
  if (extras === 1 || extras === 3) principles.push(t('النشاط الجماعي بخطوات وزمن ومنتَج متوقع.', 'The group activity has steps, timing and an expected output.'));
  // An unanswered duration is only a suggestion; the review does not grade it.
  const total = answers.duration ? minutes : null;
  return { title: t(`خطة المحاضرة: ${idea || 'الموضوع'}`, `Lecture plan: ${idea || 'the topic'}`), total, series, depth, sections, principles };
}

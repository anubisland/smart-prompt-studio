// Research / book plan: the reading order an expert reviewer expects — the
// central claim first, how it is argued, the body, then what to do with it and
// where it stops being true. Word budgets follow the requested depth.
import { apportion, optionIndex, section, tr } from '../answers';

const DEPTH_WORDS = [3000, 1500, 700, 2500];
const WEIGHTS = [8, 8, 40, 12, 12, 12, 8];

export function buildResearchPlan({ idea, answers = {}, sourceAnalysis, lang }) {
  const t = tr(lang);
  const type = optionIndex('research', 'researchType', answers.researchType);
  const depth = optionIndex('research', 'depth', answers.depth);
  const words = DEPTH_WORDS[depth] || 1500;
  const w = apportion(words, WEIGHTS);
  const chapters = sourceAnalysis?.headings?.length || 0;
  const isBook = type <= 0;
  const body = isBook
    ? t(`الفصول فصلاً فصلاً${chapters ? ` (${chapters} عنواناً في المصدر)` : ''}`, `Chapter by chapter${chapters ? ` (${chapters} headings in the source)` : ''}`)
    : t('المحاور / النتائج', 'Sections / findings');
  const words$ = (n) => t(`≈ ${n} كلمة`, `≈ ${n} words`);
  const sections = [
    section(t('الأطروحة / الفكرة المحورية', 'Thesis / central idea'), t('جملة أو جملتان تلخّصان الحجة الأساسية', 'One or two sentences stating the core argument'), words$(w[0])),
    section(t('المنهج', 'Method'), t('كيف يبني المؤلف أو البحث حجته ومصادره', 'How the author or study builds the argument and evidence'), words$(w[1])),
    section(body, t('لكل جزء: الفكرة، الدليل، مثال', 'For each part: idea, evidence, example'), words$(w[2])),
    section(t('جدول مقارنة', 'Comparison table'), t('مقارنة بين المفاهيم أو المدارس أو البدائل', 'Concepts, schools or alternatives side by side'), words$(w[3])),
    section(t('أهم الدروس والخلاصات', 'Key takeaways'), t('5–7 دروس قابلة للتذكّر', '5–7 memorable lessons'), words$(w[4])),
    section(t('التطبيق العملي', 'Application'), t('خطوات يطبّقها القارئ هذا الأسبوع', 'Steps the reader can apply this week'), words$(w[5])),
    section(t('الحدود والنقد', 'Limits & critique'), t('أين تضعف الحجة أو لا تنطبق', 'Where the argument is weak or does not apply'), words$(w[6]))
  ];
  return {
    title: t(`خطة العمل المعرفي: ${idea || 'الموضوع'}`, `Knowledge plan: ${idea || 'the topic'}`),
    sections,
    principles: [
      t('ميّز بين ما يقوله المصدر وبين تحليلك أنت.', 'Separate what the source says from your own analysis.'),
      t('لا تختلق اقتباسات أو أرقام صفحات أو مراجع؛ اذكر «بحاجة إلى توثيق» عند الشك.', 'Never invent quotes, page numbers or references; say "needs citation" when unsure.'),
      t('كل درس يتبعه مثال أو تطبيق.', 'Every lesson is followed by an example or application.'),
      t('الآيات بين ﴿ ﴾ بالرسم المضبوط مع [السورة: الآية].', 'Verses in ﴿ ﴾ with full diacritics and [Surah: verse].')
    ]
  };
}

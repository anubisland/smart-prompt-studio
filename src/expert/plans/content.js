// Content plan: how a content strategist packages one idea — test three hooks,
// script it to the second for video, ship a ready post, one CTA, focused
// hashtags and a five-day schedule.
import { optionIndex, section, tr } from '../answers';

export function buildContentPlan({ idea, answers = {}, lang }) {
  const t = tr(lang);
  const platform = optionIndex('content', 'platform', answers.platform);
  const isVideo = platform === 1 || platform === 3;
  const s = (ar, en, par, pen, bar = '', ben = '') => section(t(ar, en), t(par, pen), t(bar, ben));
  const sections = [
    s('ثلاثة خطافات', 'Three hooks', 'ثلاث جمل افتتاحية مختلفة الزاوية: رقم، سؤال، مفارقة', 'Three openers from different angles: number, question, paradox', 'سطر لكل خطاف', 'one line each'),
    ...(isVideo ? [s('سكربت الفيديو بالثواني', 'Timed video script', '0–3ث خطاف، 3–20ث المشكلة، 20–45ث الحل، 45–60ث الدعوة', '0–3s hook, 3–20s problem, 20–45s solution, 45–60s CTA', '≤ 60 ثانية', '≤ 60 s')] : []),
    s('المنشور الجاهز', 'Ready-to-post copy', 'نص كامل للنسخ مباشرة', 'Full copy ready to paste', platform === 2 ? '5–7 تغريدات' : '120–220 كلمة', platform === 2 ? '5–7 posts' : '120–220 words'),
    s('الدعوة لاتخاذ إجراء', 'Call to action', 'إجراء واحد واضح في آخر سطر', 'One clear action in the last line'),
    s('الوسوم', 'Hashtags', '5–8 وسوم: عامة + متخصصة', '5–8 hashtags: broad + niche'),
    s('جدول النشر 5 أيام', '5-day schedule', 'يوم، منصة، صيغة، فكرة', 'Day, platform, format, idea')
  ];
  return {
    title: t(`حزمة المحتوى: ${idea || 'الفكرة'}`, `Content pack: ${idea || 'the idea'}`),
    sections,
    principles: [
      t('أول سطر يقرر كل شيء: لا تبدأ بالتعريف بنفسك.', 'The first line decides everything: never open by introducing yourself.'),
      t('فكرة واحدة لكل منشور، ودعوة واحدة.', 'One idea per post, one call to action.'),
      t('الوسوم بلا مسافات وتبدأ بـ #.', 'Hashtags start with # and contain no spaces.')
    ]
  };
}

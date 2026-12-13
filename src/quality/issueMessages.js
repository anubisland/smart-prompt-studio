// Human wording for validator issues and normalizer fixes, in both UI
// languages. `user` is shown in the studio; `model` goes into the repair
// prompt and is phrased as an instruction to the AI.

const ISSUES = {
  missingTitle: {
    ar: { user: 'لا يوجد عنوان رئيسي (#).', model: 'ابدأ المخرج بعنوان رئيسي واحد بصيغة (# العنوان).' },
    en: { user: 'No main title (#).', model: 'Start the output with a single main title (# Title).' }
  },
  placeholderTitle: {
    ar: { user: 'عنوان قالب منسوخ حرفياً: «{title}». اكتب عنواناً حقيقياً من محرر الشريحة، أو اطلب الإصلاح من النموذج.', model: 'العنوان «{title}» نصّ قالب نُسخ حرفياً؛ استبدله بعنوان حقيقي يلخّص محتوى هذا القسم أو الشريحة.' },
    en: { user: 'A template title was copied verbatim: "{title}". Write a real title in the slide editor, or ask the AI to fix it.', model: 'The heading "{title}" is template text copied verbatim; replace it with a real title that sums up that section or slide.' }
  },
  tooShort: {
    ar: { user: 'الرد قصير جداً.', model: 'المخرج مختصر أكثر من اللازم؛ أكمل كل الأقسام المطلوبة بمحتوى كامل.' },
    en: { user: 'The response is very short.', model: 'The output is far too short; complete every required section in full.' }
  },
  truncated: {
    ar: { user: 'يبدو أن الرد انقطع قبل نهايته.', model: 'انقطع ردك قبل اكتماله. أكمل من حيث توقفت تماماً دون تكرار ما سبق.' },
    en: { user: 'The response looks cut off.', model: 'Your reply was cut off. Continue exactly where you stopped without repeating earlier content.' }
  },
  fewSlides: {
    ar: { user: 'عدد الشرائح قليل ({count}).', model: 'العرض يحتوي {count} شرائح فقط؛ أخرج العرض كاملاً بعدد الشرائح المطلوب.' },
    en: { user: 'Only {count} slides.', model: 'The deck has only {count} slides; output the full deck at the requested length.' }
  },
  missingLayoutTags: {
    ar: { user: 'شرائح بلا وسم تخطيط: {count}.', model: 'كل شريحة يجب أن تبدأ بوسم تخطيط مثل [LAYOUT: BULLETS]؛ {count} شرائح بدونه.' },
    en: { user: '{count} slides have no layout tag.', model: 'Every slide must start with a layout tag such as [LAYOUT: BULLETS]; {count} slides lack one.' }
  },
  unknownLayout: {
    ar: { user: 'وسم تخطيط غير معروف: {layout}.', model: 'استبدل الوسم [LAYOUT: {layout}] بأحد الوسوم المعتمدة فقط.' },
    en: { user: 'Unknown layout tag: {layout}.', model: 'Replace [LAYOUT: {layout}] with one of the allowed layout tags only.' }
  },
  longBullet: {
    ar: { user: 'الشريحة {slide}: نقطة طويلة جداً.', model: 'الشريحة {slide}: اختصر كل نقطة إلى 15 كلمة كحد أقصى وانقل التفاصيل إلى ملاحظات المتحدث.' },
    en: { user: 'Slide {slide}: a bullet is too long.', model: 'Slide {slide}: cut every bullet to at most 15 words and move detail into the Speaker Notes.' }
  },
  denseSlide: {
    ar: { user: 'الشريحة {slide}: مزدحمة بالنص.', model: 'الشريحة {slide}: مزدحمة؛ قلّل النص الظاهر إلى 3–5 نقاط قصيرة.' },
    en: { user: 'Slide {slide}: too much text.', model: 'Slide {slide}: too dense; reduce visible text to 3–5 short bullets.' }
  },
  weakKpi: {
    ar: { user: 'الشريحة {slide}: أرقام KPI أقل من 3.', model: 'الشريحة {slide}: شريحة KPI تحتاج 3 أسطر بصيغة (- الرقم | الوصف).' },
    en: { user: 'Slide {slide}: fewer than 3 KPIs.', model: 'Slide {slide}: a KPI slide needs exactly 3 lines formatted as (- NUMBER | label).' }
  },
  missingNotes: {
    ar: { user: 'الشريحة {slide}: بلا ملاحظات متحدث.', model: 'الشريحة {slide}: أضف في نهايتها (> ملاحظات المتحدث: ...).' },
    en: { user: 'Slide {slide}: no speaker notes.', model: 'Slide {slide}: add (> Speaker Notes: ...) at its end.' }
  },
  noClosing: {
    ar: { user: 'لا توجد شريحة ختامية.', model: 'اجعل الشريحة الأخيرة [LAYOUT: CLOSING] بخطوات عملية واضحة.' },
    en: { user: 'No closing slide.', model: 'Make the last slide [LAYOUT: CLOSING] with concrete next steps.' }
  },
  fewSections: {
    ar: { user: 'أقسام قليلة ({count}).', model: 'المخرج يحتوي {count} أقسام (##) فقط؛ التزم بكل الأقسام المطلوبة في التنسيق.' },
    en: { user: 'Few sections ({count}).', model: 'The output has only {count} (##) sections; include every section the format requires.' }
  },
  missingTable: {
    ar: { user: 'لا يوجد جدول.', model: 'أضف الجدول المطلوب بصيغة Markdown نظيفة.' },
    en: { user: 'No table.', model: 'Add the required table in clean Markdown table syntax.' }
  },
  fewColors: {
    ar: { user: 'ألوان Hex قليلة ({count}).', model: 'قدّم 4–5 ألوان مع كود Hex صريح لكل لون (مثل #0B1B3B).' },
    en: { user: 'Few Hex colors ({count}).', model: 'Provide 4–5 colors, each with an explicit Hex code (e.g. #0B1B3B).' }
  },
  missingImagePrompts: {
    ar: { user: 'لا توجد برومبتات صور داخل كتل كود.', model: 'ضع برومبتات توليد الصور بالإنجليزية داخل كتل كود (```prompt ... ```).' },
    en: { user: 'No image prompts in code blocks.', model: 'Put the image-generation prompts inside fenced code blocks (```prompt ... ```).' }
  }
};

const FIXES = {
  normalizedQuranQuotes: { ar: 'كتابة الآيات بين القوسين القرآنيين ﴿ ﴾ مع التوثيق', en: 'Wrote verses in Quranic brackets ﴿ ﴾ with references' },
  unwrappedFence: { ar: 'إزالة إطار الكود المحيط بالرد', en: 'Removed the code fence around the reply' },
  droppedPreamble: { ar: 'حذف المقدمة الحوارية', en: 'Removed the chatty preamble' },
  droppedClosingChatter: { ar: 'حذف الخاتمة الحوارية', en: 'Removed the chatty sign-off' },
  normalizedSeparators: { ar: 'توحيد فواصل الشرائح', en: 'Normalized slide separators' },
  normalizedLayoutTags: { ar: 'تصحيح وسوم التخطيط', en: 'Fixed layout tags' },
  droppedReasoning: { ar: 'حذف خطوات تفكير النموذج', en: "Removed the model's reasoning block" },
  normalizedSlideHeadings: { ar: 'تحويل عناوين «الشريحة 1:» إلى عناوين شرائح', en: 'Turned "Slide 1:" lines into slide headings' },
  normalizedSpeakerNotes: { ar: 'تنسيق ملاحظات المتحدث', en: 'Formatted the speaker notes' }
};

const fill = (tpl, vars) => tpl.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? `{${k}}`));

export function describeIssue(issue, lang, audience = 'user') {
  const entry = ISSUES[issue.code]?.[lang === 'ar' ? 'ar' : 'en'];
  return entry ? fill(entry[audience], issue) : issue.code;
}

export function describeFix(code, lang) {
  return FIXES[code]?.[lang === 'ar' ? 'ar' : 'en'] || code;
}

export const ISSUE_CODES = Object.keys(ISSUES);

import { buildSmartPrompt as buildLegacyPrompt } from '../utils/promptEngine';
import { analyzeSourceContent } from './contentAnalyzer';

export const HANDOFF_TARGETS = {
  lectures: [
    {
      targetId: 'presentations',
      label: { ar: 'حوّل هذه المحاضرة إلى عرض تقديمي (PowerPoint)', en: 'Turn this Lecture into a PowerPoint Deck' }
    },
    {
      targetId: 'content',
      label: { ar: 'استخرج منها منشورات سوشيال ميديا', en: 'Repurpose into Social Content' }
    }
  ],
  presentations: [
    {
      targetId: 'lectures',
      label: { ar: 'وسّع هذا العرض إلى محاضرة / مذكرة كاملة', en: 'Expand Deck into a Full Lecture Handout' }
    },
    {
      targetId: 'content',
      label: { ar: 'حوّل الشرائح إلى حملة محتوى', en: 'Convert Slides into Content Pack' }
    }
  ],
  research: [
    {
      targetId: 'presentations',
      label: { ar: 'حوّل هذا البحث إلى عرض تقديمي', en: 'Turn Research into a Presentation' }
    },
    {
      targetId: 'lectures',
      label: { ar: 'حوّل الملخص إلى محاضرة تعليمية', en: 'Convert Summary into a Lecture' }
    }
  ],
  business: [
    {
      targetId: 'presentations',
      label: { ar: 'حوّل الدراسة إلى عرض مستثمرين (Pitch Deck)', en: 'Turn Plan into Investor Pitch Deck' }
    },
    {
      targetId: 'documents',
      label: { ar: 'صُغ خطاب شراكة رسمي من هذه الخطة', en: 'Draft Formal Partnership Letter' }
    }
  ],
  apps: [
    {
      targetId: 'presentations',
      label: { ar: 'حوّل المخطط إلى عرض تقديمي للمشروع', en: 'Turn Blueprint into Product Pitch Deck' }
    },
    {
      targetId: 'design',
      label: { ar: 'صمّم الهوية والأيقونات 3D لهذا التطبيق', en: 'Design 3D Icons & Brand Identity' }
    }
  ],
  documents: [
    {
      targetId: 'presentations',
      label: { ar: 'حوّل التقرير إلى عرض تنفيذي', en: 'Convert Report into Executive Deck' }
    }
  ],
  content: [
    {
      targetId: 'presentations',
      label: { ar: 'حوّل الحملة إلى عرض استراتيجي', en: 'Turn Campaign into Strategy Deck' }
    }
  ],
  design: [
    {
      targetId: 'presentations',
      label: { ar: 'اعرض الهوية البصرية في ملف عرض تقديمي', en: 'Present Brand Direction as a Deck' }
    }
  ]
};

export const SKILL_EXTRA_FIELDS = {
  presentations: [
    {
      id: 'keyMetrics',
      label: {
        ar: 'أرقام أو إحصائيات أو حقائق تريد إبرازها (اختياري)',
        en: 'Key metrics, numbers, or facts to highlight (optional)'
      },
      placeholder: {
        ar: 'مثال: نمو 45%، توفير 1200 ساعة شهرياً، إطلاق خلال 3 مراحل...',
        en: 'e.g. 45% growth, 1,200 hours saved/month, 3-phase rollout...'
      }
    },
    {
      id: 'mustInclude',
      label: {
        ar: 'محاور إلزامية أو رسالة ختامية تريد التأكيد عليها (اختياري)',
        en: 'Must-include sections or closing call-to-action (optional)'
      },
      placeholder: {
        ar: 'مثال: مقارنة مع الوضع الحالي + جدول الميزانية + طلب اعتماد المرحلة الأولى...',
        en: 'e.g. Current vs. Future comparison + budget table + Phase 1 approval CTA...'
      }
    }
  ],
  lectures: [
    {
      id: 'coreTopics',
      label: {
        ar: 'العناصر والمحاور الأساسية التي تريد تغطيتها (اختياري)',
        en: 'Core outline or topics to cover (optional)'
      },
      placeholder: {
        ar: 'مثال: 1- المفهوم والأهمية، 2- الأخطاء الشائعة، 3- تطبيق عملي، 4- دراسة حالة...',
        en: 'e.g. 1- Core concept, 2- Common mistakes, 3- Case study, 4- Lab exercise...'
      }
    },
    {
      id: 'references',
      label: {
        ar: 'المصادر أو المراجع أو الكتب المعتمدة (اختياري)',
        en: 'Preferred sources, textbooks, or references (optional)'
      },
      placeholder: {
        ar: 'مثال: كتاب العادات الذرية، دليل PMI، أوراق أكاديمية حديثة...',
        en: 'e.g. Atomic Habits, PMI Guide, recent peer-reviewed papers...'
      }
    }
  ],
  research: [
    {
      id: 'bookMeta',
      label: {
        ar: 'اسم الكتاب / البحث والمؤلف أو نطاق الأبواب (اختياري)',
        en: 'Book / Paper title, author, or chapter range (optional)'
      },
      placeholder: {
        ar: 'مثال: البرهان في توجيه متشابه القرآن — الكرماني (تلخيص شامل لكل الأقسام)',
        en: 'e.g. Full book chapters 1–10 with author methodology...'
      }
    },
    {
      id: 'focusLens',
      label: {
        ar: 'ما الذي تريد التركيز عليه وإبرازه في التلخيص؟ (اختياري)',
        en: 'What should the summary emphasize most? (optional)'
      },
      placeholder: {
        ar: 'مثال: استخراج القواعد الكلية، الأمثلة والشواهد، الجداول المقارنة، الفوائد العملية...',
        en: 'e.g. Core principles, key examples, comparison tables, practical applications...'
      }
    }
  ]
};

function getModelTuningNote(modelId, isAr) {
  if (modelId === 'gemini') {
    return isAr
      ? `توجيه مهم للدقة (لضمان أعلى جودة): التزم التزاماً حرفياً بوسوم التخطيط [...] وبحدود الكلمات في كل شريحة/قسم، ولا تختصر التفاصيل القيمة أو تستبدل الأرقام بعبارات عامة.`
      : `Precision Note: Follow every [LAYOUT] tag and word-count ceiling strictly. Do not replace concrete examples or metrics with vague generalizations.`;
  }
  if (modelId === 'deepseek') {
    return isAr
      ? `توجيه إخراج: أخرج النتيجة النهائية مباشرة بصيغة Markdown المطلوبة دون عرض خطوات التفكير الداخلي.`
      : `Output Rule: Output only the final structured Markdown deliverable directly without meta-commentary.`;
  }
  return '';
}

function compilePresentationsPrompt({
  workflow,
  idea,
  sourceContent,
  answers,
  extraValues,
  theme,
  outputLang,
  uiLang,
  modelId
}) {
  const isAr = outputLang === 'ar' || (outputLang === 'both' && uiLang === 'ar');
  const analysis = sourceContent ? analyzeSourceContent(sourceContent) : null;
  const themeName = theme ? theme.name[isAr ? 'ar' : 'en'] : '';
  const tuning = getModelTuningNote(modelId, isAr);

  const answersSummary = workflow.questions
    .map((q) => (answers[q.id] ? `- ${isAr ? q.label.ar : q.label.en}: ${answers[q.id]}` : null))
    .filter(Boolean)
    .join('\n');

  const trimmedSource = sourceContent ? sourceContent.trim() : '';

  if (isAr) {
    const langLabel =
      outputLang === 'ar'
        ? 'العربية الفصحى السلسة والاحترافية'
        : outputLang === 'en'
          ? 'الإنجليزية التنفيذية الاحترافية (Executive English)'
          : 'ثنائي اللغة (العربية الفصحى + الإنجليزية)';

    const sourceBlock = trimmedSource
      ? `\nالمادة المصدرية / المحاضرة الجاهزة المطلوب تحويلها إلى عرض تقديمي:
<<<SOURCE_CONTENT
${trimmedSource}
SOURCE_CONTENT>>>
(تحليل تلقائي للمصدر: ${analysis?.words || 0} كلمة${analysis?.headings?.length ? `، المحاور المكتشفة: ${analysis.headings.slice(0, 6).join(' • ')}` : ''}. استخلص جوهر هذه المادة بأمانة، واختصر النص الظاهر على الشرائح مع وضع الشرح والتفاصيل داخل «ملاحظات المتحدث».)\n`
      : '';

    return `أنت مستشار تصميم عروض تقديمية تنفيذي (Senior Presentation Architect & Storyteller) بمستوى مكاتب الاستشارات العالمية (McKinsey / TED-level).

الموضوع / الهدف الرئيسي للعرض:
${idea.trim() || analysis?.firstTitle || 'تحويل المحتوى المرفق إلى عرض تقديمي احترافي'}
${sourceBlock}
تفضيلات العرض والتصميم:
${answersSummary}
- القالب البصري المختار: ${themeName}
- لغة المخرج: ${langLabel}
${extraValues?.keyMetrics ? `- أرقام وبيانات يجب إبرازها: ${extraValues.keyMetrics}` : ''}
${extraValues?.mustInclude ? `- محاور/رسالة إلزامية: ${extraValues.mustInclude}` : ''}

قواعد الجودة والمراعاة الدقيقة للمساحة البصرية (Spatial Budget — ما يجب فعله وما يُمنع):
1. كل شريحة تحمل فكرة واحدة مركّزة بعنوان قوي قصير (4–7 كلمات فقط — ممنوع العناوين الطويلة التي تزاحم الإطار، وممنوع العناوين العامة مثل «المقدمة» أو «الخاتمة»).
2. **ميزانية المساحة لكل تخطيط (التزم بها حرفياً لتظهر الشريحة متوازنة داخل الإطار):**
   - \`[LAYOUT: TIMELINE]\`: 3 أو 4 مراحل فقط، كل مرحلة 10–14 كلمة كحد أقصى (عنوان قصير من كلمتين + سطر واحد واضح).
   - \`[LAYOUT: TWO_COL]\`: عمودان متساويان في الطول، في كل عمود 3 نقاط فقط (8–12 كلمة للنقطة).
   - \`[LAYOUT: KPI]\`: 3 أرقام فقط، كل رقم مختصر جداً (\`38%\` أو \`14 باباً\`) ووصفه 6–9 كلمات.
   - \`[LAYOUT: BULLETS]\`: 3 إلى 5 نقاط متقاربة الطول (10–15 كلمة للنقطة) — ممنوع الفقرات الطويلة داخل الشريحة.
   - \`[LAYOUT: QUOTE]\`: جملة واحدة بليغة ومؤثرة (12–22 كلمة).
3. نوّع بين تخطيطات الشرائح بذكاء ولا تكرر نفس التخطيط أكثر من مرتين متتاليتين.
4. ضع كل الشرح التفصيلي والأمثلة المطوّلة في «ملاحظات المتحدث» (2–4 جمل إلقاء طبيعية لكل شريحة).
5. **الأمانة النصية للآيات القرآنية والأحاديث النبوية:** إذا تضمّن الموضوع أو المحاضرة المرفقة آيات قرآنية كريمة أو أحاديث نبوية، **احرص على ذكرها وإبرازها بنصّها الصحيح الدقيق مع اسم السورة ورقم الآية** (لا تحذفها ولا تعِد صياغتها بالمعنى أبداً)، ويمكنك إفراد شرائح \`[LAYOUT: QUOTE]\` للآيات المحورية.

عقد التنسيق الصارم (التزم به حرفياً ليحوّله الاستوديو فوراً إلى شرائح PowerPoint متنوعة):
- افصل بين كل شريحة وأخرى بسطر يحتوي على (---) فقط.
- ابدأ كل شريحة بسطر يحدد التخطيط بهذا الشكل الدقيق:
  * الشريحة الأولى: \`[LAYOUT: COVER]\` ثم \`# عنوان العرض القوي\` ثم سطر فرعي قصير.
  * شريحة أرقام ومؤشرات: \`[LAYOUT: KPI]\` ثم \`## عنوان الشريحة\` ثم 3 سطور بصيغة: \`- الرقم البارز | الوصف المختصر\` (مثال: \`- 45% | ارتفاع رضا العملاء خلال 6 أشهر\`).
  * شريحة مقارنة عمودين: \`[LAYOUT: TWO_COL]\` ثم \`## عنوان الشريحة\` ثم عمودين باستخدام \`### عنوان العمود الأول\` ونقاطه، ثم \`### عنوان العمود الثاني\` ونقاطه.
  * شريحة مراحل زمنية: \`[LAYOUT: TIMELINE]\` ثم \`## عنوان الشريحة\` ثم 3 إلى 4 مراحل مرقّمة (\`1. **المرحلة**: الوصف المختصر\`).
  * شريحة جدول مقارن: \`[LAYOUT: TABLE]\` ثم \`## عنوان الشريحة\` ثم جدول Markdown نظيف (3 أعمدة × 3–4 صفوف).
  * شريحة اقتباس أو قاعدة ذهبية: \`[LAYOUT: QUOTE]\` ثم \`## عنوان قصير\` ثم جملة قوية مؤثرة.
  * شريحة نقاط مركّزة: \`[LAYOUT: BULLETS]\` ثم \`## عنوان الشريحة\` ثم 3–5 نقاط قصيرة (\`- **عنوان قصير**: شرح موجز\`).
  * الشريحة الأخيرة: \`[LAYOUT: CLOSING]\` ثم \`## الخلاصة والخطوة التالية\` ثم 2–3 خطوات عملية واضحة.
- في نهاية كل شريحة أضف: \`> ملاحظات المتحدث: ...\`

مثال مصغّر لشريحة أرقام صحيحة:
\`\`\`
[LAYOUT: KPI]
## أثر التحول خلال السنة الأولى
- 38% | تقليص الوقت المهدر في الإجراءات اليدوية
- 4 ساعات | متوسط إنجاز الطلب بدلاً من 4 أيام
- 1,200+ | ساعة عمل موفّرة شهرياً للفرق
> ملاحظات المتحدث: هذه الأرقام الثلاثة تلخص العائد المباشر الذي سيلمسه الفريق منذ الربع الأول.
\`\`\`

${tuning}
ابدأ مباشرة بـ \`[LAYOUT: COVER]\` بدون أي مقدمات أو تحيات.`.trim();
  }

  const langLabelEn =
    outputLang === 'ar'
      ? 'Modern Standard Arabic'
      : outputLang === 'en'
        ? 'Crisp Executive English'
        : 'Bilingual (English + Arabic)';

  const sourceBlockEn = trimmedSource
    ? `\nSOURCE MATERIAL / EXISTING LECTURE TO TRANSFORM INTO SLIDES:
<<<SOURCE_CONTENT
${trimmedSource}
SOURCE_CONTENT>>>
(Auto-analysis: ${analysis?.words || 0} words${analysis?.headings?.length ? `, detected sections: ${analysis.headings.slice(0, 6).join(' • ')}` : ''}. Distill this source faithfully: keep slides ultra-visual and concise, and place detailed explanations in Speaker Notes.)\n`
    : '';

  return `You are an elite Executive Presentation Architect & Storyteller (McKinsey / TED standard).

Core Topic / Goal:
${idea.trim() || analysis?.firstTitle || 'Transform the provided source material into a high-impact presentation'}
${sourceBlockEn}
Presentation Specifications:
${answersSummary}
- Selected Visual Theme: ${themeName}
- Output Language: ${langLabelEn}
${extraValues?.keyMetrics ? `- Metrics / Facts to Highlight: ${extraValues.keyMetrics}` : ''}
${extraValues?.mustInclude ? `- Must-Include Sections / CTA: ${extraValues.mustInclude}` : ''}

Strict Quality Guardrails (Do's & Don'ts):
1. Every slide must have an insight-driven action title (NEVER generic titles like "Introduction" or "Conclusion").
2. Keep bullets crisp (max 12–15 words each); NEVER place dense paragraphs on slides.
3. Vary slide layouts purposefully across the deck using the exact layout tags below.
4. Write natural, practical Speaker Notes (2–3 sentences per slide) for smooth live delivery.

Strict Output Schema (follow verbatim for automatic multi-layout PowerPoint generation):
- Separate EVERY slide with a standalone \`---\` line.
- Start EVERY slide with one of these exact layout tags:
  * \`[LAYOUT: COVER]\` -> \`# Main Title\` + concise subtitle line.
  * \`[LAYOUT: KPI]\` -> \`## Slide Title\` + exactly 3 metric bullets formatted as \`- BIG_NUMBER | Concise label\`.
  * \`[LAYOUT: TWO_COL]\` -> \`## Slide Title\` + two \`### Column Heading\` sections with 3 bullets each.
  * \`[LAYOUT: TIMELINE]\` -> \`## Slide Title\` + 3–4 numbered milestones (\`1. **Phase**: concise outcome\`).
  * \`[LAYOUT: TABLE]\` -> \`## Slide Title\` + compact Markdown table (3 columns × 3–4 rows).
  * \`[LAYOUT: QUOTE]\` -> \`## Slide Title\` + one memorable executive takeaway sentence.
  * \`[LAYOUT: BULLETS]\` -> \`## Slide Title\` + 3–5 crisp bullets (\`- **Key Point**: concise detail\`).
  * \`[LAYOUT: CLOSING]\` -> \`## Next Steps & Call to Action\` + 2–3 concrete actions.
- End every slide with: \`> Speaker Notes: ...\`

Mini Few-Shot Example:
\`\`\`
[LAYOUT: KPI]
## Measurable Year-1 Impact
- 38% | Reduction in manual workflow overhead
- <4 hrs | Average turnaround down from 4 days
- 1,200+ | Team hours reclaimed every month
> Speaker Notes: Highlight these three numbers as the core ROI anchors leadership will track quarterly.
\`\`\`

${tuning}
Start directly with \`[LAYOUT: COVER]\` with zero conversational filler.`.trim();
}

function compileLecturesPrompt({
  workflow,
  idea,
  sourceContent,
  lectureMode,
  answers,
  extraValues,
  theme,
  outputLang,
  uiLang,
  modelId
}) {
  const isAr = outputLang === 'ar' || (outputLang === 'both' && uiLang === 'ar');
  const analysis = sourceContent ? analyzeSourceContent(sourceContent) : null;
  const themeName = theme ? theme.name[isAr ? 'ar' : 'en'] : '';
  const tuning = getModelTuningNote(modelId, isAr);

  const answersSummary = workflow.questions
    .map((q) => (answers[q.id] ? `- ${isAr ? q.label.ar : q.label.en}: ${answers[q.id]}` : null))
    .filter(Boolean)
    .join('\n');

  const trimmedSource = sourceContent ? sourceContent.trim() : '';

  if (isAr) {
    const langLabel =
      outputLang === 'ar'
        ? 'العربية الفصحى الأكاديمية السلسة'
        : outputLang === 'en'
          ? 'الإنجليزية الأكاديمية الواضحة'
          : 'ثنائي اللغة (العربية + الإنجليزية)';

    const modeInstruction =
      lectureMode === 'upgrade'
        ? 'وضع العمل: **تحديث وتطوير محاضرة قديمة** — حافظ على روح المحاضرة المرفقة ومحاورها الجوهرية، وحدّث معلوماتها، وأثرِها بأمثلة معاصرة وأنشطة تفاعلية وأسئلة تقويم، وعالج أي فجوات أو تكرار.'
        : lectureMode === 'books'
          ? 'وضع العمل: **بناء محاضرة من مصادر وكتب محددة** — ابنِ المحاضرة استناداً مباشراً إلى المصادر/الملخصات المرفقة والمراجع المذكورة، مع العزو والتوثيق الواضح للأفكار والنقول.'
          : 'وضع العمل: **إعداد محاضرة جديدة من الصفر** بمنهجية أكاديمية وتدريبية متكاملة.';

    const sourceBlock = trimmedSource
      ? `\nالمادة المرفقة (${lectureMode === 'upgrade' ? 'المحاضرة القديمة المطلوب تطويرها' : 'المصادر / ملخصات الكتب المعتمدة'}):
<<<SOURCE_CONTENT
${trimmedSource}
SOURCE_CONTENT>>>\n`
      : '';

    return `أنت خبير تصميم تعليمي ومحاضر أكاديمي محترف (Senior Instructional Designer).

${modeInstruction}

موضوع المحاضرة أو الدرس:
${idea.trim() || analysis?.firstTitle || 'إعداد محاضرة متكاملة من المادة المرفقة'}
${sourceBlock}
المواصفات المطلوبة:
${answersSummary}
- قالب التصدير البصري: ${themeName}
- لغة المخرج: ${langLabel}
${extraValues?.coreTopics ? `- المحاور الأساسية المطلوب تغطيتها: ${extraValues.coreTopics}` : ''}
${extraValues?.references ? `- المصادر والمراجع المعتمدة: ${extraValues.references}` : ''}

قواعد الجودة التربوية (ما يجب تضمينه وما يُمنع):
1. صُغ أهدافاً تعليمية سلوكية قابلة للقياس (تبدأ بأفعال مثل: يميّز، يطبّق، يحلّل، يصمّم).
2. اربط كل محور نظري بمثال واقعي ملموس أو حالة تطبيقية قصيرة (ممنوع السرد النظري الجاف الطويل).
3. وزّع الزمن المقترح بدقة على المحاور والأنشطة داخل جدول بطاقة المحاضرة.
4. أضف أسئلة تقويم متنوعة (اختيار من متعدد + سؤال تطبيقي) متبوعة بنموذج إجابة مختصر في النهاية.
5. **الأمانة النصية للآيات القرآنية والأحاديث:** حافظ بدقة على جميع الآيات القرآنية الكريمة والأحاديث النبوية الواردة في المادة أو المتعلقة بموضوع المحاضرة **بنصّها الصحيح المضبوط مع ذكر اسم السورة ورقم الآية**، ولا تحذفها أو تكتفِ بالإشارة إليها بالمعنى.

الهيكل المطلوب بدقة (Markdown نظيف جاهز للتصدير الفوري كـ Word وPDF والتحويل إلى PowerPoint):
- \`# عنوان المحاضرة الجذاب\` + سطر تعريفي مختصر.
- \`## بطاقة المحاضرة والتوزيع الزمني\` (جدول Markdown يوضح الفئة، المدة، الأسلوب، وتوزيع الدقائق).
- \`## الأهداف التعليمية القابلة للقياس\` (3–5 نقاط محددة).
- \`## التمهيد والربط (Hook — 5 دقائق)\` (سؤال افتتاحي أو موقف واقعي يجذب الانتباه).
- 3 إلى 4 محاور منظمة (\`## المحور الأول: ...\`) يتضمن كل محور: شرحاً مركزاً، مثالاً عملياً، واقتباساً بارزاً (\`> قاعدة ذهبية: ...\`).
- \`## النشاط التفاعلي التطبيقي\` (الهدف، الخطوات، المدة).
- \`## اختبار التقويم السريع\` + \`### نموذج الإجابة المختصر\`.
- \`## خلاصة للمذاكرة ومصادر مقترحة\`.

${tuning}
ابدأ مباشرة بعنوان \`#\` بدون أي مقدمات روتينية.`.trim();
  }

  const langLabelEn =
    outputLang === 'ar'
      ? 'Modern Standard Arabic'
      : outputLang === 'en'
        ? 'Clear Academic English'
        : 'Bilingual (English + Arabic)';

  const sourceBlockEn = trimmedSource
    ? `\nREFERENCE MATERIAL TO BUILD THE LECTURE FROM:
<<<SOURCE_CONTENT
${trimmedSource}
SOURCE_CONTENT>>>\n`
    : '';

  return `You are a Senior Instructional Designer and University Educator.

Lecture / Lesson Topic:
${idea.trim() || analysis?.firstTitle || 'Build a structured lecture from the provided source'}
${sourceBlockEn}
Specifications:
${answersSummary}
- Selected Export Theme: ${themeName}
- Output Language: ${langLabelEn}
${extraValues?.coreTopics ? `- Core Outline / Topics: ${extraValues.coreTopics}` : ''}
${extraValues?.references ? `- References / Sources: ${extraValues.references}` : ''}

Pedagogical Quality Rules:
1. Write measurable Bloom's-taxonomy learning objectives (analyze, apply, evaluate, design).
2. Pair every conceptual section with a concrete real-world example or mini case study—no dry walls of theory.
3. Include clear time pacing in the session overview table.
4. Provide an interactive activity and a quick assessment quiz with a concise answer key.

Required Clean Markdown Structure (ready for Word, PDF & one-click PowerPoint handoff):
- \`# Engaging Lecture Title\` + concise subtitle.
- \`## Session Overview & Time Pacing\` (Markdown table).
- \`## Measurable Learning Objectives\` (3–5 crisp bullets).
- \`## Opening Hook (5 Minutes)\`.
- 3–4 structured modules (\`## Module 1: ...\`) with concise explanations, practical examples, and a callout (\`> Golden Rule: ...\`).
- \`## Interactive Applied Activity\`.
- \`## Quick Assessment Quiz\` + \`### Answer Key\`.
- \`## Key Takeaways & Recommended Resources\`.

${tuning}
Start directly with the \`#\` title with zero conversational filler.`.trim();
}

function compileResearchPrompt({
  workflow,
  idea,
  sourceContent,
  answers,
  extraValues,
  theme,
  outputLang,
  uiLang,
  modelId
}) {
  const isAr = outputLang === 'ar' || (outputLang === 'both' && uiLang === 'ar');
  const analysis = sourceContent ? analyzeSourceContent(sourceContent) : null;
  const themeName = theme ? theme.name[isAr ? 'ar' : 'en'] : '';
  const tuning = getModelTuningNote(modelId, isAr);

  const answersSummary = workflow.questions
    .map((q) => (answers[q.id] ? `- ${isAr ? q.label.ar : q.label.en}: ${answers[q.id]}` : null))
    .filter(Boolean)
    .join('\n');

  const isComprehensive =
    (answers.depth || '').includes('شامل') ||
    (answers.depth || '').includes('عميق') ||
    (answers.depth || '').includes('Comprehensive') ||
    (answers.depth || '').includes('Deep');

  const trimmedSource = sourceContent ? sourceContent.trim() : '';

  if (isAr) {
    const langLabel =
      outputLang === 'ar'
        ? 'العربية الفصحى العلمية الرصينة والدقيقة'
        : outputLang === 'en'
          ? 'الإنجليزية الأكاديمية الدقيقة'
          : 'ثنائي اللغة (العربية الفصحى + الإنجليزية)';

    const sourceBlock = trimmedSource
      ? `\nالنص / الكتاب المرفق المطلوب تحليله وتلخيصه بأمانة كاملة:
<<<SOURCE_CONTENT
${trimmedSource}
SOURCE_CONTENT>>>\n`
      : '';

    const depthRule = isComprehensive
      ? `قواعد العمق والشمول (إلزامي — ممنوع الاختصار المخلّ!):
- هذا كتاب/عمل علمي غني؛ **يُمنع منعاً باتاً اختصاره في صفحة أو صفحتين سطحيتين!**
- قدّم تلخيصاً **وافياً، غزيراً، ومفصّلاً باباً باباً وفصلاً فصلاً** (بحد أدنى 2000 إلى 3500 كلمة في هذا الرد).
- استخرج لكل باب/فصل: **الفكرة الرئيسية + القواعد والضوابط الكلية + الشواهد والأمثلة النصية الدقيقة من الكتاب** (لا تكتفِ بعناوين عامة دون أمثلة!).
- **الأمانة النصية في الشواهد:** حافظ على ذكر **الآيات القرآنية الكريمة** الواردة في الكتاب بنصّها الدقيق مع اسم السورة ورقم الآية وكذلك الأحاديث النبوية، ولا تحذفها أثناء التلخيص.
- أضف جدولين مقارنين أو تلخيصيين على الأقل لترسيخ المفاهيم والفروق الدقيقة.
- إذا كان الكتاب ضخماً ويحتاج أكثر من جزء لتغطيته بالكامل، غطِّ الجزء الأول بأقصى عمق ثم اختم بسطر واضح: **«نهاية الجزء الأول — لمتابعة التلخيص أرسل لي: أكمل الجزء الثاني من عند (اسم الفصل التالي)»** (وسيقوم المستخدم بدمج الأجزاء تلقائياً داخل التطبيق في مستند واحد كامل).`
      : `قواعد العمق: قدّم تلخيصاً مركّزاً وعميق القيمة مع الحفاظ على القواعد والأمثلة والشواهد الأساسية دون حشو.`;

    return `أنت باحث علمي ومحلل كتب أكاديمي متمرّس (Senior Scholarly Researcher & Book Analyst).

موضوع البحث أو الكتاب:
${idea.trim() || analysis?.firstTitle || 'تحليل وتلخيص العمل العلمي المرفق'}
${sourceBlock}
المحددات والتفضيلات:
${answersSummary}
- قالب التصدير البصري: ${themeName}
- لغة المخرج: ${langLabel}
${extraValues?.bookMeta ? `- بيانات الكتاب / نطاق الأبواب: ${extraValues.bookMeta}` : ''}
${extraValues?.focusLens ? `- محاور التركيز المطلوبة: ${extraValues.focusLens}` : ''}

${depthRule}

الهيكل المطلوب بدقة (Markdown نظيف جاهز للتصدير الفوري كـ Word وPDF والتحويل إلى محاضرة أو عرض تقديمي):
- \`# عنوان التلخيص أو البحث\` + سطر تعريفي بالمؤلف والهدف.
- \`## بطاقة الكتاب والمنهجية\` (جدول Markdown يوضح: المؤلف، الفن/المجال، منهج المؤلف، أبرز ميزة في الكتاب).
- \`## الفكرة المحورية والأطروحة المركزية\` + \`> القاعدة الذهبية: ...\`.
- \`## التلخيص التفصيلي للأبواب والفصول\` (قسّمه بعناوين \`###\` لكل باب أو فصل مع شرح وافٍ وأمثلة وشواهد).
- \`## القواعد الكلية والضوابط المستخلصة\` (قائمة منظمة).
- \`## جدول مقارنة أو تلخيص تطبيقي\` (جدول Markdown منظم).
- \`## الفوائد العملية وتوصيات للباحثين والقرّاء\`.

${tuning}
ابدأ مباشرة بعنوان \`#\` دون مقدمات روتينية.`.trim();
  }

  return `You are a Senior Scholarly Researcher & Book Analyst.

Book / Research Topic:
${idea.trim() || analysis?.firstTitle || 'Analyze and summarize the provided scholarly work'}
${trimmedSource ? `\nSOURCE MATERIAL:\n<<<SOURCE_CONTENT\n${trimmedSource}\nSOURCE_CONTENT>>>\n` : ''}
Specifications:
${answersSummary}
- Selected Export Theme: ${themeName}
${extraValues?.bookMeta ? `- Book/Chapter Scope: ${extraValues.bookMeta}` : ''}
${extraValues?.focusLens ? `- Analytical Focus: ${extraValues.focusLens}` : ''}

${
  isComprehensive
    ? `Depth Requirement (STRICT — NO superficial 1-page summaries!):
- Deliver a thorough, chapter-by-chapter structured synthesis (aim for 1,800–3,000 words).
- Extract core principles, concrete examples, scholarly nuances, and at least two structured comparison tables.
- If the book is too large for a single pass, finish with a clear continuation marker so the user can request Part 2 seamlessly.`
    : `Depth Requirement: Deliver a crisp, high-signal synthesis retaining essential principles and concrete examples.`
}

Required Clean Markdown Structure:
- \`# Title\` + concise subtitle.
- \`## Overview & Author Methodology\` (Markdown table).
- \`## Core Thesis\` + \`> Key Insight: ...\`.
- \`## Detailed Chapter-by-Chapter Synthesis\` (using \`###\` subsections with concrete examples).
- \`## Core Principles & Frameworks\`.
- \`## Comparison / Synthesis Table\`.
- \`## Practical Applications & Recommendations\`.

${tuning}
Start directly with \`#\` with zero conversational filler.`.trim();
}

export function compileSkillPrompt(params) {
  const { workflow, sourceContent, idea, outputLang, uiLang } = params;

  if (workflow.id === 'presentations') {
    return compilePresentationsPrompt(params);
  }
  if (workflow.id === 'lectures') {
    return compileLecturesPrompt(params);
  }
  if (workflow.id === 'research') {
    return compileResearchPrompt(params);
  }

  // For other workflows, enrich the existing prompt engine with FULL sourceContent (no truncation)
  const enrichedIdea = sourceContent
    ? `${idea.trim() ? `${idea.trim()}\n\n` : ''}${
        outputLang === 'en' ? 'Reference Source Material:\n' : 'المادة المرجعية المرفقة للتحويل:\n'
      }${sourceContent.trim()}`
    : idea;

  return buildLegacyPrompt({
    workflow,
    idea: enrichedIdea,
    answers: params.answers,
    outputLang,
    uiLang
  });
}

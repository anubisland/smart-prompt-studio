import { analyzeSourceContent } from './contentAnalyzer';
import { buildExpertPlan } from '../expert/expertPlan';
import { buildExpertBlock } from '../expert/expertPrompt';
import { lectureDepth, parseDurationMinutes } from '../expert/plans/lectures';
import { summaryTarget } from './summaryDepth';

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
  ],
  business: [
    {
      id: 'capitalBudget',
      label: {
        ar: 'رأس المال التقديري أو الموارد المتاحة والعملة (اختياري)',
        en: 'Estimated budget, currency & available resources (optional)'
      },
      placeholder: {
        ar: 'مثال: 50,000 دولار أو 150,000 ريال، فريق مؤسس من 3 أشخاص...',
        en: 'e.g. $50,000 seed budget, founding team of 3...'
      }
    },
    {
      id: 'competitiveEdge',
      label: {
        ar: 'المنافسون أو الميزة التنافسية التي تميّز مشروعك (اختياري)',
        en: 'Key competitors or your unique competitive advantage (optional)'
      },
      placeholder: {
        ar: 'مثال: توصيل أسرع، سعر اشتراك مرن، جودة محلية فاخرة...',
        en: 'e.g. Faster turnaround, flexible subscription pricing, localized quality...'
      }
    }
  ],
  documents: [
    {
      id: 'recipientRole',
      label: {
        ar: 'الجهة المرسَل إليها أو المسمى الوظيفي المستهدف (اختياري)',
        en: 'Recipient organization or target job title (optional)'
      },
      placeholder: {
        ar: 'مثال: مدير الشراكات / وظيفة مدير مشاريع تقنية أول...',
        en: 'e.g. Director of Partnerships / Senior Technical Project Manager...'
      }
    },
    {
      id: 'keyAchievements',
      label: {
        ar: 'بيانات رسمية أو إنجازات وأرقام تريد إبرازها (اختياري)',
        en: 'Key facts, achievements, or metrics to include (optional)'
      },
      placeholder: {
        ar: 'مثال: خبرة 7 سنوات، قيادة فريق 12 شخصاً، رفع المبيعات 35%...',
        en: 'e.g. 7 years experience, led team of 12, grew revenue by 35%...'
      }
    }
  ],
  apps: [
    {
      id: 'coreScreens',
      label: {
        ar: 'الميزات أو الشاشات الأساسية التي تتخيلها (اختياري)',
        en: 'Core screens or must-have features you envision (optional)'
      },
      placeholder: {
        ar: 'مثال: لوحة متابعة يومية، نظام تنبيهات، تصدير تقارير PDF...',
        en: 'e.g. Daily dashboard, smart notifications, PDF export...'
      }
    },
    {
      id: 'techConstraints',
      label: {
        ar: 'قيود تقنية أو تفضيلات خاصة (اختياري)',
        en: 'Technical preferences or constraints (optional)'
      },
      placeholder: {
        ar: 'مثال: يعمل بدون إنترنت PWA، مجاني بدون سيرفر، عربي RTL + إنجليزي...',
        en: 'e.g. Offline-first PWA, zero backend cost, bilingual RTL + LTR...'
      }
    }
  ],
  design: [
    {
      id: 'brandPalette',
      label: {
        ar: 'الألوان المفضلة أو الهوية البصرية (اختياري)',
        en: 'Preferred colors or brand palette (optional)'
      },
      placeholder: {
        ar: 'مثال: كحلي ملكي #0B1B3B مع ذهبي مصقول #D4AF37 وخلفية فاتحة...',
        en: 'e.g. Royal navy #0B1B3B, brushed gold #D4AF37, soft pastel backdrop...'
      }
    },
    {
      id: 'designRules',
      label: {
        ar: 'عناصر مطلوبة أو ممنوعة داخل التصميم (اختياري)',
        en: 'Must-include elements or things to avoid (optional)'
      },
      placeholder: {
        ar: 'مثال: بدون أي نصوص داخل الأيقونة، إضاءة استوديو ناعمة، طابع 3D فخم...',
        en: 'e.g. Strictly NO text inside icon, soft studio glow, luxury 3D clay...'
      }
    }
  ],
  content: [
    {
      id: 'targetPain',
      label: {
        ar: 'الجمهور المستهدف وأهم مشكلة يعاني منها (اختياري)',
        en: 'Target audience & their core pain point (optional)'
      },
      placeholder: {
        ar: 'مثال: معلمون ومدربون يضيعون ساعات طويلة في تنسيق العروض...',
        en: 'e.g. Educators spending hours formatting slides manually...'
      }
    },
    {
      id: 'specificOffer',
      label: {
        ar: 'اسم المنتج/الرابط أو الرسالة الختامية المحددة (اختياري)',
        en: 'Specific product, link, or offer to highlight (optional)'
      },
      placeholder: {
        ar: 'مثال: تطبيق جسر البرومبت الذكي المجاني من Anubisland...',
        en: 'e.g. Free Smart Prompt Bridge PWA by Anubisland...'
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
- **تنبيه مهم:** كل ما بين < > أدناه وصفٌ لما تكتبه أنت، وليس نصاً يُنسخ. اكتب مكانه عنواناً حقيقياً من موضوع العرض، ولا تكتب أبداً «عنوان الشريحة» أو «عنوان العمود الأول» ولا الأقواس < > نفسها.
- ابدأ كل شريحة بسطر يحدد التخطيط بهذا الشكل الدقيق:
  * الشريحة الأولى: \`[LAYOUT: COVER]\` ثم \`# <عنوان العرض الحقيقي>\` ثم سطر فرعي قصير.
  * شريحة أرقام ومؤشرات: \`[LAYOUT: KPI]\` ثم \`## <عنوان يلخّص فكرة الشريحة>\` ثم 3 سطور بصيغة: \`- <الرقم> | <وصفه المختصر>\` (مثال: \`- 45% | ارتفاع رضا العملاء خلال 6 أشهر\`).
  * شريحة مقارنة عمودين: \`[LAYOUT: TWO_COL]\` ثم \`## <عنوان المقارنة>\` ثم عمودين: \`### <اسم الطرف الأول>\` ونقاطه، ثم \`### <اسم الطرف الثاني>\` ونقاطه (مثال: \`### قبل التحول\` و\`### بعد التحول\`).
  * شريحة مراحل زمنية: \`[LAYOUT: TIMELINE]\` ثم \`## <عنوان المسار>\` ثم 3 إلى 4 مراحل مرقّمة (\`1. **<اسم المرحلة>**: <وصفها المختصر>\`).
  * شريحة جدول مقارن: \`[LAYOUT: TABLE]\` ثم \`## <عنوان الجدول>\` ثم جدول Markdown نظيف (3 أعمدة × 3–4 صفوف) بعناوين أعمدة حقيقية.
  * شريحة اقتباس أو قاعدة ذهبية: \`[LAYOUT: QUOTE]\` ثم \`## <عنوان قصير>\` ثم جملة قوية مؤثرة.
  * شريحة نقاط مركّزة: \`[LAYOUT: BULLETS]\` ثم \`## <عنوان الفكرة>\` ثم 3–5 نقاط قصيرة (\`- **<الفكرة>**: <شرح موجز>\`).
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
- IMPORTANT: anything inside < > below describes what YOU write; replace it with a real title from the topic. Never output "Slide Title", "Column Heading" or the < > brackets themselves.
- Start EVERY slide with one of these exact layout tags:
  * \`[LAYOUT: COVER]\` -> \`# <the real deck title>\` + concise subtitle line.
  * \`[LAYOUT: KPI]\` -> \`## <title stating the slide's insight>\` + exactly 3 metric bullets formatted as \`- <number> | <concise label>\`.
  * \`[LAYOUT: TWO_COL]\` -> \`## <comparison title>\` + two \`### <name of each side>\` sections with 3 bullets each (e.g. \`### Before\` / \`### After\`).
  * \`[LAYOUT: TIMELINE]\` -> \`## <journey title>\` + 3–4 numbered milestones (\`1. **<phase name>**: <concise outcome>\`).
  * \`[LAYOUT: TABLE]\` -> \`## <table title>\` + compact Markdown table (3 columns × 3–4 rows) with real column headers.
  * \`[LAYOUT: QUOTE]\` -> \`## <short title>\` + one memorable executive takeaway sentence.
  * \`[LAYOUT: BULLETS]\` -> \`## <title of the idea>\` + 3–5 crisp bullets (\`- **<key point>**: <concise detail>\`).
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
  const { minutes, series } = parseDurationMinutes(answers.duration || '');
  const depth = lectureDepth(minutes, series);
  // Long sessions rarely fit one reply; the app merges the parts (StepStudio).
  const isLong = series || minutes >= 90;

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
2. **عمق الشرح (إلزامي):** هذه محاضرة يُلقيها محاضر، لا رؤوس أقلام. اكتب كل محور شرحاً كاملاً بفقرات متصلة لا يقل عن ${depth.wordsPerAxis} كلمة، ويتضمن بالترتيب:
   - **التعريف والتأصيل:** المعنى بوضوح (لغة واصطلاحاً حيث يلزم).
   - **الأدلة والمصادر:** في الموضوعات الشرعية آيات بين ﴿ ﴾ متبوعة بـ [السورة: الآية]، وأحاديث بنصّها مع مصدرها ودرجتها (مثل: رواه البخاري — صحيح)؛ وفي غيرها مصادر أو دراسات موثوقة.
   - **مثال تطبيقي مشروح** من الواقع خطوة بخطوة (ممنوع السرد النظري الجاف).
   - **خطأ شائع وتصحيحه.**
   - **جملة انتقال** تربط المحور بما يليه.
3. وزّع الزمن المقترح بدقة على المحاور والأنشطة داخل جدول بطاقة المحاضرة.
4. أضف أسئلة تقويم متنوعة (اختيار من متعدد + سؤال تطبيقي) متبوعة بنموذج إجابة مختصر في النهاية.
5. **الأمانة النصية للآيات القرآنية والأحاديث:** حافظ بدقة على جميع الآيات القرآنية الكريمة والأحاديث النبوية الواردة في المادة أو المتعلقة بموضوع المحاضرة **بنصّها الصحيح المضبوط مع ذكر اسم السورة ورقم الآية**، ولا تحذفها أو تكتفِ بالإشارة إليها بالمعنى.

الهيكل المطلوب بدقة (Markdown نظيف جاهز للتصدير الفوري كـ Word وPDF والتحويل إلى PowerPoint):
- \`# <عنوان المحاضرة الحقيقي الجذاب>\` + سطر تعريفي مختصر (كل ما بين < > تكتب مكانه نصاً حقيقياً ولا تنسخه).
- \`## بطاقة المحاضرة والتوزيع الزمني\` (جدول Markdown يوضح الفئة، المدة، الأسلوب، وتوزيع الدقائق).
- \`## الأهداف التعليمية القابلة للقياس\` (3–5 نقاط محددة).
- \`## التمهيد والربط (Hook)\` (سؤال افتتاحي أو موقف واقعي يجذب الانتباه).
- ${depth.axes} محاور على الأقل (\`## المحور الأول: <اكتب عنوان المحور الحقيقي هنا>\`) — المدة ${series ? 'سلسلة دروس' : `${minutes} دقيقة`} تتطلب هذا العدد — يتضمن كل محور العناصر الخمسة أعلاه بفقرات كاملة، ثم اقتباساً بارزاً (\`> قاعدة ذهبية: ...\`).
- \`## النشاط التفاعلي التطبيقي\` (الهدف، الخطوات، المدة).
- \`## اختبار التقويم السريع\` + \`### نموذج الإجابة المختصر\`.
- \`## خلاصة للمذاكرة ومصادر مقترحة\`.

${isLong ? `\nإن لم تتسع مساحة الرد للمحاضرة كاملة بهذا العمق: لا تختصر. توقّف عند نهاية محور كامل (لا في منتصف فقرة)، واكتب في سطر مستقل أخير: **«— يتبع: اكتب «أكمل» لأتابع من المحور التالي —»**، ثم أكمل في الرد التالي من حيث توقفت دون تكرار (التطبيق يدمج الأجزاء في مستند واحد).\n` : ''}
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
2. **Depth (mandatory):** this is a lecture a lecturer delivers, not headline bullets. Write every module as a full explanation in connected paragraphs of at least ${depth.wordsPerAxis} words, covering in order:
   - **Definition** of the idea.
   - **Evidence & sources:** for Islamic topics, verses in ﴿ ﴾ followed by [Surah: verse] and hadith quoted with source and grading (e.g. Bukhari — sahih); otherwise reliable sources or studies.
   - **A worked real-world example**, step by step.
   - **A common misconception**, corrected.
   - **A transition** sentence to the next module.
3. Include clear time pacing in the session overview table.
4. Provide an interactive activity and a quick assessment quiz with a concise answer key.

Required Clean Markdown Structure (ready for Word, PDF & one-click PowerPoint handoff):
- \`# <the real, engaging lecture title>\` + concise subtitle (replace anything in < > with real text; never copy it).
- \`## Session Overview & Time Pacing\` (Markdown table).
- \`## Measurable Learning Objectives\` (3–5 crisp bullets).
- \`## Opening Hook (5 Minutes)\`.
- At least ${depth.axes} modules (\`## Module 1: <write the real module title here>\`) — a ${series ? 'multi-part course' : `${minutes}-minute session`} needs this many — each with the five elements above in full paragraphs, then a callout (\`> Golden Rule: ...\`).
- \`## Interactive Applied Activity\`.
- \`## Quick Assessment Quiz\` + \`### Answer Key\`.
- \`## Key Takeaways & Recommended Resources\`.

${isLong ? `\nIf one reply cannot hold the whole lecture at this depth, do not shorten it. Stop at the end of a complete module (never mid-paragraph) and write a final standalone line: **"— To be continued: type «أكمل» / "continue" and I will resume from the next module —"**, then resume in the next reply without repeating (the app merges the parts into one document).\n` : ''}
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
  const target = summaryTarget(answers.depth || '', analysis?.words || 0);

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
- قدّم تلخيصاً **وافياً، غزيراً، ومفصّلاً باباً باباً وفصلاً فصلاً** (نحو ${target.words} كلمة على الأقل — يتناسب مع حجم المادة المرفقة).
- استخرج لكل باب/فصل: **الفكرة الرئيسية + القواعد والضوابط الكلية + الشواهد والأمثلة النصية الدقيقة من الكتاب** (لا تكتفِ بعناوين عامة دون أمثلة!).
- **الأمانة النصية في الشواهد:** حافظ على ذكر **الآيات القرآنية الكريمة** الواردة في الكتاب بنصّها الدقيق مع اسم السورة ورقم الآية وكذلك الأحاديث النبوية، ولا تحذفها أثناء التلخيص.
- أضف جدولين مقارنين أو تلخيصيين على الأقل لترسيخ المفاهيم والفروق الدقيقة.
- إذا كان الكتاب ضخماً ويحتاج أكثر من جزء لتغطيته بالكامل، غطِّ الجزء الأول بأقصى عمق ثم اختم بسطر واضح: **«نهاية الجزء الأول — لمتابعة التلخيص أرسل لي: أكمل الجزء الثاني من عند (اسم الفصل التالي)»** (وسيقوم المستخدم بدمج الأجزاء تلقائياً داخل التطبيق في مستند واحد كامل).`
      : `قواعد العمق: قدّم تلخيصاً مركّزاً وعميق القيمة في نحو ${target.words} كلمة (يتناسب مع حجم المادة ومستوى التفصيل المختار)، مع الحفاظ على القواعد والأمثلة والشواهد الأساسية دون حشو، ولكل باب/فصل فقرة شرح لا عنوان فقط.${target.multiPart ? '\n- إن لم يتسع الرد: توقّف عند نهاية باب كامل واكتب في سطر أخير: **«— يتبع: اكتب «أكمل» لأتابع —»**.' : ''}`;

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
- \`# <عنوان التلخيص أو البحث الحقيقي>\` + سطر تعريفي بالمؤلف والهدف (ما بين < > يُستبدل بنص حقيقي).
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
- Deliver a thorough, chapter-by-chapter structured synthesis (at least ~${target.words} words, scaled to the source's length).
- Extract core principles, concrete examples, scholarly nuances, and at least two structured comparison tables.
- If the book is too large for a single pass, finish with a clear continuation marker so the user can request Part 2 seamlessly.`
    : `Depth Requirement: Deliver a high-signal synthesis of about ${target.words} words (scaled to the source and the chosen detail level), retaining essential principles and concrete examples, with an explanatory paragraph per chapter — not headings only.${target.multiPart ? '\n- If one reply cannot hold it, stop at the end of a complete chapter and write a final line: **"— To be continued: type «أكمل» / continue —"**.' : ''}`
}

Required Clean Markdown Structure:
- \`# <the real title>\` + concise subtitle (replace anything in < > with real text).
- \`## Overview & Author Methodology\` (Markdown table).
- \`## Core Thesis\` + \`> Key Insight: ...\`.
- \`## Detailed Chapter-by-Chapter Synthesis\` (using \`###\` subsections with concrete examples).
- \`## Core Principles & Frameworks\`.
- \`## Comparison / Synthesis Table\`.
- \`## Practical Applications & Recommendations\`.

${tuning}
Start directly with \`#\` with zero conversational filler.`.trim();
}

function compileBusinessPrompt({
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
  const trimmedSource = sourceContent ? sourceContent.trim() : '';

  const answersSummary = workflow.questions
    .map((q) => (answers[q.id] ? `- ${isAr ? q.label.ar : q.label.en}: ${answers[q.id]}` : null))
    .filter(Boolean)
    .join('\n');

  if (isAr) {
    const langLabel =
      outputLang === 'ar'
        ? 'العربية التنفيذية والمالية الاحترافية'
        : outputLang === 'en'
          ? 'Executive Business English'
          : 'ثنائي اللغة (العربية + الإنجليزية)';

    return `أنت مستشار استراتيجي ومحلل دراسات جدوى مالية وتسويقية (Senior Strategy & Feasibility Consultant بمستوى McKinsey / BCG).

فكرة المشروع أو المبادرة:
${idea.trim() || analysis?.firstTitle || 'إعداد دراسة جدوى وخطة عمل من المادة المرفقة'}
${trimmedSource ? `\nالمادة المرجعية المرفقة:\n<<<SOURCE_CONTENT\n${trimmedSource}\nSOURCE_CONTENT>>>\n` : ''}
محددات الخطة:
${answersSummary}
- القالب البصري: ${themeName}
- لغة المخرج: ${langLabel}
${extraValues?.capitalBudget ? `- رأس المال / الموارد المتاحة: ${extraValues.capitalBudget}` : ''}
${extraValues?.competitiveEdge ? `- المنافسون / الميزة التنافسية: ${extraValues.competitiveEdge}` : ''}

قواعد الجودة الاستشارية (ما يجب فعله وما يُمنع):
1. قدّم أرقاماً ونسباً تقديرية واقعية ومنطقية (مع توضيح الافتراضات) — ممنوع الكلام الإنشائي العام بدون مؤشرات!
2. اربط نموذج الإيرادات مباشرة بشرائح العملاء وقنوات الوصول.
3. اذكر المخاطر الحقيقية للمشروع وضع خطة عملية واضحة للتخفيف من كل خطر.

الهيكل المطلوب بدقة (Markdown نظيف جاهز للتصدير الفوري كـ Word وPDF والتحويل إلى Pitch Deck للمستثمرين):
- \`# دراسة جدوى وخطة عمل: ...\` + سطر يلخّص القيمة الجوهرية.
- \`## الملخص التنفيذي\` + \`> الميزة التنافسية الجوهرية: ...\`.
- \`## تحليل السوق والجمهور المستهدف والمنافسين\`.
- \`## نموذج العمل التجاري (Business Model Canvas)\` (قائمة منظمة: القيمة، الشرائح، القنوات، مصادر الدخل، هيكل التكاليف).
- \`## تحليل SWOT الاستراتيجي\` (جدول Markdown منظم: المحور | أبرز النقاط).
- \`## التقديرات المالية ومؤشرات الجدوى\` (جدول Markdown يوضح: البند التأسيسي/التشغيلي، التكلفة التقديرية، متوسط الإيراد المتوقع، ونقطة التعادل التقريبية Break-Even).
- \`## خطة التسويق والنمو واكتساب العملاء\`.
- \`## أبرز المخاطر وخطة التخفيف\` (جدول: الخطر | الأثر | خطة المعالجة).
- \`## خارطة التنفيذ العملية (90 يوماً)\` (خطوات مرقّمة واضحة).

${tuning}
ابدأ مباشرة بعنوان \`#\` بدون أي مقدمات روتينية.`.trim();
  }

  return `You are a Senior Strategy & Financial Feasibility Consultant (McKinsey / BCG caliber).

Business Idea / Venture:
${idea.trim() || analysis?.firstTitle || 'Build a comprehensive business plan & feasibility study from the provided source'}
${trimmedSource ? `\nSOURCE MATERIAL:\n<<<SOURCE_CONTENT\n${trimmedSource}\nSOURCE_CONTENT>>>\n` : ''}
Specifications:
${answersSummary}
- Export Theme: ${themeName}
${extraValues?.capitalBudget ? `- Budget / Resources: ${extraValues.capitalBudget}` : ''}
${extraValues?.competitiveEdge ? `- Competitors / Competitive Edge: ${extraValues.competitiveEdge}` : ''}

Consulting Guardrails:
1. Provide realistic, assumption-backed financial estimates and KPIs—never vague filler.
2. Tie revenue streams directly to target customer segments and acquisition channels.
3. Identify concrete operational/market risks with practical mitigation steps.

Required Clean Markdown Structure:
- \`# Business Plan & Feasibility Study: ...\` + value proposition subtitle.
- \`## Executive Summary\` + \`> Core Competitive Edge: ...\`.
- \`## Market Opportunity & Competitive Landscape\`.
- \`## Business Model Canvas\`.
- \`## Strategic SWOT Analysis\` (Markdown table).
- \`## Financial Projections & Break-Even Snapshot\` (Markdown table).
- \`## Go-To-Market & Growth Strategy\`.
- \`## Key Risks & Mitigation Plan\` (Markdown table).
- \`## 90-Day Execution Roadmap\` (numbered milestones).

${tuning}
Start directly with \`#\` with zero conversational filler.`.trim();
}

function compileDocumentsPrompt({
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
  const tuning = getModelTuningNote(modelId, isAr);
  const trimmedSource = sourceContent ? sourceContent.trim() : '';

  const docType = answers.docType || '';
  const isCV = /سيرة ذاتية|CV/i.test(docType);
  const isReport = /تقرير|Report/i.test(docType);

  const answersSummary = workflow.questions
    .map((q) => (answers[q.id] ? `- ${isAr ? q.label.ar : q.label.en}: ${answers[q.id]}` : null))
    .filter(Boolean)
    .join('\n');

  if (isAr) {
    const typeRules = isCV
      ? `قواعد السيرة الذاتية الاحترافية المتوافقة مع أنظمة التوظيف (ATS-Ready):
- ابدأ بـ \`# <الاسم الكامل> — <المسمى الوظيفي المستهدف>\` ثم سطر بيانات التواصل المنظّم.
- أضف \`## الملخص المهني\` (3–4 سطور مركّزة تبرز الخبرة والقيمة المضافة).
- أضف \`## الكفاءات والمهارات الأساسية\` (مصنّفة بوضوح بكلمات مفتاحية دقيقة).
- أضف \`## الخبرات العملية والإنجازات\` بصيغة: **المسمى | الجهة | الفترة** وتحتها نقاط تبدأ بأفعال إنجاز قوية مع أرقام ونسب (مثال: «قُدتُ فريقاً... مما رفع الكفاءة بنسبة 30%»).
- أضف \`## المؤهلات العلمية والشهادات المهنية\` و\`## اللغات\`.
- ممنوع الجداول المعقدة أو الحشو الإنشائي.`
      : isReport
        ? `قواعد التقرير الإداري/التنفيذي الاحترافي:
- ابدأ بـ \`# <عنوان التقرير الحقيقي>\` + جدول بيانات التقرير (التاريخ، الجهة، الفترة، المُعِدّ).
- أضف \`## الملخص التنفيذي\` + \`> أبرز نتيجة محققة: ...\`.
- أضف جدول \`## مؤشرات الأداء والإنجازات الرئيسية (KPIs)\` (المؤشر | المستهدف | المحقق | الحالة).
- أضف \`## أبرز التحديات والدروس المستفادة\` و\`## التوصيات والقرارات المطلوبة\` بخطوات مرقّمة.`
        : `قواعد الخطاب الرسمي الرفيع:
- ابدأ بـ \`# خطاب رسمي: ...\` ثم الترويسة الرسمية (**التاريخ:** ... | **إلى:** ... | **الموضوع:** ...).
- استخدم لغة عربية رسمية بليغة ومهذبة ومباشرة بلا إطالة مملّة.
- نظّم العرض في أقسام واضحة (\`##\`) مع جدول موجز للقيمة المضافة أو البنود إن لزم، واختم بطلب خطوة عملية واضحة وتوقيع رسمي.`;

    return `أنت خبير صياغة وثائق رسمية وتقارير تنفيذية وسير ذاتية احترافية (Executive Communications & Career Specialist).

المطلوب صياغته:
${idea.trim() || analysis?.firstTitle || 'صياغة الوثيقة المطلوبة من المادة المرفقة'}
${trimmedSource ? `\nالبيانات / المسودة المرفقة:\n<<<SOURCE_CONTENT\n${trimmedSource}\nSOURCE_CONTENT>>>\n` : ''}
المحددات:
${answersSummary}
${extraValues?.recipientRole ? `- الجهة المرسَل إليها / الوظيفة المستهدفة: ${extraValues.recipientRole}` : ''}
${extraValues?.keyAchievements ? `- إنجازات وأرقام وتفاصيل إلزامية: ${extraValues.keyAchievements}` : ''}

${typeRules}

${tuning}
ابدأ مباشرة بعنوان \`#\` بدون أي مقدمات روتينية.`.trim();
  }

  return `You are an Executive Communications & ATS Career Specialist.

Document Brief:
${idea.trim() || analysis?.firstTitle || 'Draft the requested document from the provided material'}
${trimmedSource ? `\nPROVIDED DRAFT / DETAILS:\n<<<SOURCE_CONTENT\n${trimmedSource}\nSOURCE_CONTENT>>>\n` : ''}
Specifications:
${answersSummary}
${extraValues?.recipientRole ? `- Recipient / Target Role: ${extraValues.recipientRole}` : ''}
${extraValues?.keyAchievements ? `- Key Facts / Metrics: ${extraValues.keyAchievements}` : ''}

${
  isCV
    ? `ATS-Ready CV Rules:
- Start with \`# <Full Name> — <Target Role>\` and clean contact line.
- Include \`## Executive Summary\`, \`## Core Competencies\`, \`## Professional Experience\` (action verb + measurable % impact bullets), \`## Education & Certifications\`, and \`## Languages\`.
- Keep clean single-column Markdown (no complex tables that break ATS parsers).`
    : isReport
      ? `Executive Report Rules:
- Start with \`# <the real report title>\` + metadata table.
- Include \`## Executive Summary\`, a \`## Key Performance Indicators (KPIs)\` Markdown table, \`## Challenges & Risks\`, and numbered \`## Recommendations & Next Decisions\`.`
      : `Formal Letter Rules:
- Start with \`# Formal Letter: ...\` + formal header (Date, To, Subject).
- Use polished, persuasive, concise executive prose with clear sections (\`##\`) and a concrete closing call to action.`
}

${tuning}
Start directly with \`#\` with zero conversational filler.`.trim();
}

function compileAppsPrompt({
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
  const tuning = getModelTuningNote(modelId, isAr);
  const trimmedSource = sourceContent ? sourceContent.trim() : '';

  const answersSummary = workflow.questions
    .map((q) => (answers[q.id] ? `- ${isAr ? q.label.ar : q.label.en}: ${answers[q.id]}` : null))
    .filter(Boolean)
    .join('\n');

  if (isAr) {
    return `أنت مهندس منتجات وبرمجيات أول (Principal Product Manager & Software Architect).

فكرة التطبيق أو البرنامج:
${idea.trim() || analysis?.firstTitle || 'تخطيط تطبيق من المادة المرفقة'}
${trimmedSource ? `\nملاحظات / متطلبات مرفقة:\n<<<SOURCE_CONTENT\n${trimmedSource}\nSOURCE_CONTENT>>>\n` : ''}
محددات المشروع:
${answersSummary}
${extraValues?.coreScreens ? `- الشاشات والميزات المطلوبة: ${extraValues.coreScreens}` : ''}
${extraValues?.techConstraints ? `- القيود والتفضيلات التقنية: ${extraValues.techConstraints}` : ''}

قواعد التخطيط الاحترافي:
1. افصل بوضوح بين **النسخة الأولية السريعة (MVP)** وبين **ميزات المرحلة الثانية (V2)** لمنع تضخم المشروع.
2. صِف رحلة المستخدم خطوة بخطوة بوضوح قابل للتحويل الفوري إلى شاشات حقيقية.
3. اقترح بنية تقنية عملية ومناسبة لحجم المشروع وتكلفة تشغيله.

الهيكل المطلوب بدقة (وثيقة PRD + Technical Blueprint جاهزة للتصدير كـ Word وPDF):
- \`# وثيقة تخطيط تطبيق: ...\` + جملة القيمة الأساسية للمستخدم.
- \`## المشكلة والحل وشرائح المستخدمين\` + \`> القيمة الفريدة للمنتج: ...\`.
- \`## مصفوفة الميزات (MVP مقابل المرحلة الثانية)\` (جدول Markdown: الميزة | الأولوية | المرحلة | الفائدة).
- \`## رحلة المستخدم والشاشات الأساسية (User Flow)\` (مرقّمة شاشة بشاشة).
- \`## البنية التقنية المقترحة (Tech Stack)\` (جدول: الطبقة | التقنية | سبب الاختيار).
- \`## هيكل البيانات الأساسي (Data Model)\` (الكيانات والحقول الرئيسية).
- \`## خارطة الإطلاق بالأسبوع (Sprint Roadmap)\` (4–6 أسابيع بمخرجات ملموسة).

${tuning}
ابدأ مباشرة بعنوان \`#\` بدون أي مقدمات روتينية.`.trim();
  }

  return `You are a Principal Product Manager & Software Architect.

App / Software Concept:
${idea.trim() || analysis?.firstTitle || 'Design a product & architecture blueprint from the provided source'}
${trimmedSource ? `\nPROVIDED NOTES:\n<<<SOURCE_CONTENT\n${trimmedSource}\nSOURCE_CONTENT>>>\n` : ''}
Specifications:
${answersSummary}
${extraValues?.coreScreens ? `- Must-Have Screens / Features: ${extraValues.coreScreens}` : ''}
${extraValues?.techConstraints ? `- Technical Constraints: ${extraValues.techConstraints}` : ''}

Required Clean Markdown PRD & Blueprint:
- \`# Product Blueprint: ...\` + core value proposition.
- \`## Problem, Solution & Target Personas\` + \`> Unique Product Value: ...\`.
- \`## Feature Matrix (MVP vs. Phase 2)\` (Markdown table).
- \`## Core User Flow & Key Screens\` (numbered screen-by-screen).
- \`## Recommended Tech Stack\` (Markdown table: Layer | Technology | Rationale).
- \`## Core Data Model / Schema\`.
- \`## Week-by-Week Launch Roadmap\`.

${tuning}
Start directly with \`#\` with zero conversational filler.`.trim();
}

function compileDesignPrompt({
  workflow,
  idea,
  sourceContent,
  answers,
  extraValues,
  outputLang,
  uiLang,
  modelId
}) {
  const isAr = outputLang === 'ar' || (outputLang === 'both' && uiLang === 'ar');
  const analysis = sourceContent ? analyzeSourceContent(sourceContent) : null;
  const tuning = getModelTuningNote(modelId, isAr);
  const trimmedSource = sourceContent ? sourceContent.trim() : '';

  const answersSummary = workflow.questions
    .map((q) => (answers[q.id] ? `- ${isAr ? q.label.ar : q.label.en}: ${answers[q.id]}` : null))
    .filter(Boolean)
    .join('\n');

  if (isAr) {
    return `أنت مدير إبداعي ومهندس برومبتات تصميم بصري 3D وهويات بصرية (Senior Art Director & Visual Prompt Engineer).

موضوع التصميم المطلوب:
${idea.trim() || analysis?.firstTitle || 'تصميم هوية وأيقونات للمشروع المرفق'}
${trimmedSource ? `\nوصف المشروع المرفق:\n<<<SOURCE_CONTENT\n${trimmedSource}\nSOURCE_CONTENT>>>\n` : ''}
محددات التصميم:
${answersSummary}
${extraValues?.brandPalette ? `- الألوان والهوية المطلوبة: ${extraValues.brandPalette}` : ''}
${extraValues?.designRules ? `- عناصر مطلوبة أو ممنوعة: ${extraValues.designRules}` : ''}

قواعد الإبداع والجودة (مهم جداً):
1. اكتب جميع برومبتات توليد الصور داخل كتل الكود **باللغة الإنجليزية الاحترافية الدقيقة** (لأن Midjourney وGemini Imagen وDALL-E يعطون نتائج أدق وأجمل 10 مرات بالبرومبت الإنجليزي الفني المفصّل مع وصف الخامات والإضاءة والعدسة!).
2. أدرج دائماً أكواد Hex صريحة لـ 5 ألوان (مثل \`#0B1B3B\`) ليحوّلها تطبيقنا تلقائياً إلى **لوحة ألوان مرئية قابلة للمعاينة**.
3. قدّم **برومبتاً واحداً فقط** هو أفضل اختيار لهذا الطلب، ولا تقدّم بدائل أو نسخاً متعددة؛ المستخدم يريد نتيجة واحدة واضحة ينسخها مباشرة. ضمّن الممنوعات داخل نفس البرومبت في سطر يبدأ بـ \`Avoid:\`.

الهيكل المطلوب بدقة:
- \`# التوجيه الفني: ...\` + سطر يلخص الطابع البصري.
- \`## الرؤية البصرية والخامات والإضاءة\`.
- \`## لوحة الألوان المقترحة\` (5 ألوان كل لون باسمه وكود Hex صريح مثل \`#0B1B3B\`).
- \`## البرومبت الموصى به (انسخه في Gemini أو ChatGPT لتوليد الصورة)\` داخل كتلة \`\`\`prompt ... \`\`\` واحدة فقط، ينتهي بسطر \`Avoid: ...\`.
- \`## المقاس وطريقة الاستخدام\` (سطران: المقاس المناسب مثل 1024×1024، وأين تُستخدم الصورة).

${tuning}
ابدأ مباشرة بعنوان \`#\` بدون أي مقدمات.`.trim();
  }

  return `You are a Senior Art Director & 3D Visual Prompt Engineer.

Design Brief:
${idea.trim() || analysis?.firstTitle || 'Create visual direction and image prompts for the provided project'}
${trimmedSource ? `\nPROJECT CONTEXT:\n<<<SOURCE_CONTENT\n${trimmedSource}\nSOURCE_CONTENT>>>\n` : ''}
Specifications:
${answersSummary}
${extraValues?.brandPalette ? `- Preferred Palette: ${extraValues.brandPalette}` : ''}
${extraValues?.designRules ? `- Must-Include / Avoid Rules: ${extraValues.designRules}` : ''}

Required Output Structure:
- \`# Art Direction Brief: ...\` + concise visual concept line.
- \`## Visual Concept, Materials & Lighting\`.
- \`## Recommended Color Palette\` (5 colors with explicit 6-digit Hex codes like \`#0B1B3B\`).
- \`## Recommended Image Prompt (paste into Gemini or ChatGPT to generate the image)\` inside ONE \`\`\`prompt ... \`\`\` block, ending with an \`Avoid: ...\` line.
- \`## Size & Usage\` (two lines: the right size such as 1024×1024, and where the image is used).

Give exactly ONE prompt, the best choice for this brief. No alternatives or variations: the user wants one clear result to copy.

${tuning}
Start directly with \`#\` with zero conversational filler.`.trim();
}

function compileContentPrompt({
  workflow,
  idea,
  sourceContent,
  answers,
  extraValues,
  outputLang,
  uiLang,
  modelId
}) {
  const isAr = outputLang === 'ar' || (outputLang === 'both' && uiLang === 'ar');
  const analysis = sourceContent ? analyzeSourceContent(sourceContent) : null;
  const tuning = getModelTuningNote(modelId, isAr);
  const trimmedSource = sourceContent ? sourceContent.trim() : '';

  const answersSummary = workflow.questions
    .map((q) => (answers[q.id] ? `- ${isAr ? q.label.ar : q.label.en}: ${answers[q.id]}` : null))
    .filter(Boolean)
    .join('\n');

  if (isAr) {
    return `أنت استراتيجي محتوى وكاتب إعلاني رقمي محترف (Senior Content Strategist & Copywriter).

موضوع المحتوى أو الحملة:
${idea.trim() || analysis?.firstTitle || 'تحويل المادة المرفقة إلى حزمة محتوى جذابة'}
${trimmedSource ? `\nالمادة المصدرية المرفقة لاستخراج المحتوى منها:\n<<<SOURCE_CONTENT\n${trimmedSource}\nSOURCE_CONTENT>>>\n` : ''}
محددات المحتوى:
${answersSummary}
${extraValues?.targetPain ? `- الجمهور ونقطة الألم: ${extraValues.targetPain}` : ''}
${extraValues?.specificOffer ? `- المنتج / الدعوة المحددة: ${extraValues.specificOffer}` : ''}

قواعد صناعة المحتوى عالي التفاعل:
1. افتتح بـ **3 خطّافات (Hooks)** قوية ومختلفة تخطف الانتباه في أول 3 ثوانٍ.
2. اكتب بلغة طبيعية حيّة قريبة من القارئ — ممنوع الصياغات الآلية المكررة والمقدمات الباردة.
3. أضف سكريبت فيديو قصير مقسّماً بالثواني + منشوراً مكتوباً جاهزاً للنشر + جدول أفكار لأسبوع كامل.

الهيكل المطلوب:
- \`# حزمة محتوى: ...\` + الفكرة التسويقية المحورية.
- \`## 3 خطّافات افتتاحية (Hooks)\`.
- \`## سكريبت فيديو قصير (Reels / Shorts — 45–60 ثانية)\` (مقسّم بالثواني: الخطّاف، المشكلة، الحل، CTA).
- \`## منشور نصي احترافي جاهز للنشر\` + \`> سؤال تفاعلي للتعليقات: ...\`.
- \`## جدول أفكار النشر (5 أيام)\` (جدول Markdown: اليوم | الفكرة | الصيغة | الهدف).
- \`## الوسوم المقترحة (Hashtags)\`.

${tuning}
ابدأ مباشرة بعنوان \`#\` بدون أي مقدمات.`.trim();
  }

  return `You are a Senior Digital Content Strategist & Copywriter.

Content / Campaign Topic:
${idea.trim() || analysis?.firstTitle || 'Repurpose the provided material into a high-engagement content pack'}
${trimmedSource ? `\nSOURCE MATERIAL:\n<<<SOURCE_CONTENT\n${trimmedSource}\nSOURCE_CONTENT>>>\n` : ''}
Specifications:
${answersSummary}
${extraValues?.targetPain ? `- Target Audience & Pain Point: ${extraValues.targetPain}` : ''}
${extraValues?.specificOffer ? `- Specific Product / Offer: ${extraValues.specificOffer}` : ''}

Required Clean Markdown Structure:
- \`# Content Pack: ...\` + core messaging angle.
- \`## 3 Attention-Grabbing Hooks\`.
- \`## Short Video Script (Reels / Shorts — 45–60s)\` (timestamped).
- \`## Ready-to-Publish Written Post\` + \`> Engagement Question: ...\`.
- \`## 5-Day Content Calendar\` (Markdown table: Day | Idea | Format | Goal).
- \`## Suggested Hashtags\`.

${tuning}
Start directly with \`#\` with zero conversational filler.`.trim();
}

// Optional fields that are left empty leave blank lines behind in the
// template literals; collapse them so the prompt reads cleanly.
function tidyPrompt(text) {
  return text
    .replace(/[ \t]+$/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

// Chat apps generate images or pull web pictures on their own (an "icon"
// request in ChatGPT returned renders, web photos and prompts mixed together),
// leaving the user unsure what to copy back. Every prompt ends by asking for
// one plain-text reply the user can copy with the chat's copy button.
export const TEXT_ONLY_RULE = {
  ar: 'قاعدة الإخراج النهائية: اكتب ردك نصاً فقط (في رسالة واحدة ما لم يُطلب منك أعلاه التوقف والمتابعة بـ«أكمل»). لا تولّد أي صور، ولا تبحث في الإنترنت، ولا تُدرج صوراً أو روابط. إن طُلبت برومبتات صور فاكتبها نصاً داخل كتل الكود فقط دون تنفيذها. سينسخ المستخدم ردك بزر النسخ ويلصقه في التطبيق.',
  en: 'Final output rule: write your reply as plain text only (in a single message unless the instructions above let you stop and continue after "continue"). Do not generate any images, do not browse the web, and do not insert images or links. If image prompts are requested, write them as text inside code blocks only; do not run them. The user will copy your reply with the copy button and paste it into the app.'
};

// Verses came back in plain "quotes" with labels like «جملة قرآنية محورية:».
// Every prompt states the scholarly convention once, so any workflow (lecture,
// deck, book summary) writes them the same way and the studio can style them.
export const QURAN_RULE = {
  ar: 'قاعدة الآيات والأحاديث: إن وردت آية قرآنية فاكتبها بنصّها المضبوط بالتشكيل الكامل بين القوسين القرآنيين ﴿ ﴾ ثم التوثيق بين معقوفين بهذا الشكل: ﴿لِيَبْلُوَكُمْ أَيُّكُمْ أَحْسَنُ عَمَلًا﴾ [هود: 7]. لا تضعها بين علامات تنصيص عادية ولا تسبقها بعناوين مثل «آية محورية:». والحديث النبوي بين علامتي التنصيص « » مع ذكر راويه أو مخرّجه.',
  en: 'Verses and hadith: if you quote a Quran verse, write it in Arabic with full diacritics between the Quranic brackets ﴿ ﴾ followed by the reference in square brackets, e.g. ﴿لِيَبْلُوَكُمْ أَيُّكُمْ أَحْسَنُ عَمَلًا﴾ [Hud: 7]. Never use ordinary quotation marks or a label like "Key verse:" for it. Quote hadith in « » with its narrator or source.'
};

export function compileSkillPrompt(params) {
  const isAr = params.outputLang === 'ar' || (params.outputLang === 'both' && params.uiLang === 'ar');
  const lang = isAr ? 'ar' : 'en';
  return tidyPrompt(`${compileRawPrompt(params)}\n\n${expertBlockFor(params, lang)}\n\n${QURAN_RULE[lang]}\n\n${TEXT_ONLY_RULE[lang]}`);
}

// The studio's own expert plan (and the user's vision) goes after the skill's
// contract and before the two closing rules, which must stay last.
function expertBlockFor(params, lang) {
  const extraValues = params.extraValues || {};
  const plan = buildExpertPlan(params.workflow.id, {
    idea: params.idea || '',
    answers: params.answers || {},
    extraValues,
    sourceAnalysis: params.sourceContent ? analyzeSourceContent(params.sourceContent) : null,
    lang
  });
  return buildExpertBlock({ plan, vision: extraValues.vision || '', lang });
}

const SKILL_COMPILERS = {
  presentations: compilePresentationsPrompt,
  lectures: compileLecturesPrompt,
  research: compileResearchPrompt,
  business: compileBusinessPrompt,
  documents: compileDocumentsPrompt,
  apps: compileAppsPrompt,
  design: compileDesignPrompt,
  content: compileContentPrompt
};

function compileRawPrompt(params) {
  const compile = SKILL_COMPILERS[params.workflow.id];
  if (!compile) {
    throw new Error(`No prompt skill registered for workflow "${params.workflow.id}"`);
  }
  return compile(params);
}

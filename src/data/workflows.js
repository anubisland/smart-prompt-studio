export const WORKFLOWS = [
  {
    id: 'lectures',
    icon: './assets/icons/workflow-lectures.png',
    defaultView: 'document',
    pastel: {
      bg: '#EEF6FF',
      border: '#C8E0FF',
      accent: '#1D5FD6',
      badgeBg: '#DCEBFF'
    },
    exports: ['Word', 'PDF', 'PPTX'],
    title: {
      ar: 'إعداد محاضرات ودروس',
      en: 'Lectures & Lessons'
    },
    subtitle: {
      ar: 'خطط دروس، محاضرات أكاديمية، أنشطة تفاعلية وأسئلة تقويم',
      en: 'Lesson plans, academic lectures, activities & quizzes'
    },
    ideaPlaceholder: {
      ar: 'مثال: محاضرة جامعية لمدة 60 دقيقة حول أساسيات الأمن السيبراني وحماية البيانات الشخصية...',
      en: 'e.g. A 60-minute university lecture on Cybersecurity Fundamentals and Personal Data Protection...'
    },
    examples: {
      ar: [
        'درس تفاعلي حول مهارات التفكير النقدي للمرحلة الثانوية',
        'محاضرة تدريبية عن إدارة الوقت وبناء العادات الإيجابية',
        'شرح مبسط لمفاهيم الذكاء الاصطناعي للمبتدئين'
      ],
      en: [
        'Interactive high-school lesson on Critical Thinking Skills',
        'Training workshop on Time Management & Habit Building',
        'Beginner-friendly lecture on Artificial Intelligence basics'
      ]
    },
    questions: [
      {
        id: 'audience',
        label: { ar: 'الفئة المستهدفة', en: 'Target Audience' },
        options: [
          { ar: 'طلاب مدارس', en: 'School Students' },
          { ar: 'طلاب جامعات', en: 'University Students' },
          { ar: 'متدربون ومهنيون', en: 'Professionals' },
          { ar: 'جمهور عام', en: 'General Audience' }
        ]
      },
      {
        id: 'duration',
        label: { ar: 'مدة المحاضرة أو الدرس', en: 'Session Duration' },
        options: [
          { ar: '30 دقيقة', en: '30 Minutes' },
          { ar: '45-60 دقيقة', en: '45-60 Minutes' },
          { ar: 'ساعة', en: '1 Hour' },
          { ar: 'ساعة ونصف', en: '1.5 Hours' },
          { ar: 'ساعتين', en: '2 Hours' },
          { ar: 'سلسلة دروس', en: 'Multi-part Course' }
        ]
      },
      {
        id: 'style',
        label: { ar: 'أسلوب العرض التعليمي', en: 'Teaching Style' },
        options: [
          { ar: 'تفاعلي بأمثلة عملية', en: 'Interactive & Practical' },
          { ar: 'أكاديمي منهجي', en: 'Academic & Structured' },
          { ar: 'قصصي مشوّق', en: 'Storytelling' },
          { ar: 'مبسط خطوة بخطوة', en: 'Step-by-Step Simple' }
        ]
      },
      {
        id: 'extras',
        label: { ar: 'إضافات مطلوبة', en: 'Include Extras' },
        options: [
          { ar: 'أسئلة اختبار وتقويم', en: 'Quiz & Assessment' },
          { ar: 'نشاط جماعي وتمرين', en: 'Group Activity' },
          { ar: 'ملخص تنفيذي للطلاب', en: 'Student Handout Summary' },
          { ar: 'الكل معاً', en: 'All of the Above' }
        ]
      }
    ],
    demoResponse: {
      ar: `# محاضرة: أساسيات التفكير النقدي وحل المشكلات

## بطاقة المحاضرة
| العنصر | التفاصيل |
| --- | --- |
| الفئة المستهدفة | طلاب الجامعات والمتدربون |
| المدة الزمنية | 60 دقيقة |
| الأسلوب | تفاعلي بأمثلة عملية |

## الأهداف التعليمية
- التمييز الدقيق بين الحقائق الموضوعية والآراء والافتراضات المسبقة.
- تطبيق نموذج الأسئلة الخمسة لتحليل المشكلات المعقدة بعمق.
- اكتشاف أشهر المغالطات المنطقية في الأخبار والقرارات اليومية.

## المحور الأول: ما هو التفكير النقدي؟
التفكير النقدي ليس انتقاداً للآخرين، بل هو مهارة منهجية لتقييم المعلومات والأدلة بموضوعية قبل تبني أي استنتاج أو قرار.

> قاعدة ذهبية: لا تسأل فقط «هل هذا الخبر مقنع؟»، بل اسأل «ما الدليل؟ وما مصدره؟ وما البدائل الممكنة؟».

## المحور الثاني: خطوات التحليل الخمس
1. **تحديد المشكلة بدقة**: صياغة السؤال الجوهري بعيداً عن الأعراض السطحية.
2. **جمع الأدلة الموثوقة**: مقارنة أكثر من مصدر محايد قبل الحكم.
3. **كشف الافتراضات**: التمييز بين ما نعرفه يقيناً وما نفترضه تلقائياً.
4. **توليد البدائل**: طرح 3 حلول ممكنة على الأقل وتقييم مخاطر كل حل.
5. **اتخاذ القرار والمراجعة**: اختيار الحل الأنسب مع وضع معيار لقياس النجاح.

## نشاط تفاعلي (10 دقائق)
- يُقسّم الحضور إلى مجموعات من 4 أشخاص.
- تُعرض حالة عملية لقرار تسويقي متسرع، وتقوم كل مجموعة باستخراج 3 افتراضات غير مثبتة واقتراح بديل مبني على البيانات.

## أسئلة التقويم السريع
- ما الفرق الجوهري بين الافتراض والحقيقة القابلة للتحقق؟
- اذكر مثالاً عملياً لاستخدام التفكير النقدي في قرار شخصي أو مهني اتخذته مؤخراً.`,
      en: `# Lecture: Foundations of Critical Thinking & Problem Solving

## Session Overview
| Element | Details |
| --- | --- |
| Audience | University Students & Professionals |
| Duration | 60 Minutes |
| Style | Interactive & Practical |

## Learning Objectives
- Distinguish clearly between verifiable facts, opinions, and hidden assumptions.
- Apply the 5-Step Analytical Framework to break down complex challenges.
- Identify common logical fallacies in daily media and workplace decisions.

## Section 1: What Is Critical Thinking?
Critical thinking is not about being negative; it is the disciplined practice of evaluating evidence objectively before accepting conclusions or making decisions.

> Golden Rule: Never ask only "Does this sound convincing?" — always ask "What is the evidence, who is the source, and what alternatives exist?"

## Section 2: The 5-Step Analytical Framework
1. **Define the Core Problem**: Separate root causes from surface symptoms.
2. **Gather Reliable Evidence**: Cross-check at least two independent sources.
3. **Surface Assumptions**: Identify what is proven versus what is assumed.
4. **Generate Alternatives**: Map at least 3 options and weigh their trade-offs.
5. **Decide & Review**: Commit to an action with measurable feedback criteria.

## Interactive Group Activity (10 Minutes)
- Divide participants into teams of 4.
- Review a brief case study of a rushed product launch, identify 3 untested assumptions, and propose a data-backed alternative.

## Quick Assessment Questions
- What is the practical difference between an assumption and a verifiable fact?
- Share one recent personal or career decision where structured questioning improved the outcome.`
    }
  },
  {
    id: 'presentations',
    icon: './assets/icons/workflow-presentations.png',
    defaultView: 'slides',
    pastel: {
      bg: '#F4F0FF',
      border: '#D9CCFF',
      accent: '#6D3CE8',
      badgeBg: '#E7DEFF'
    },
    exports: ['PPTX', 'PDF', 'PNG'],
    title: {
      ar: 'صانع عروض تقديمية',
      en: 'Presentations Builder'
    },
    subtitle: {
      ar: 'شرائح احترافية مقسّمة تلقائياً مع ملاحظات المتحدث وتصدير PowerPoint',
      en: 'Structured slide decks with speaker notes & instant PowerPoint export'
    },
    ideaPlaceholder: {
      ar: 'مثال: عرض تقديمي مقنع للمستثمرين حول منصة تعليمية ذكية للتدريب المهني في العالم العربي...',
      en: 'e.g. Investor pitch deck for a smart vocational training platform in the MENA region...'
    },
    examples: {
      ar: [
        'عرض استراتيجي لخطة التحول الرقمي خلال 12 شهراً',
        'عرض مشروع ناشئ أمام مستثمرين (Pitch Deck)',
        'عرض تعريفي بثقافة الابتكار والإنتاجية لفرق العمل'
      ],
      en: [
        '12-Month Digital Transformation Strategy Presentation',
        'Startup Investor Pitch Deck for a Smart EdTech Platform',
        'Team Workshop Deck on Innovation & High Productivity'
      ]
    },
    questions: [
      {
        id: 'slidesCount',
        label: { ar: 'عدد الشرائح المطلوب', en: 'Number of Slides' },
        options: [
          { ar: '6 شرائح مركّزة', en: '6 Focused Slides' },
          { ar: '8-10 شرائح قياسية', en: '8-10 Standard Slides' },
          { ar: '12 شريحة شاملة', en: '12 Comprehensive Slides' }
        ]
      },
      {
        id: 'purpose',
        label: { ar: 'هدف العرض', en: 'Presentation Goal' },
        options: [
          { ar: 'إقناع ومستثمرين', en: 'Pitch & Persuade' },
          { ar: 'تعليمي وتدريبي', en: 'Educational / Training' },
          { ar: 'تقرير إداري وتنفيذي', en: 'Executive Report' },
          { ar: 'تقديم منتج أو خدمة', en: 'Product Showcase' }
        ]
      },
      {
        id: 'density',
        label: { ar: 'كثافة النص في الشريحة', en: 'Slide Text Density' },
        options: [
          { ar: 'نقاط قصيرة جداً ومؤثرة', en: 'Ultra-Concise Bullets' },
          { ar: 'متوازنة مع أرقام رئيسية', en: 'Balanced with Key Metrics' },
          { ar: 'تفصيلية للقراءة الذاتية', en: 'Detailed Self-Read' }
        ]
      },
      {
        id: 'notes',
        label: { ar: 'ملاحظات المتحدث', en: 'Speaker Notes' },
        options: [
          { ar: 'نعم، أضف نص الإلقاء لكل شريحة', en: 'Yes, include talking points' },
          { ar: 'ملاحظات مختصرة فقط', en: 'Brief cues only' },
          { ar: 'بدون ملاحظات', en: 'No speaker notes' }
        ]
      }
    ],
    demoResponse: {
      ar: `[LAYOUT: COVER]
# خارطة التحول الرقمي الذكي 2026
عرض تنفيذي متكامل لرفع الكفاءة التشغيلية وتجربة العملاء

---

[LAYOUT: KPI]
## أرقام الأثر المتوقع خلال 12 شهراً
- 38% | تقليص الوقت المهدر في الإجراءات اليدوية
- 4 ساعات | متوسط إنجاز الطلب بدلاً من 4 أيام
- 1,200+ | ساعة عمل موفّرة شهرياً على مستوى الفرق

> ملاحظات المتحدث: هذه المؤشرات الثلاثة تمثل العائد المباشر الذي ستقيسه القيادة مع نهاية كل ربع سنة.

---

[LAYOUT: TWO_COL]
## مقارنة الوضع الحالي مقابل الحل المقترح
### التحديات الحالية
- تشتت البيانات بين 5 أنظمة منفصلة
- بطء الموافقات والاعتمادات الورقية
- غياب لوحة مؤشرات حية للإدارة

### بعد التحول الرقمي
- بوابة موحدة تعمل على الويب والهاتف (PWA)
- أتمتة 70% من الطلبات المتكررة فوراً
- تقارير فورية تدعم اتخاذ القرار السريع

> ملاحظات المتحدث: ركّز على الفجوة الواضحة بين الوضع الراهن والمستقبل لتبرير الاستثمار في المرحلة الأولى.

---

[LAYOUT: TIMELINE]
## خارطة التنفيذ على 3 مراحل متدرجة
1. **المرحلة 1 (الأشهر 1–3)**: توحيد البيانات وإطلاق النسخة الأولية للخدمات الأساسية.
2. **المرحلة 2 (الأشهر 4–7)**: أتمتة سير العمل وربط التنبيهات الذكية وتدريب الفرق.
3. **المرحلة 3 (الأشهر 8–12)**: التوسع الكامل وقياس العائد على الاستثمار وتحسين الأداء.

> ملاحظات المتحدث: كل مرحلة تنتهي بمخرج ملموس وقابل للقياس قبل الانتقال للمرحلة التالية.

---

[LAYOUT: QUOTE]
## القاعدة الذهبية للتحول الناجح
التحول الرقمي لا يستبدل الإنسان — بل يحرر وقت الفريق للابتكار واتخاذ القرار الاستراتيجي.

> ملاحظات المتحدث: توقف ثانيتين بعد هذه العبارة لتترك أثراً إيجابياً لدى الحضور.

---

[LAYOUT: CLOSING]
## الخطوة التالية المطلوبة اليوم
- اعتماد اللجنة التوجيهية للمشروع وتسمية قائد التحول.
- إطلاق ورشة تحديد الأولويات للأسبوع القادم.
- جدولة مراجعة نتائج المرحلة الأولى بعد 90 يوماً.

> ملاحظات المتحدث: اختتم بدعوة واضحة لاتخاذ القرار وتأكيد موعد اجتماع الانطلاق.`,
      en: `[LAYOUT: COVER]
# Smart Digital Transformation Roadmap 2026
Executive Strategy for Operational Excellence & Customer Experience

---

[LAYOUT: KPI]
## Projected Year-1 Operational Impact
- 38% | Reduction in repetitive manual overhead
- <4 hrs | Average turnaround down from 4 days
- 1,200+ | Team hours reclaimed every month

> Speaker Notes: Anchor the room with these three measurable ROI metrics tracked every quarter.

---

[LAYOUT: TWO_COL]
## Current Bottlenecks vs. Unified Future
### Today's Challenges
- Fragmented data across 5 legacy systems
- Slow manual approvals and handoffs
- Limited real-time visibility for leadership

### After Transformation
- Unified mobile-first PWA workspace
- 70% of routine requests automated
- Live executive KPI dashboards

> Speaker Notes: Contrast the current friction directly against the unified experience to make the value unmistakable.

---

[LAYOUT: TIMELINE]
## 3-Phase Execution Roadmap
1. **Phase 1 (Months 1–3)**: Data consolidation and MVP launch of core services.
2. **Phase 2 (Months 4–7)**: Workflow automation, smart alerts, and team enablement.
3. **Phase 3 (Months 8–12)**: Full scale-up, ROI audit, and continuous optimization.

> Speaker Notes: Emphasize that every quarter delivers tangible, auditable business outcomes.

---

[LAYOUT: QUOTE]
## Guiding Principle
True digital transformation never replaces people—it frees them to focus on strategy and innovation.

> Speaker Notes: Pause briefly here to reinforce team buy-in before closing.

---

[LAYOUT: CLOSING]
## Immediate Next Steps
- Approve the steering committee and project sponsor.
- Kick off Sprint 1 prioritization workshop next Monday.
- Schedule the 90-day Phase 1 milestone review.

> Speaker Notes: Close with a clear decision request and confirm the kickoff date.`
    }
  },
  {
    id: 'design',
    icon: './assets/icons/workflow-design.png',
    defaultView: 'visual',
    pastel: {
      bg: '#FFF4EB',
      border: '#FFDCC2',
      accent: '#D9601A',
      badgeBg: '#FFE6D3'
    },
    exports: ['PNG', 'PDF', 'Word'],
    title: {
      ar: 'مصمم أيقونات وصور',
      en: 'Icons & Images Designer'
    },
    subtitle: {
      ar: 'توجيه فني متكامل، لوحة ألوان، وبرومبتات دقيقة جاهزة لمولدات الصور 3D والشعارات',
      en: 'Art direction briefs, color palettes & ready-to-use prompts for 3D icons and visuals'
    },
    ideaPlaceholder: {
      ar: 'مثال: هوية بصرية وأيقونة 3D لتطبيق عربي لتعليم الفلك والفضاء بألوان كحلية وذهبية...',
      en: 'e.g. Visual identity & 3D app icon for an astronomy learning app in navy and gold...'
    },
    examples: {
      ar: [
        'أيقونة تطبيق 3D فخمة لمتجر عطور شرقية حديثة',
        'سلسلة أيقونات باستيل 3D لتطبيق إدارة مالية شخصية',
        'بوستر بصري سينمائي لفعالية تقنية حول مستقبل الذكاء الاصطناعي'
      ],
      en: [
        'Luxury 3D app icon for a modern Arabian perfumery store',
        'Cohesive pastel 3D icon set for a personal finance app',
        'Cinematic poster concept for a Future of AI Tech Summit'
      ]
    },
    questions: [
      {
        id: 'assetType',
        label: { ar: 'نوع التصميم المطلوب', en: 'Design Asset Type' },
        options: [
          { ar: 'أيقونة تطبيق 3D', en: '3D App Icon' },
          { ar: 'شعار وهوية بصرية', en: 'Logo & Brand Identity' },
          { ar: 'بوستر أو غلاف سوشيال', en: 'Poster / Social Cover' },
          { ar: 'مجموعة أيقونات متناسقة', en: 'Cohesive Icon Pack' }
        ]
      },
      {
        id: 'artStyle',
        label: { ar: 'النمط الفني', en: 'Visual Style' },
        options: [
          { ar: 'ثلاثي الأبعاد ناعم (3D Clay)', en: 'Soft 3D Clay / Glossy' },
          { ar: 'فخم ملكي (كحلي وذهبي)', en: 'Luxury Royal Navy & Gold' },
          { ar: 'بسيط عصري (Minimalist)', en: 'Clean Minimalist' },
          { ar: 'سينمائي واقعي', en: 'Cinematic Photorealistic' }
        ]
      },
      {
        id: 'mood',
        label: { ar: 'الإحساس والجو العام', en: 'Mood & Lighting' },
        options: [
          { ar: 'استوديو مشرق وهادئ', en: 'Bright Soft Studio' },
          { ar: 'درامي بإضاءة ذهبية', en: 'Warm Golden Glow' },
          { ar: 'مستقبلي متوهج', en: 'Futuristic Luminous' },
          { ar: 'دافئ وودود', en: 'Warm & Friendly' }
        ]
      },
      {
        id: 'aspect',
        label: { ar: 'الأبعاد المناسبة', en: 'Aspect Ratio' },
        options: [
          { ar: 'مربع 1:1 (أيقونات)', en: 'Square 1:1 (Icons)' },
          { ar: 'عرضي 16:9 (أغلفة)', en: 'Widescreen 16:9' },
          { ar: 'طولي 9:16 (ستوري)', en: 'Vertical 9:16' }
        ]
      }
    ],
    demoResponse: {
      ar: `# التوجيه الفني: هوية تطبيق فلكي فاخر

## الرؤية البصرية
تصميم أيقونة 3D فخمة تجمع بين الأصالة الفلكية العربية والحداثة الرقمية، عبر أسطرلاب ذهبي مصقول يطفو فوق قبة كحلية عميقة بنجوم دقيقة متلألئة.

## لوحة الألوان المقترحة
- الكحلي الملكي العميق: #0B1B3B
- الذهبي المصقول: #D4AF37
- السماوي الهادئ: #EAF4FF
- الأزرق الليلي: #1D3B78
- الكريمي اللؤلؤي: #FDF8EE

## برومبت توليد الصورة الرئيسي (جاهز للنسخ في Midjourney / Gemini / DALL-E)
\`\`\`prompt
Ultra-clean 3D luxury iOS app icon of a polished golden celestial astrolabe ring floating around a glowing sapphire planet, set on a deep royal navy blue rounded square (#0B1B3B) with a subtle metallic gold rim, soft studio lighting, smooth clay and brushed gold materials, minimal, centered composition, 8k octane render, no text --ar 1:1
\`\`\`

## برومبت بديل (نمط باستيل هادئ)
\`\`\`prompt
Charming 3D isometric telescope and glowing golden crescent moon floating on a soft pastel sky blue background (#EAF4FF), smooth matte clay texture with glossy golden accents, soft global illumination, clean studio product icon, no text --ar 1:1
\`\`\`

## إرشادات التنفيذ
- تجنّب إضافة أي نصوص داخل الأيقونة للحفاظ على الوضوح في المقاسات الصغيرة.
- حافظ على هامش أمان 15% حول العنصر المركزي لتناسب قص الأيقونات الدائري والمربع.`,
      en: `# Art Direction Brief: Luxury Astronomy App Identity

## Visual Concept
A refined 3D app icon blending celestial heritage with modern digital craftsmanship: a brushed-gold astrolabe ring orbiting a luminous sapphire sphere over a deep royal navy base.

## Recommended Color Palette
- Deep Royal Navy: #0B1B3B
- Brushed Gold: #D4AF37
- Soft Sky Pastel: #EAF4FF
- Midnight Indigo: #1D3B78
- Pearl Cream: #FDF8EE

## Primary Image Generation Prompt (Midjourney / Gemini / DALL-E)
\`\`\`prompt
Ultra-clean 3D luxury app icon of a polished golden celestial astrolabe ring floating around a glowing sapphire planet, set on a deep royal navy blue rounded square (#0B1B3B) with a subtle metallic gold rim, soft studio lighting, smooth clay and brushed gold materials, centered minimalist composition, 8k render, no text --ar 1:1
\`\`\`

## Alternative Pastel Variation Prompt
\`\`\`prompt
Charming 3D isometric telescope and glowing golden crescent moon floating on a soft pastel sky blue background (#EAF4FF), smooth matte clay texture with glossy golden accents, soft studio illumination, clean icon design, no text --ar 1:1
\`\`\`

## Production Guidelines
- Keep the icon completely text-free so it stays crisp at 48px and 512px alike.
- Maintain a 15% safe padding margin around the central 3D subject for circular and squircle masks.`
    }
  },
  {
    id: 'apps',
    icon: './assets/icons/workflow-apps.png',
    defaultView: 'document',
    pastel: {
      bg: '#EBFBF5',
      border: '#BCEBD9',
      accent: '#0E8A63',
      badgeBg: '#D4F5E8'
    },
    exports: ['Word', 'PDF', 'PPTX'],
    title: {
      ar: 'مخطط برامج وتطبيقات',
      en: 'Apps & Software Architect'
    },
    subtitle: {
      ar: 'مواصفات PRD، رحلة المستخدم، البنية التقنية وخطة الإطلاق MVP',
      en: 'PRD specs, user flows, technical architecture & MVP roadmap'
    },
    ideaPlaceholder: {
      ar: 'مثال: تطبيق PWA لإدارة مصروفات الأسرة والتخطيط للادخار الشهري بتقارير مرئية بسيطة...',
      en: 'e.g. A family budget & monthly savings PWA with simple visual spending reports...'
    },
    examples: {
      ar: [
        'تطبيق متابعة العادات اليومية والأهداف مع تذكيرات ذكية',
        'منصة حجز مواعيد للعيادات الطبية مع لوحة تحكم للإدارة',
        'تطبيق PWA لإدارة مهام الفرق الصغيرة بدون تعقيد'
      ],
      en: [
        'Daily Habits & Goal Tracker PWA with smart streaks',
        'Clinic Appointment Booking platform with admin dashboard',
        'Lightweight Task Manager PWA for small remote teams'
      ]
    },
    questions: [
      {
        id: 'platform',
        label: { ar: 'المنصة المستهدفة', en: 'Target Platform' },
        options: [
          { ar: 'تطبيق ويب تقدمي (PWA)', en: 'Web App (PWA)' },
          { ar: 'تطبيق جوال (iOS & Android)', en: 'Mobile (iOS & Android)' },
          { ar: 'نظام سحابي SaaS', en: 'Cloud SaaS Platform' },
          { ar: 'أداة سطح مكتب', en: 'Desktop Tool' }
        ]
      },
      {
        id: 'stage',
        label: { ar: 'مرحلة المشروع', en: 'Project Stage' },
        options: [
          { ar: 'نسخة أولية سريعة (MVP)', en: 'Fast MVP' },
          { ar: 'منتج تجاري متكامل', en: 'Full Commercial Product' },
          { ar: 'نموذج أولي للعرض', en: 'Interactive Prototype' }
        ]
      },
      {
        id: 'techLevel',
        label: { ar: 'عمق التفاصيل التقنية', en: 'Technical Depth' },
        options: [
          { ar: 'واضح لرواد الأعمال', en: 'Founder-Friendly' },
          { ar: 'متوازن (منتج + تقنية)', en: 'Balanced Product & Tech' },
          { ar: 'مفصل للمطورين (DB & APIs)', en: 'Developer Spec (DB & APIs)' }
        ]
      },
      {
        id: 'monetization',
        label: { ar: 'نموذج التشغيل', en: 'Business Model' },
        options: [
          { ar: 'مجاني بالكامل', en: '100% Free' },
          { ar: 'مجاني مع باقة احترافية', en: 'Freemium' },
          { ar: 'اشتراك شهري', en: 'Monthly Subscription' },
          { ar: 'استخدام داخلي للمؤسسة', en: 'Internal Enterprise' }
        ]
      }
    ],
    demoResponse: {
      ar: `# وثيقة تخطيط تطبيق: رفيق الميزانية الذكي (PWA)

## ملخص المنتج
تطبيق ويب تقدمي خفيف وسريع يساعد الأفراد والأسر على تتبع المصروفات اليومية، تقسيم الميزانية الشهرية بذكاء، وتحقيق أهداف الادخار بخصوصية تامة وبدون تعقيد محاسبي.

## الميزات الأساسية للنسخة الأولية (MVP)
- **إدخال سريع في 3 ثوانٍ**: تسجيل المصروف بالمبلغ والتصنيف والملاحظة بضغطة واحدة.
- **لوحة مؤشرات بصرية**: رسوم بيانية واضحة لنسبة الصرف مقابل الميزانية لكل فئة.
- **أهداف الادخار**: شريط تقدم محفّز لكل هدف (سفر، طوارئ، تعليم).
- **العمل بدون إنترنت**: تخزين محلي آمن مع تصدير CSV وPDF شهرياً.

## البنية التقنية المقترحة
| الطبقة | التقنية المقترحة | السبب |
| --- | --- | --- |
| الواجهة الأمامية | React + Vite + PWA | سرعة فائقة وتجربة شبيهة بالتطبيقات الأصلية |
| التخزين المحلي | IndexedDB / LocalStorage | خصوصية كاملة وعمل فوري بدون إنترنت |
| التقارير والتصدير | Chart.js + jsPDF | تقارير شهرية مرئية قابلة للطباعة والحفظ |

## خارطة الإطلاق (4 أسابيع)
1. **الأسبوع 1**: تصميم الشاشات الأساسية (الرئيسية، إضافة مصروف، الأهداف) وتجربة المستخدم.
2. **الأسبوع 2**: بناء محرك الحسابات والتخزين المحلي وتصنيفات المصروفات.
3. **الأسبوع 3**: إضافة الرسوم البيانية والتنبيهات الذكية وتصدير التقارير.
4. **الأسبوع 4**: الاختبار على الهواتف، تفعيل Service Worker، والنشر على GitHub Pages.`,
      en: `# Product Blueprint: Smart Budget Companion (PWA)

## Product Summary
A fast, privacy-first Progressive Web App that helps individuals and families track daily expenses, allocate monthly budgets effortlessly, and reach savings goals without accounting complexity.

## Core MVP Features
- **3-Second Quick Entry**: Log an expense with amount, category, and note in two taps.
- **Visual Budget Dashboard**: Clear progress bars comparing actual spend against category limits.
- **Savings Milestones**: Visual goal trackers for emergency funds, travel, or education.
- **Offline-First & Private**: Local browser storage with one-click monthly CSV/PDF exports.

## Recommended Tech Stack
| Layer | Technology | Rationale |
| --- | --- | --- |
| Frontend | React + Vite + PWA | Fast load times & native-like installability |
| Storage | IndexedDB / LocalStorage | 100% privacy & instant offline support |
| Reporting | Recharts + jsPDF | Clean visual summaries ready to archive |

## 4-Week Launch Plan
1. **Week 1**: Wireframe core screens (Dashboard, Add Expense, Goals) and design system.
2. **Week 2**: Implement budget calculation engine and offline persistence.
3. **Week 3**: Build visual charts, threshold alerts, and PDF export.
4. **Week 4**: Mobile QA, Service Worker caching, and GitHub Pages launch.`
    }
  },
  {
    id: 'documents',
    icon: './assets/icons/workflow-documents.png',
    defaultView: 'document',
    pastel: {
      bg: '#FDF7E7',
      border: '#F0DCA8',
      accent: '#B07D12',
      badgeBg: '#F9EBC4'
    },
    exports: ['Word', 'PDF', 'PNG'],
    title: {
      ar: 'خطابات وتقارير وسيرة ذاتية',
      en: 'Letters, Reports & CV'
    },
    subtitle: {
      ar: 'خطابات رسمية، تقارير إدارية، سير ذاتية متوافقة مع ATS وخطابات تغطية',
      en: 'Formal letters, executive reports, ATS-ready CVs & cover letters'
    },
    ideaPlaceholder: {
      ar: 'مثال: خطاب رسمي لطلب شراكة استراتيجية مع جهة تعليمية لتنفيذ مبادرة تدريب رقمي...',
      en: 'e.g. Formal strategic partnership proposal letter to a university for a digital training initiative...'
    },
    examples: {
      ar: [
        'سيرة ذاتية احترافية لمدير مشاريع تقنية بخبرة 6 سنوات (متوافقة مع ATS)',
        'تقرير إنجاز ربعي للإدارة العليا يوضح النتائج والتحديات والتوصيات',
        'خطاب رسمي لتقديم عرض تعاون وشراكة مجتمعية'
      ],
      en: [
        'ATS-friendly CV for a Senior Technical Project Manager with 6 years experience',
        'Quarterly Executive Progress Report highlighting KPIs, risks & recommendations',
        'Formal Partnership Proposal Letter to an institutional sponsor'
      ]
    },
    questions: [
      {
        id: 'docType',
        label: { ar: 'نوع الوثيقة', en: 'Document Type' },
        options: [
          { ar: 'خطاب رسمي', en: 'Formal Letter' },
          { ar: 'تقرير إداري / تنفيذي', en: 'Executive Report' },
          { ar: 'سيرة ذاتية (CV)', en: 'Professional CV' },
          { ar: 'خطاب تقديم وظيفي', en: 'Cover Letter' }
        ]
      },
      {
        id: 'tone',
        label: { ar: 'نبرة الصياغة', en: 'Writing Tone' },
        options: [
          { ar: 'رسمية رفيعة', en: 'Highly Formal' },
          { ar: 'مهنية حديثة ومقنعة', en: 'Modern & Persuasive' },
          { ar: 'مباشرة وموجزة', en: 'Concise & Direct' }
        ]
      },
      {
        id: 'length',
        label: { ar: 'حجم الوثيقة', en: 'Document Length' },
        options: [
          { ar: 'صفحة واحدة مركّزة', en: '1 Focused Page' },
          { ar: 'صفحتان متكاملتان', en: '2 Complete Pages' },
          { ar: 'تقرير مفصل متعدد الأقسام', en: 'Detailed Multi-Section' }
        ]
      },
      {
        id: 'highlight',
        label: { ar: 'التركيز الأساسي', en: 'Primary Focus' },
        options: [
          { ar: 'الإنجازات والأرقام', en: 'Metrics & Achievements' },
          { ar: 'القيمة المضافة والتعاون', en: 'Mutual Value & Impact' },
          { ar: 'التوصيات وخطة العمل', en: 'Recommendations & Action' }
        ]
      }
    ],
    demoResponse: {
      ar: `# خطاب رسمي: مبادرة شراكة استراتيجية للتحول الرقمي

**التاريخ:** 2026/12/08  
**إلى:** سعادة مدير إدارة الشراكات والتطوير المؤسسي الموقّر  
**الموضوع:** مقترح شراكة استراتيجية لإطلاق برنامج «تمكين المهارات الرقمية»

---

## التحية والتمهيد
السلام عليكم ورحمة الله وبركاته،  
يطيب لنا في **Anubisland** أن نتقدم لسعادتكم بخالص التحية والتقدير، مثمنين جهودكم الرائدة في تطوير الكفاءات وبناء المبادرات المعرفية النوعية.

## نبذة عن المبادرة المقترحة
انطلاقاً من رؤيتنا المشتركة في تمكين الشباب والمهنيين من أدوات الذكاء الاصطناعي والإنتاجية الحديثة، نقترح إطلاق برنامج تدريبي وتطبيقي مشترك يمتد لثمانية أسابيع وفق المحاور التالية:

- **تأهيل عملي متكامل**: 4 ورش تطبيقية في هندسة البرومبت وإنتاج العروض والمستندات الذكية.
- **أدوات رقمية مجانية**: إتاحة منصة «جسر البرومبت الذكي» لجميع المستفيدين دون أي رسوم اشتراك.
- **مشاريع تخرج واقعية**: بناء مخرجات عملية قابلة للتطبيق الفوري في بيئة العمل.

## القيمة المضافة للطرفين
| مجال الأثر | العائد المتوقع |
| --- | --- |
| عدد المستفيدين | 300+ متدرب خلال المرحلة الأولى |
| مخرجات ملموسة | حقيبة أدوات رقمية وشهادات إتمام معتمدة |
| الاستدامة | بقاء المنصة متاحة للدفعات القادمة مجاناً |

## الختام والخطوة القادمة
نأمل التكرم بتحديد موعد لاجتماع تنسيقي مختصر (20 دقيقة) خلال الأسبوع القادم لاستعراض تفاصيل المبادرة وبحث سبل التعاون المشترك.

وتفضلوا بقبول فائق الاحترام والتقدير،،  
**فريق الشراكات — Anubisland**`,
      en: `# Formal Proposal: Strategic Digital Enablement Partnership

**Date:** December 8, 2026  
**To:** Director of Strategic Partnerships & Institutional Development  
**Subject:** Proposal for Joint "Smart Digital Skills" Enablement Program

---

## Opening
Dear Director,  
On behalf of **Anubisland**, we extend our sincere appreciation for your organization's leadership in advancing digital literacy and practical talent development.

## Initiative Overview
Aligned with our shared mission to empower professionals and learners with practical AI productivity tools, we propose an 8-week joint enablement program featuring:

- **Hands-On Workshops**: 4 interactive sessions covering prompt engineering and structured document production.
- **Zero-Cost Digital Studio**: Full access to Smart Prompt Studio PWA for all participants with no API or licensing barriers.
- **Applied Capstone Deliverables**: Each participant completes a real-world presentation, report, or project blueprint.

## Expected Impact Summary
| Impact Area | Projected Outcome |
| --- | --- |
| Reach | 300+ participants in Cohort 1 |
| Deliverables | Practical toolkit & verified completion certificates |
| Sustainability | Permanent free web access for future cohorts |

## Next Steps
We would welcome a brief 20-minute alignment call next week to walk through the curriculum and tailor the program to your strategic priorities.

With highest regards,  
**Partnerships Team — Anubisland**`
    }
  },
  {
    id: 'content',
    icon: './assets/icons/workflow-content.png',
    defaultView: 'document',
    pastel: {
      bg: '#FDF0F4',
      border: '#F7CAD8',
      accent: '#C93065',
      badgeBg: '#FADBE5'
    },
    exports: ['Word', 'PNG', 'PDF'],
    title: {
      ar: 'صناعة محتوى',
      en: 'Content Creation'
    },
    subtitle: {
      ar: 'منشورات سوشيال، سكريبتات فيديو قصيرة، سلاسل تغريدات وحملات تسويقية',
      en: 'Social posts, short video scripts, threads & marketing campaigns'
    },
    ideaPlaceholder: {
      ar: 'مثال: حملة محتوى لإطلاق أداة ذكية مجانية تساعد المعلمين والطلاب على إعداد العروض بسرعة...',
      en: 'e.g. Launch campaign content for a free smart studio helping educators build slides in minutes...'
    },
    examples: {
      ar: [
        'سكريبت فيديو ريلز 60 ثانية عن 3 أخطاء شائعة في كتابة البرومبتات',
        'سلسلة منشورات LinkedIn احترافية حول الإنتاجية بالذكاء الاصطناعي',
        'خطة محتوى أسبوعية لمتجر إلكتروني متخصص في القهوة المختصة'
      ],
      en: [
        '60-second Reels/Shorts script on 3 common AI prompting mistakes',
        'High-engagement LinkedIn carousel & post series on AI productivity',
        '7-day content calendar for a specialty coffee e-commerce brand'
      ]
    },
    questions: [
      {
        id: 'platform',
        label: { ar: 'المنصة الأساسية', en: 'Primary Platform' },
        options: [
          { ar: 'LinkedIn / مقالات', en: 'LinkedIn / Articles' },
          { ar: 'فيديو قصير (Reels / TikTok)', en: 'Short Video (Reels/Shorts)' },
          { ar: 'منصة X (ثريد)', en: 'X / Thread' },
          { ar: 'حملة متعددة المنصات', en: 'Multi-Platform Campaign' }
        ]
      },
      {
        id: 'goal',
        label: { ar: 'الهدف التسويقي', en: 'Content Goal' },
        options: [
          { ar: 'توعية وبناء ثقة', en: 'Awareness & Trust' },
          { ar: 'تفاعل ومشاركات عالية', en: 'High Engagement' },
          { ar: 'تحويل ومبيعات', en: 'Conversion & Sales' },
          { ar: 'تعليمي ذو قيمة سريعة', en: 'Quick Educational Value' }
        ]
      },
      {
        id: 'voice',
        label: { ar: 'نبرة الصوت', en: 'Brand Voice' },
        options: [
          { ar: 'ملهمة وذكية', en: 'Inspiring & Sharp' },
          { ar: 'ودودة وقريبة من الجمهور', en: 'Friendly & Relatable' },
          { ar: 'خبيرة وموثوقة', en: 'Authoritative Expert' },
          { ar: 'سريعة ومشوّقة', en: 'Punchy & Energetic' }
        ]
      },
      {
        id: 'cta',
        label: { ar: 'الدعوة لاتخاذ إجراء (CTA)', en: 'Call to Action' },
        options: [
          { ar: 'تجربة الرابط الآن', en: 'Try the Link Now' },
          { ar: 'حفظ ومشاركة المنشور', en: 'Save & Share' },
          { ar: 'ترك تعليق أو سؤال', en: 'Comment / Discussion' }
        ]
      }
    ],
    demoResponse: {
      ar: `# حزمة محتوى: كيف تضاعف إنتاجيتك بالذكاء الاصطناعي مجاناً؟

## سكريبت فيديو قصير (Reels / Shorts — 45 ثانية)
- **الثانية 0-5 (الخطّاف / Hook):** هل تعلم أن 90% من الناس يحصلون على نتائج عادية من الذكاء الاصطناعي بسبب خطأ واحد بسيط؟
- **الثانية 6-20 (المشكلة):** نكتب سؤالاً عاماً، فنحصل على إجابة عامة مبعثرة تحتاج ساعة لإعادة تنسيقها في Word أو PowerPoint!
- **الثانية 21-38 (الحل):** الحل هو أسلوب «جسر البرومبت الذكي»: اختر المسار، أجب على 3 أسئلة سريعة، انسخ البرومبت لأي نموذج مجاني، ثم الصق الرد ليخرج فوراً كملف Word أو PowerPoint جاهز!
- **الثانية 39-45 (الدعوة للإجراء):** احفظ هذا الفيديو، وجرّب التطبيق مجاناً الآن من الرابط في البايو.

## منشور LinkedIn احترافي
الفرق بين برومبت عشوائي وبرومبت مُهندَس ليس في طول النص، بل في **وضوح البنية**.

عندما تحدد للنموذج:
1. الدور والجمهور المستهدف.
2. العمق والنبرة المطلوبة.
3. قالب المخرج النهائي (شرائح، جدول، خطة عمل).

ستتحول إجابات الذكاء الاصطناعي من مسودات أولية إلى مستندات جاهزة للعرض في دقائق.

> سؤال للمناقشة: ما أكثر مهمة أسبوعية تتمنى إنجازها في نصف الوقت؟ شاركنا في التعليقات!`,
      en: `# Content Pack: Double Your AI Productivity for Free

## Short Video Script (Reels / Shorts — 45 Seconds)
- **0–5s (Hook):** 90% of people get generic AI answers because of one tiny habit.
- **6–20s (Problem):** We type a vague one-liner, get a wall of unformatted text, and still spend an hour rebuilding it in Word or PowerPoint.
- **21–38s (Solution):** Use the Smart Prompt Bridge: pick your workflow, answer 3 quick questions, paste the engineered prompt into any free AI, and turn the reply into a styled Word, PowerPoint, or PDF in one click.
- **39–45s (CTA):** Save this video and try Smart Prompt Studio free via the link in bio.

## High-Engagement LinkedIn Post
The difference between a generic AI reply and an executive-ready deliverable isn't prompt length — it's **structure**.

When you give any AI model:
1. A clear role and target audience.
2. Exact tone, depth, and constraints.
3. A structured output schema (slides, tables, action steps).

Raw drafts instantly become presentation-ready work in minutes.

> Discussion: Which weekly task would you love to cut in half? Drop it in the comments!`
    }
  },
  {
    id: 'research',
    icon: './assets/icons/workflow-research.png',
    defaultView: 'document',
    pastel: {
      bg: '#EEF7F0',
      border: '#C6E5CC',
      accent: '#2A7A42',
      badgeBg: '#DAF0DE'
    },
    exports: ['Word', 'PDF', 'PPTX'],
    title: {
      ar: 'بحث علمي وتلخيص كتب',
      en: 'Research & Book Summary'
    },
    subtitle: {
      ar: 'تلخيص كتب وأوراق بحثية، مقارنة نظريات، واستخلاص الأفكار الجوهرية والمراجع',
      en: 'Book summaries, literature reviews, structured syntheses & key takeaways'
    },
    ideaPlaceholder: {
      ar: 'مثال: تلخيص منهجي لكتاب «العادات الذرية» مع جدول تطبيق عملي لمدة 30 يوماً...',
      en: 'e.g. Structured synthesis of "Atomic Habits" with a 30-day practical action table...'
    },
    examples: {
      ar: [
        'تلخيص شامل لكتاب «العادات الذرية» مع أهم القواعد والتطبيقات',
        'ورقة بحثية مختصرة حول أثر التعلم المدمج على تحصيل الطلاب',
        'تحليل ومقارنة بين منهجيات إدارة المشاريع (Agile مقابل Waterfall)'
      ],
      en: [
        'Comprehensive summary of "Atomic Habits" with practical frameworks',
        'Structured literature brief on Blended Learning impact on student outcomes',
        'Comparative analysis of Agile vs. Waterfall project methodologies'
      ]
    },
    questions: [
      {
        id: 'researchType',
        label: { ar: 'نوع العمل المعرفي', en: 'Work Type' },
        options: [
          { ar: 'تلخيص كتاب كامل', en: 'Full Book Summary' },
          { ar: 'بحث علمي منظم', en: 'Structured Research Paper' },
          { ar: 'مقارنة وتحليل نقدي', en: 'Comparative Analysis' },
          { ar: 'مراجعة أدبيات', en: 'Literature Review' }
        ]
      },
      {
        id: 'depth',
        label: { ar: 'مستوى العمق وحجم التلخيص', en: 'Depth & Length' },
        options: [
          { ar: 'تلخيص شامل ومفصّل (باباً باباً للكتب الكبيرة)', en: 'Comprehensive Chapter-by-Chapter' },
          { ar: 'متوسط متوازن', en: 'Balanced Depth' },
          { ar: 'ملخص تنفيذي سريع', en: 'Executive Summary' },
          { ar: 'عميق وأكاديمي موثّق', en: 'Deep Academic' }
        ]
      },
      {
        id: 'structure',
        label: { ar: 'عناصر إضافية', en: 'Key Elements' },
        options: [
          { ar: 'جداول مقارنة وأفكار رئيسية', en: 'Comparison Tables & Key Ideas' },
          { ar: 'خطة تطبيق عملي', en: 'Actionable Playbook' },
          { ar: 'توثيق وأسئلة بحثية', en: 'Citations & Research Questions' }
        ]
      },
      {
        id: 'clarity',
        label: { ar: 'أسلوب الكتابة', en: 'Writing Style' },
        options: [
          { ar: 'أكاديمي رصين', en: 'Rigorous Academic' },
          { ar: 'واضح وسهل الاستيعاب', en: 'Clear & Accessible' },
          { ar: 'نقاط مركّزة للمراجعة', en: 'Study-Ready Bullet Notes' }
        ]
      }
    ],
    demoResponse: {
      ar: `# ملخص منهجي: كتاب «العادات الذرية» — جيمس كلير

## الفكرة المحورية للكتاب
التغييرات الصغيرة جداً التي تبدو غير ملحوظة يومياً (تحسّن بنسبة 1% فقط) تتراكم بمرور الوقت لتصنع نتائج استثنائية، تماماً كالفائدة المركّبة.

> الفكرة الذهبية: أنت لا ترتقي إلى مستوى أهدافك، بل تهبط إلى مستوى أنظمتك اليومية.

## القوانين الأربعة لبناء عادة إيجابية
| القانون | المبدأ الأساسي | مثال تطبيقي يومي |
| --- | --- | --- |
| 1. اجعلها واضحة | صمّم بيئتك لتذكّرك بالعادة تلقائياً | ضع الكتاب على وسادتك صباحاً |
| 2. اجعلها جذابة | اربط العادة الجديدة بنشاط تحبه | استمع لبودكاست مفضل أثناء المشي |
| 3. اجعلها سهلة | طبّق قاعدة الدقيقتين لتقليل المقاومة | اقرأ صفحتين فقط قبل النوم |
| 4. اجعلها مُرضية | كافئ نفسك فوراً وتتبع سلسلة الإنجاز | علّم علامة ✓ في جدولك اليومي |

## أهم الدروس المستخلصة
- **الهوية قبل السلوك**: ركّز على «من تريد أن تكون» (قارئ يومي) بدلاً من مجرد «قراءة 20 كتاباً».
- **قاعدة لا تفوّت مرتين**: التغيب ليوم واحد حادث عارض، لكن التغيب يومين متتاليين بداية عادة جديدة.
- **تصميم البيئة أقوى من الإرادة**: إبعاد المشتتات عن مجال بصرك أكثر فاعلية من مقاومتها يومياً.

## خطة تطبيق لمدة 7 أيام
1. اختر عادة واحدة صغيرة لا تستغرق أكثر من دقيقتين يومياً.
2. حدد لها وقتاً ومكاناً ثابتين («بعد صلاة الفجر مباشرة في مكتبي»).
3. قيّم التزامك في نهاية الأسبوع وعدّل البيئة لإزالة أي عائق.`,
      en: `# Structured Book Summary: "Atomic Habits" by James Clear

## Core Thesis
Tiny, seemingly insignificant daily improvements (just 1% better each day) compound over time into remarkable long-term transformations.

> Key Insight: You do not rise to the level of your goals; you fall to the level of your systems.

## The Four Laws of Behavior Change
| Law | Core Principle | Daily Practical Example |
| --- | --- | --- |
| 1. Make It Obvious | Design your environment with clear cues | Place your book directly on your desk |
| 2. Make It Attractive | Pair a new habit with something you enjoy | Listen to a favorite podcast while walking |
| 3. Make It Easy | Use the 2-Minute Rule to lower friction | Read just two pages before sleep |
| 4. Make It Satisfying | Track visible progress & immediate rewards | Mark a daily streak checkmark |

## Key Takeaways
- **Identity-Based Habits**: Focus on becoming a reader rather than merely finishing 20 books.
- **Never Miss Twice**: Missing one day is an accident; missing two starts a new negative habit.
- **Environment Beats Willpower**: Removing friction for good habits outperforms relying on motivation alone.

## 7-Day Action Playbook
1. Choose one tiny habit that takes under 2 minutes to start.
2. Anchor it to an existing routine ("Right after my morning coffee, at my desk").
3. Review your streak after 7 days and adjust your environment to remove remaining friction.`
    }
  },
  {
    id: 'business',
    icon: './assets/icons/workflow-business.svg',
    defaultView: 'document',
    pastel: {
      bg: '#EBF9FB',
      border: '#BCEAF0',
      accent: '#0E7C86',
      badgeBg: '#D4F2F6'
    },
    exports: ['Word', 'PPTX', 'PDF'],
    title: {
      ar: 'خطط الأعمال ودراسة الجدوى',
      en: 'Business Plans & Feasibility'
    },
    subtitle: {
      ar: 'دراسات جدوى، تحليل SWOT، نماذج عمل تجارية وخطط نمو وتسويق تنفيذية',
      en: 'Feasibility studies, SWOT analysis, business models & growth plans'
    },
    ideaPlaceholder: {
      ar: 'مثال: دراسة جدوى وخطة عمل لإطلاق منصة تجارة إلكترونية للمنتجات اليدوية والتراثية...',
      en: 'e.g. Feasibility study and business plan for launching a curated artisan e-commerce platform...'
    },
    examples: {
      ar: [
        'دراسة جدوى لمشروع مقهى مختص ومساحة عمل مشتركة في مدينة حيوية',
        'خطة عمل 90 يوماً لإطلاق وكالة تسويق رقمي صغيرة بميزانية محدودة',
        'تحليل SWOT ونموذج عمل (Business Model Canvas) لمنصة تعليم إلكتروني'
      ],
      en: [
        'Feasibility study for a specialty coffee & co-working hub',
        '90-day lean launch plan for a boutique digital marketing agency',
        'SWOT analysis & Business Model Canvas for an online academy'
      ]
    },
    questions: [
      {
        id: 'bizDocType',
        label: { ar: 'نوع الخطة المطلوبة', en: 'Plan Type' },
        options: [
          { ar: 'دراسة جدوى شاملة', en: 'Feasibility Study' },
          { ar: 'خطة عمل للمستثمرين', en: 'Investor Business Plan' },
          { ar: 'نموذج عمل + SWOT', en: 'Business Canvas + SWOT' },
          { ar: 'خطة تسويق ونمو', en: 'Marketing & Growth Plan' }
        ]
      },
      {
        id: 'budgetScale',
        label: { ar: 'حجم المشروع والميزانية', en: 'Project Scale' },
        options: [
          { ar: 'مشروع فردي / ناشئ صغير', en: 'Solo / Lean Startup' },
          { ar: 'شركة صغيرة أو متوسطة', en: 'Small / Medium Business' },
          { ar: 'مبادرة مؤسسية كبرى', en: 'Enterprise Initiative' }
        ]
      },
      {
        id: 'market',
        label: { ar: 'السوق المستهدف', en: 'Target Market' },
        options: [
          { ar: 'محلي في مدينة أو دولة', en: 'Local / National' },
          { ar: 'إقليمي (العالم العربي)', en: 'Regional (MENA)' },
          { ar: 'عالمي أونلاين', en: 'Global Online' }
        ]
      },
      {
        id: 'horizon',
        label: { ar: 'الأفق الزمني للخطة', en: 'Planning Horizon' },
        options: [
          { ar: 'خطة إطلاق 90 يوماً', en: '90-Day Launch Plan' },
          { ar: 'خطة سنة كاملة', en: '12-Month Roadmap' },
          { ar: 'توقعات 3 سنوات', en: '3-Year Projection' }
        ]
      }
    ],
    demoResponse: {
      ar: `# دراسة جدوى وخطة عمل: مقهى مختص ومساحة عمل مشتركة

## الملخص التنفيذي
يهدف المشروع إلى تقديم مساحة عمل هادئة وحديثة تجمع بين القهوة المختصة عالية الجودة، الإنترنت فائق السرعة، وغرف الاجتماعات المرنة لرواد الأعمال والمستقلين والطلاب.

> الميزة التنافسية: اشتراكات يومية وشهرية مرنة تشمل مشروبات مختصة مع نظام حجز فوري لغرف الاجتماعات بدون تعقيد.

## تحليل SWOT المختصر
| المحور | أبرز النقاط |
| --- | --- |
| نقاط القوة | تصميم هادئ مريح، إنترنت فائق، موقع قريب من الجامعات والأعمال |
| نقاط الضعف | تكلفة تأسيس أولية متوسطة وارتفاع الإيجار في المواقع الحيوية |
| الفرص | نمو ثقافة العمل عن بُعد والعمل الحر واستضافة ورش العمل المسائية |
| التهديدات | منافسة المقاهي التقليدية وتقلب أسعار البن والمواد التشغيلية |

## المؤشرات المالية التقديرية (السنة الأولى)
- **متوسط الإنفاق اليومي للعميل**: 45 – 65 ريالاً / ما يعادل 12 – 17 دولاراً.
- **نقطة التعادل المتوقعة**: الشهر السادس إلى الثامن من التشغيل.
- **مصادر الدخل المتنوعة**: 55% مشروبات ومخبوزات، 30% اشتراكات مساحة العمل، 15% تأجير قاعات وورش عمل.

## خارطة التنفيذ خلال 90 يوماً
1. **الأيام 1–30**: اختيار الموقع، استكمال التراخيص، واعتماد التصميم الداخلي والهوية البصرية.
2. **الأيام 31–60**: التجهيز، التعاقد مع محمصة بن مختص، وتدريب فريق الباريستا والضيافة.
3. **الأيام 61–90**: إطلاق تجريبي (Soft Launch) لمدة أسبوعين، تفعيل عروض الاشتراكات، والافتتاح الرسمي.`,
      en: `# Feasibility Study & Business Plan: Specialty Coffee & Co-Working Hub

## Executive Summary
A modern hybrid space combining specialty coffee, ultra-fast fiber Wi-Fi, quiet focus zones, and on-demand meeting pods tailored for freelancers, founders, and university students.

> Competitive Edge: Flexible daily and monthly memberships bundling specialty drinks with instant meeting-room booking.

## Concise SWOT Analysis
| Dimension | Key Highlights |
| --- | --- |
| Strengths | Calm ergonomic design, reliable high-speed Wi-Fi, prime urban location |
| Weaknesses | Moderate upfront fit-out capex and prime commercial lease costs |
| Opportunities | Rapid rise of remote work, freelance creators, and evening workshops |
| Threats | Traditional cafés and fluctuating specialty coffee bean costs |

## Year-1 Financial Snapshot
- **Average Customer Spend**: \$12 – \$17 per visit.
- **Projected Break-Even**: Months 6 to 8 of operations.
- **Revenue Mix**: 55% specialty beverages & bakery, 30% workspace memberships, 15% event & meeting pod bookings.

## 90-Day Launch Roadmap
1. **Days 1–30**: Finalize site lease, permits, interior layout, and brand identity.
2. **Days 31–60**: Complete fit-out, partner with a local specialty roaster, and train baristas.
3. **Days 61–90**: Run a 2-week soft launch with founding-member perks, refine operations, and host grand opening.`
    }
  }
];

const PIPELINE_ORDER = [
  'research',
  'lectures',
  'presentations',
  'content',
  'business',
  'documents',
  'apps',
  'design'
];

WORKFLOWS.sort((a, b) => PIPELINE_ORDER.indexOf(a.id) - PIPELINE_ORDER.indexOf(b.id));

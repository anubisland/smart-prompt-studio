// Presentation replies shaped like real chat output: the wrapping, headings
// and quirks each model actually produces, not the clean demo format.

const AR_DECK_BODY = `# الذكاء الاصطناعي في التعليم الجامعي
رحلة من الفكرة إلى التطبيق داخل القاعة

***

**[layout: kpi]**
## أرقام تختصر المشهد
- 38% | من الطلاب يستخدمون أدوات الذكاء الاصطناعي أسبوعياً
- 1,200+ | ساعة تدريس وفّرتها الأتمتة في عام واحد
- <4 hrs | متوسط زمن إعداد مقرر كامل بالمساعدات الذكية
> ملاحظات المتحدث: ابدأ بالرقم الأول لأنه يلامس تجربة الحضور مباشرة.

***

**[layout: bullets]**
## أنواع الذكاء الاصطناعي
- الذكاء الضيق (Narrow AI) هو النوع المنتشر اليوم في التطبيقات التي نستخدمها يومياً مثل الترجمة الآلية والتوصيات وتصحيح الاختبارات القصيرة داخل منصات التعلم
- الذكاء العام (AGI) ما زال هدفاً بحثياً ولم يتحقق بعد رغم التقدم الكبير في النماذج اللغوية
- النماذج اللغوية الكبيرة (LLMs) مثل ChatGPT وGemini تفهم النص وتولده
> ملاحظات المتحدث: وضّح الفرق بأمثلة من حياة الطلاب.

***

[LAYOUT: TIMELINE]
## خارطة التطبيق
- الفصل الأول: تجربة محدودة في مقرر واحد مع قياس رضا الطلاب وأعضاء هيئة التدريس بدقة
- الفصل الثاني: توسيع التجربة إلى ثلاثة أقسام أكاديمية وتدريب المحاضرين على كتابة الأوامر
- العام الثاني: اعتماد سياسة جامعية واضحة للاستخدام المسؤول وربطها بلوائح النزاهة الأكاديمية
- العام الثالث: تعميم التجربة وقياس الأثر على نتائج التعلم
> ملاحظات المتحدث: اربط كل مرحلة بمؤشر نجاح.

***

[LAYOUT: TWO_COL]
## الفرص والمخاطر
### الفرص
- تعلم مخصص لكل طالب حسب سرعته ومستواه واهتماماته مع تغذية راجعة فورية ومستمرة
- تخفيف العبء الإداري عن المحاضر
### المخاطر
- الاعتماد المفرط على الإجابات الجاهزة وضعف مهارات التفكير النقدي لدى بعض الطلاب على المدى الطويل
- مخاوف الخصوصية وحماية بيانات الطلاب
> ملاحظات المتحدث: لا تهوّن من المخاطر.

***

[LAYOUT: CLOSING]
## الخطوة التالية
- ابدأوا بمقرر واحد هذا الفصل وقيسوا النتائج قبل التوسع في بقية الأقسام والكليات
- شاركونا التجربة
> ملاحظات المتحدث: اختم بدعوة واضحة.`;

export const PRESENTATION_FIXTURES = [
  {
    name: 'chatgpt-ar-fenced-decorated',
    workflowId: 'presentations',
    raw: `بالتأكيد! إليك العرض التقديمي كاملاً بالتنسيق المطلوب:\n\n\`\`\`markdown\n${AR_DECK_BODY}\n\`\`\`\n\nهل تريد أن أضيف شرائح أخرى أو أعدّل الأسلوب؟`,
    expect: {
      title: 'الذكاء الاصطناعي في التعليم الجامعي',
      slides: 6,
      contains: ['1,200+', 'Narrow AI', '<4 hrs', 'شاركونا التجربة']
    }
  },
  {
    name: 'deepseek-ar-think-block',
    workflowId: 'presentations',
    raw: `<think>\nالمستخدم يريد عرضاً عن الذكاء الاصطناعي في التعليم. سأبدأ بغلاف ثم أرقام ثم أنواع.\nيجب أن أتذكر وسوم التخطيط.\n</think>\n\n${AR_DECK_BODY.replace(/\*\*\*/g, '---')}`,
    expect: {
      title: 'الذكاء الاصطناعي في التعليم الجامعي',
      slides: 6,
      contains: ['38%', 'AGI'],
      absent: ['think', 'سأبدأ بغلاف']
    }
  },
  {
    name: 'gemini-en-bold-slide-headings',
    workflowId: 'presentations',
    raw: `Of course! Here is a presentation outline on remote work productivity.

**Slide 1: Remote Work That Works**
*Building focused, connected distributed teams*

**Slide 2: The Numbers**
*   **62%** | of employees prefer hybrid schedules
*   **1,200+** | companies surveyed across 14 countries
*   **<4 hrs** | average weekly time lost to unclear meetings
*Speaker Notes:* Pause after the first number and let it land.

**Slide 3: What Slows Teams Down**
*   Meetings without an agenda or a clear owner, which drain the calendar and leave decisions unmade for another week
*   Tools that do not talk to each other
*   Time zones handled by accident instead of by design
*Speaker Notes:* Ask the audience which one they feel most.

**Slide 4: Three Habits to Adopt**
*   Write first, meet second
*   Default to async updates
*   Protect two deep-work blocks per day
*Speaker Notes:* Give one example for each habit.

**Slide 5: Next Steps**
*   Pick one habit and pilot it for two weeks
*   Measure meeting hours before and after
*Speaker Notes:* End with the pilot invitation.

I hope this helps! Let me know if you'd like me to adjust the tone or add more slides.`,
    expect: {
      title: 'Remote Work That Works',
      slides: 5,
      contains: ['62%', 'Protect two deep-work blocks per day', 'Measure meeting hours before and after'],
      absent: ['Of course', 'I hope this helps']
    }
  },
  {
    name: 'gemini-ar-bold-slide-headings',
    workflowId: 'presentations',
    raw: `بالطبع، إليك هيكل العرض:

**الشريحة 1: التحول الرقمي في المنشآت الصغيرة**
خطوات عملية بميزانية محدودة

**الشريحة 2: لماذا الآن؟**
- 70% من العملاء يبحثون عن المتجر عبر الإنترنت قبل زيارته
- تكلفة الأدوات السحابية انخفضت بشكل كبير خلال السنوات الأخيرة
- المنافسون بدأوا بالفعل
ملاحظات المتحدث: ابدأ بقصة عميل حقيقي.

**الشريحة 3: الأدوات الأساسية**
- نظام نقاط بيع سحابي (Cloud POS)
- متجر إلكتروني بسيط
- حسابات تواصل اجتماعي نشطة
ملاحظات المتحدث: اعرض مثالاً لكل أداة.

**الشريحة 4: خطة التسعين يوماً**
- الشهر الأول: الأساسيات
- الشهر الثاني: التسويق
- الشهر الثالث: القياس والتحسين
ملاحظات المتحدث: وزّع المسؤوليات.

**الشريحة 5: الخلاصة**
- ابدأ صغيراً وقِس كل خطوة
ملاحظات المتحدث: اختم بسؤال للجمهور.`,
    expect: {
      title: 'التحول الرقمي في المنشآت الصغيرة',
      slides: 5,
      contains: ['Cloud POS', 'الشهر الثالث: القياس والتحسين', 'ابدأ صغيراً'],
      absent: ['بالطبع']
    }
  },
  {
    name: 'claude-en-long-paragraph-bullets',
    workflowId: 'presentations',
    raw: `# Building a Data-Driven Culture in Mid-Sized Companies Without Hiring an Army of Analysts
A practical roadmap for leadership teams that want decisions grounded in evidence rather than opinion

---

[LAYOUT: KPI]
## Where We Stand Today
- 38% | of managers say they trust the numbers in their weekly reports enough to act on them without asking for a second source
- 1,200+ | spreadsheets circulating between departments, many of them with conflicting definitions of revenue and churn
- <4 hrs | average time it takes to answer a simple question about last month's sales by region
> Speaker notes: These numbers come from our internal survey.

---

[LAYOUT: TIMELINE]
## The Rollout
- Quarter one: agree on a single definition for each of the twenty metrics that leadership reviews every week, and publish them in a shared glossary
- Quarter two: connect the finance, sales and operations systems to one warehouse so every dashboard reads from the same tables instead of exported files
- Quarter three: train one data champion in every team, with two hours a week protected for building and reviewing reports with their colleagues
- Quarter four: retire the old spreadsheets, measure decision speed again, and compare it with the baseline we captured at the start of the year
> Speaker notes: Stress that each quarter has one owner.

---

[LAYOUT: TWO_COL]
## Build or Buy
### Build in-house
- Full control over the data model and the definitions, which matters when our pricing logic is unusual and changes every quarter with new bundles
- Higher upfront cost and a longer path to the first useful dashboard, because we need to hire or train engineers before anything ships
- Risk that the project depends on one or two people who understand the pipeline
### Buy a platform
- Faster start with ready connectors for the systems we already use, so the first dashboards can be live within weeks rather than months
- Licence fees grow with the number of users, and some advanced features sit behind enterprise tiers that we would need to negotiate
- Less flexibility when our definitions do not match the vendor's assumptions
> Speaker notes: Recommend a hybrid.

---

[LAYOUT: CLOSING]
## What We Ask of You Today
- Approve the metric glossary as the single source of truth for every leadership review starting next month, and ask your teams to use it in every report
- Nominate one data champion per team by the end of this week so training can begin on schedule
- Protect two hours a week for those champions, and treat that time as seriously as any customer meeting on the calendar
> Speaker notes: Close with the three asks.`,
    expect: {
      title: 'Building a Data-Driven Culture in Mid-Sized Companies Without Hiring an Army of Analysts',
      slides: 5,
      contains: ['1,200+', 'Quarter four', 'Less flexibility', 'Protect two hours a week']
    }
  }
];

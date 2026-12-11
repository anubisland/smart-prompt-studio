// Document-style replies (every workflow except presentations) as models
// really send them: chatty wrappers, Quran quotes, ragged tables, KPI pipes,
// several prompt variants, and a DeepSeek reasoning block.

export const DOCUMENT_FIXTURES = [
  {
    name: 'claude-ar-lecture-quran',
    workflowId: 'lectures',
    raw: `إليك المحاضرة المطلوبة مرتبة وفق الهيكل:

# أخلاقيات العلم في الحضارة الإسلامية
محاضرة تمهيدية لطلاب السنة الأولى

## أهداف المحاضرة
- أن يشرح الطالب مكانة العلم في القرآن الكريم والسنة النبوية
- أن يميّز بين المنهج التجريبي (Empirical Method) والمنهج النقلي
- أن يربط بين الأخلاق والبحث العلمي المعاصر

## مكانة العلم
قال تعالى: ﴿ اقْرَأْ بِاسْمِ رَبِّكَ الَّذِي خَلَقَ ﴾ [العلق: 1]، وهي أول آية نزلت، وفيها دعوة صريحة إلى القراءة والتعلم.
> ﴿ قُلْ هَلْ يَسْتَوِي الَّذِينَ يَعْلَمُونَ وَالَّذِينَ لَا يَعْلَمُونَ ﴾ [الزمر: 9]

## نماذج من العلماء
1. ابن الهيثم (Ibn al-Haytham) ورائد المنهج التجريبي في البصريات
2. الخوارزمي وأساس علم الجبر (Algebra)
3. ابن سينا وكتاب القانون في الطب

## أسئلة للنقاش
- كيف نوازن بين حرية البحث ومسؤوليته؟
- ما الذي يمكن أن نتعلمه من منهج ابن الهيثم اليوم؟

## خلاصة
العلم في الحضارة الإسلامية لم ينفصل عن الأخلاق، وهذا درس صالح لكل عصر.

أتمنى أن تكون المحاضرة مفيدة!`,
    expect: {
      title: 'أخلاقيات العلم في الحضارة الإسلامية',
      sections: 5,
      contains: ['﴿ اقْرَأْ بِاسْمِ رَبِّكَ الَّذِي خَلَقَ ﴾ [العلق: 1]', 'Ibn al-Haytham', '[الزمر: 9]'],
      absent: ['إليك المحاضرة', 'أتمنى أن']
    }
  },
  {
    name: 'chatgpt-en-research-ragged-table',
    workflowId: 'research',
    raw: `Sure! Here's a structured summary of the book.

# Atomic Habits — Book Summary
*James Clear, 2018*

## Core Idea
Small habits compound. A 1% improvement every day is about 37 times better after a year, which is why the system matters more than the goal.

## Key Concepts
| Concept | What it means | Example
|---|---|
| Habit loop | Cue, craving, response, reward | Phone buzz → check |
| Identity-based habits | Change who you are, not just what you do |
| Two-minute rule | Start with a version that takes under two minutes | Read one page | Extra cell |

## The Four Laws
1. Make it obvious
2. Make it attractive
3. Make it easy
4. Make it satisfying

## Critique
The book repackages known research, but its framing is practical and memorable for a general audience.

## Takeaways
- Design the environment before relying on willpower
- Track streaks, but never miss twice

Would you like a one-page version too?`,
    expect: {
      title: 'Atomic Habits — Book Summary',
      sections: 5,
      contains: ['Identity-based habits', 'Read one page', 'Extra cell', 'never miss twice'],
      absent: ['Sure!', 'Would you like']
    }
  },
  {
    name: 'gemini-ar-business-kpi-pipes',
    workflowId: 'business',
    raw: `بالتأكيد! إليك دراسة الجدوى المختصرة:

# دراسة جدوى: مقهى مختص في حي سكني

## الملخص التنفيذي
مقهى مختص بمساحة 80 متراً مربعاً يستهدف الموظفين والطلاب، مع نقطة تعادل متوقعة خلال 14 شهراً.

## المؤشرات الرئيسية
- 38% | هامش الربح الإجمالي المتوقع
- 1,200+ | زائر شهرياً في الشهر السادس
- <4 hrs | زمن التحضير اليومي قبل الافتتاح
- $85,000 | إجمالي الاستثمار الأولي

## التكاليف
| البند | التكلفة (ريال) | ملاحظات |
|---|---|---|
| التجهيزات | 180,000 | تشمل آلة الإسبريسو (Espresso Machine) |
| الإيجار السنوي | 96,000 |
| رأس المال العامل | 45,000 | يكفي ستة أشهر |

## المخاطر
- المنافسة من السلاسل الكبرى (Chains)
- تقلب أسعار البن عالمياً

## التوصية
المشروع مجدٍ بشرط تأمين موقع قريب من المكاتب.

لا تتردد في طلب أي تعديل!`,
    expect: {
      title: 'دراسة جدوى: مقهى مختص في حي سكني',
      sections: 5,
      contains: ['1,200+', '$85,000', 'Espresso Machine', '96,000'],
      absent: ['لا تتردد']
    }
  },
  {
    name: 'deepseek-en-apps-think',
    workflowId: 'apps',
    raw: `<think>
The user wants an app spec. I should include a feature table and a data model.
Let me structure it with clear sections.
First the problem, then a feature table with priorities, then a JSON data model,
then metrics and a roadmap. The user is a student founder, so keep the scope small.
I should avoid over-engineering: no backend in v1, local storage only. Maybe mention
IndexedDB. Retention is the key metric for habit apps, so put a number on it. The
cold start matters on cheap Android phones, which most students use. Okay, writing.
</think>

# FocusFlow — Product Spec
A habit tracker for students who study in short sprints.

## Problem
Students lose track of study time and abandon planners within two weeks, mostly because the planners need too much manual entry.

## Core Features
| Feature | Priority | Notes |
|---|---|---|
| Pomodoro timer | P0 | 25/5 default, configurable |
| Streak tracking | P0 | Never miss twice |
| Offline sync | P1 | IndexedDB first |

## Data Model
\`\`\`json
{ "session": { "id": "uuid", "minutes": 25, "subject": "Math" } }
\`\`\`

## Success Metrics
- 40% weekly retention after month one
- <2s cold start on mid-range Android phones

## Roadmap
- v1: timer and streaks
- v2: shared study rooms`,
    expect: {
      title: 'FocusFlow — Product Spec',
      sections: 5,
      contains: ['IndexedDB first', '"minutes": 25', '<2s cold start'],
      absent: ['The user wants', 'over-engineering', 'think>']
    }
  },
  {
    name: 'chatgpt-en-documents-plain',
    workflowId: 'documents',
    raw: `Absolutely — here is the policy document.

---

# Remote Work Policy
Effective 1 January 2027

## Purpose
This policy sets clear expectations for employees who work away from the office, so that teams stay productive and connected.

## Eligibility
- Full-time employees after a 3-month probation
- Roles approved by the department head

## Working Hours
Core hours are 10:00–15:00 local time. Outside core hours, employees may plan their own schedule.

## Equipment and Security
- The company provides a laptop and a VPN account
- Personal devices must not store client data

## Review
This policy is reviewed every 12 months by HR.

---

Let me know if you want a version in Arabic as well.`,
    expect: {
      title: 'Remote Work Policy',
      sections: 5,
      contains: ['10:00–15:00', 'VPN account', 'every 12 months'],
      absent: ['Absolutely', 'Let me know']
    }
  },
  {
    name: 'gemini-ar-content-plan',
    workflowId: 'content',
    raw: `بالطبع! إليك خطة المحتوى:

# خطة محتوى شهرية لمتجر عطور
لشهر رمضان على إنستغرام وتيك توك (TikTok)

## الجمهور المستهدف
نساء ورجال بين 22 و40 عاماً يبحثون عن هدايا فاخرة بسعر معقول.

## الأعمدة الرئيسية
- قصص المكونات: العود، المسك، الورد الطائفي
- خلف الكواليس (Behind the Scenes) في المعمل
- هدايا العيد

## جدول النشر
| الأسبوع | الفكرة | المنصة |
|---|---|---|
| 1 | قصة العود الكمبودي | إنستغرام |
| 2 | تحدي "عطرك المفضل" | تيك توك |
| 3 | دليل الهدايا | الاثنتان |

## مؤشرات الأداء
- 25% | زيادة في التفاعل
- 3,000+ | متابع جديد

## نصائح التنفيذ
انشر في المساء بعد الإفطار حيث يرتفع التفاعل.

***

إذا أردت يمكنني كتابة التعليقات (Captions) لكل منشور.`,
    expect: {
      title: 'خطة محتوى شهرية لمتجر عطور',
      sections: 5,
      contains: ['Behind the Scenes', '3,000+', 'تحدي "عطرك المفضل"'],
      absent: ['بالطبع!', 'إذا أردت']
    }
  },
  {
    name: 'chatgpt-ar-design-many-prompts',
    workflowId: 'design',
    raw: `رائع! إليك التوجيه الفني مع عدة خيارات:

# التوجيه الفني: شعار مخبز تراثي

## الفكرة
شعار دافئ يجمع بين الخط العربي وشكل رغيف التنور.

## لوحة الألوان
- بني محمص \`#6B3E1F\`
- ذهبي القمح \`#E0B354\`
- كريمي \`#FFF4E0\`
- أخضر زيتوني \`#5A6B2F\`

## البرومبت الموصى به
\`\`\`prompt
Minimal heritage bakery logo, Arabic calligraphy wrapped around a round tannour loaf, warm brown and wheat gold, flat vector, white background
\`\`\`

## خيارات بديلة
**الخيار 2:**
\`\`\`prompt
Vintage stamp-style bakery emblem with Arabic lettering, olive green border
\`\`\`
**الخيار 3:**
\`\`\`prompt
Modern geometric wheat icon with Kufic text, cream background
\`\`\`

## طريقة الاستخدام
الصق البرومبت الموصى به في أداة توليد الصور، واطلب صورة واحدة بمقاس 1024×1024.`,
    expect: {
      title: 'التوجيه الفني: شعار مخبز تراثي',
      sections: 4,
      contains: ['#E0B354', 'tannour loaf', 'Kufic text']
    }
  }
];

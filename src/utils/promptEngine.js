export function buildSmartPrompt({ workflow, idea, answers, outputLang, uiLang }) {
  const isAr = outputLang === 'ar' || (outputLang === 'both' && uiLang === 'ar');
  const langLabelAr =
    outputLang === 'ar'
      ? 'العربية الفصحى السليمة والواضحة'
      : outputLang === 'en'
        ? 'الإنجليزية الاحترافية (Professional English)'
        : 'ثنائي اللغة (العربية الفصحى أولاً متبوعة بالإنجليزية لكل قسم)';

  const langLabelEn =
    outputLang === 'ar'
      ? 'Clear, eloquent Modern Standard Arabic'
      : outputLang === 'en'
        ? 'Clear, polished Professional English'
        : 'Bilingual (English and Arabic side-by-side or section-by-section)';

  const answersSummary = workflow.questions
    .map((q) => {
      const selected = answers[q.id];
      if (!selected) return null;
      const qLabel = isAr ? q.label.ar : q.label.en;
      return `- ${qLabel}: ${selected}`;
    })
    .filter(Boolean)
    .join('\n');

  const formatRulesAr = {
    lectures: `التنسيق المطلوب بدقة (Markdown نظيف):
- ابدأ بعنوان رئيسي واحد بصيغة (# العنوان).
- أضف جدولاً صغيراً باسم «## بطاقة المحاضرة» يتضمن الفئة والمدة والأسلوب.
- أضف قسم «## الأهداف التعليمية» بنقاط واضحة.
- قسّم المحتوى إلى محاور منظمة بعناوين (## المحور...) مع أمثلة عملية واقتباس مميز (> قاعدة ذهبية...).
- اختم بـ «## نشاط تفاعلي» و«## أسئلة التقويم السريع».`,
    presentations: `التنسيق المطلوب بدقة ليتم تحويله تلقائياً إلى شرائح PowerPoint:
- ابدأ بالشريحة الأولى (شريحة العنوان): عنوان رئيسي (# العنوان) وسطر فرعي مختصر.
- افصل بين كل شريحة وأخرى بسطر يحتوي على (---) فقط.
- تبدأ كل شريحة بعنوان (## عنوان الشريحة) متبوعاً بـ 3 إلى 5 نقاط مركّزة وقصيرة (- نقطة).
- في نهاية كل شريحة، أضف سطراً يبدأ بـ (> ملاحظات المتحدث: ...) يحتوي على نص الإلقاء المختصر.`,
    design: `التنسيق المطلوب بدقة (توجيه فني + برومبتات جاهزة):
- ابدأ بعنوان رئيسي (# التوجيه الفني: ...).
- أضف قسم «## الرؤية البصرية» يشرح الفكرة والتكوين والإضاءة.
- أضف قسم «## لوحة الألوان المقترحة» وفيه 4-5 ألوان مع كود Hex صريح لكل لون مثل (#0B1B3B).
- أضف قسمين لبرومبتات توليد الصور بالإنجليزية داخل كتل كود (\`\`\`prompt ... \`\`\`) مفصّلة وجاهزة للنسخ مباشرة في Midjourney أو Gemini أو DALL-E.
- اختم بقسم «## إرشادات التنفيذ».`,
    apps: `التنسيق المطلوب بدقة (وثيقة تخطيط تطبيق احترافية):
- ابدأ بعنوان رئيسي (# وثيقة تخطيط تطبيق: ...).
- أضف «## ملخص المنتج» و«## الميزات الأساسية للنسخة الأولية (MVP)» بنقاط واضحة.
- أضف جدولاً بعنوان «## البنية التقنية المقترحة» (الطبقة | التقنية | السبب).
- أضف «## رحلة المستخدم الأساسية» و«## خارطة الإطلاق» بخطوات مرقّمة.`,
    documents: `التنسيق المطلوب بدقة (وثيقة رسمية جاهزة للتصدير كـ Word وPDF):
- ابدأ بعنوان رئيسي (# عنوان الوثيقة).
- أضف الترويسة المناسبة (التاريخ، الجهة، الموضوع أو البيانات الأساسية).
- قسّم المحتوى إلى فقرات وعناوين فرعية (##) واضحة ومنظمة مع جدول ملخص عند الحاجة.
- اختم بخاتمة مهنية قوية وخلاصة أو خطوة قادمة واضحة.`,
    content: `التنسيق المطلوب بدقة (حزمة محتوى جاهزة للنشر):
- ابدأ بعنوان رئيسي (# حزمة محتوى: ...).
- قسّم المخرجات بعناوين (##) تشمل: الخطّاف (Hook)، النص أو السكريبت المقسّم زمنياً، الدعوة لاتخاذ إجراء (CTA)، ووسوم مقترحة.
- اجعل العبارات جذابة، مختصرة، ومباشرة بدون حشو.`,
    research: `التنسيق المطلوب بدقة (مستند معرفي وبحثي منظم):
- ابدأ بعنوان رئيسي (# عنوان البحث أو الملخص).
- أضف «## الفكرة المحورية» واقتباساً بارزاً (> الفكرة الذهبية: ...).
- أضف جدولاً مقارناً أو تلخيصياً (| العمود 1 | العمود 2 | العمود 3 |).
- أضف «## أهم الدروس والنتائج المستخلصة» و«## خطة تطبيق أو توصيات عملية».`,
    business: `التنسيق المطلوب بدقة (خطة عمل ودراسة جدوى احترافية):
- ابدأ بعنوان رئيسي (# خطة عمل ودراسة جدوى: ...).
- أضف «## الملخص التنفيذي» واقتباساً للقيمة التنافسية (> الميزة التنافسية: ...).
- أضف جدولاً لـ «## تحليل SWOT» أو «## التقديرات المالية والمؤشرات الأساسية».
- أضف «## خطة التسويق والنمو» و«## خارطة التنفيذ خلال 90 يوماً» بخطوات مرقّمة.`
  };

  const formatRulesEn = {
    lectures: `Required Output Structure (Clean Markdown):
- Start with one main title (# Title).
- Include a compact metadata table under "## Session Overview".
- Include "## Learning Objectives" as crisp bullets.
- Organize into clear sections (## Section...) with practical examples and one callout (> Golden Rule: ...).
- End with "## Interactive Activity" and "## Quick Assessment Questions".`,
    presentations: `Required Output Structure (for automatic PowerPoint slide conversion):
- Start with Slide 1 (Title Slide): one main heading (# Presentation Title) and a concise subtitle line.
- Separate EVERY slide with a standalone horizontal rule (---).
- Each slide must start with (## Slide Title) followed by 3 to 5 concise bullet points (- point).
- End each slide with (> Speaker Notes: ...) containing brief talking points.`,
    design: `Required Output Structure (Art Direction + Ready Prompts):
- Start with (# Art Direction Brief: ...).
- Include "## Visual Concept" describing composition, materials, and lighting.
- Include "## Recommended Color Palette" with 4–5 colors including explicit Hex codes (e.g. #0B1B3B).
- Provide two detailed, ready-to-paste image generation prompts inside fenced code blocks (\`\`\`prompt ... \`\`\`).
- End with "## Production Guidelines".`,
    apps: `Required Output Structure (Professional App Blueprint):
- Start with (# Product Blueprint: ...).
- Include "## Product Summary" and "## Core MVP Features" as concise bullets.
- Include a Markdown table under "## Recommended Tech Stack" (Layer | Technology | Rationale).
- Include "## Core User Flow" and a numbered "## Launch Roadmap".`,
    documents: `Required Output Structure (Formal Word/PDF-Ready Document):
- Start with (# Document Title).
- Include clean header metadata (Date, Recipient, Subject or Contact Summary).
- Structure with clear (##) sections, crisp paragraphs, bullets, and a summary table if helpful.
- Close with a polished sign-off and clear next steps.`,
    content: `Required Output Structure (Ready-to-Publish Content Pack):
- Start with (# Content Pack: ...).
- Organize with (##) sections including: Attention Hook, Body/Script (with timestamps for video), Call to Action (CTA), and suggested hashtags.
- Keep copy punchy, natural, and high-value.`,
    research: `Required Output Structure (Rigorous Knowledge Brief):
- Start with (# Research / Book Summary Title).
- Include "## Core Thesis" and a highlighted takeaway (> Key Insight: ...).
- Include a structured Markdown comparison or framework table.
- Include "## Key Takeaways" and a numbered "## Action Playbook / Recommendations".`,
    business: `Required Output Structure (Executive Business Plan & Feasibility Study):
- Start with (# Business Plan & Feasibility Study: ...).
- Include "## Executive Summary" and a highlighted value proposition (> Competitive Edge: ...).
- Include a structured Markdown table for "## SWOT Analysis" or "## Financial Projections & KPIs".
- Include "## Go-To-Market Strategy" and a numbered "## 90-Day Execution Roadmap".`
  };

  if (isAr) {
    return `أنت خبير استشاري محترف متخصص في «${workflow.title.ar}».

المهمة المطلوبة:
${idea.trim()}

المحددات والتفضيلات المختارة:
${answersSummary || '- جودة احترافية متوازنة'}
- لغة المخرج: ${langLabelAr}

${formatRulesAr[workflow.id] || formatRulesAr.lectures}

ملاحظات مهمة للجودة:
- ابدأ بالمحتوى مباشرة دون مقدمات روتينية مثل «بالتأكيد! إليك...».
- استخدم لغة دقيقة، غنية بالقيمة العملية، وخالية من التكرار والحشو.
- التزم بهيكل Markdown النظيف أعلاه ليتم تحويله وتصديره فوراً بصيغة احترافية.`;
  }

  return `You are a senior specialist in "${workflow.title.en}".

Core Task / Topic:
${idea.trim()}

Selected Preferences & Constraints:
${answersSummary || '- Balanced executive quality'}
- Output Language: ${langLabelEn}

${formatRulesEn[workflow.id] || formatRulesEn.lectures}

Quality Rules:
- Start directly with the "#" title without conversational filler like "Sure! Here is...".
- Be specific, insightful, and practical—avoid generic fluff.
- Follow the clean Markdown structure above strictly so it converts cleanly into Word, PowerPoint, PDF, and visual exports.`;
}

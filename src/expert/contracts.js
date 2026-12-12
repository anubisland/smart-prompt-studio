// One-line reminders of each workflow's output contract, for prompts that are
// built after the first reply (merge). The full contract lives in the skill
// prompts in src/skills/skillRegistry.js; this only keeps the merge honest.
export const OUTPUT_CONTRACTS = {
  presentations: { ar: 'كل شريحة تبدأ بوسم [LAYOUT: ...] في سطر مستقل ثم عنوان ##، وملاحظات المتحدث في أسطر تبدأ بـ >.', en: 'Every slide starts with a [LAYOUT: ...] tag on its own line, then a ## title; speaker notes on lines starting with >.' },
  lectures: { ar: 'عناوين ## للأقسام، الأهداف والتقويم في قوائم، والجدول الزمني جدول Markdown بالدقائق.', en: '## headings for sections, objectives and assessment as lists, the agenda as a Markdown table in minutes.' },
  research: { ar: 'عناوين ## للأقسام وجداول Markdown للمقارنات.', en: '## headings for sections and Markdown tables for comparisons.' },
  business: { ar: 'عناوين ## للأقسام، والأرقام المالية في جداول Markdown.', en: '## headings for sections, financial figures in Markdown tables.' },
  documents: { ar: 'وثيقة واحدة جاهزة بعناوين ## حيث يلزم، دون شرح خارجها.', en: 'One ready document with ## headings where needed and no commentary outside it.' },
  apps: { ar: 'عناوين ## للأقسام، وقوائم للمزايا، وجدول Markdown للتقنيات.', en: '## headings for sections, lists for features, a Markdown table for the stack.' },
  design: { ar: 'أكواد Hex صريحة، وكتلة ```prompt واحدة فقط تنتهي بسطر Avoid:.', en: 'Explicit Hex codes and exactly one ```prompt block ending with an Avoid: line.' },
  content: { ar: 'عناوين ## لكل جزء من الحزمة، والوسوم تبدأ بـ #.', en: '## headings for each part of the pack; hashtags start with #.' }
};

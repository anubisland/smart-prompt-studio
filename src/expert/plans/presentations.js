// Presentation plan: a slide-by-slide storyline sized to the requested count
// and shaped by the goal (pitch, teaching, report, product), so every deck
// opens with "why", proves it with numbers and ends with one clear ask.
import { optionIndex, section, tr } from '../answers';

// [count, acceptable range] per slidesCount option.
const COUNTS = [[6, [5, 8]], [9, [8, 11]], [12, [11, 14]]];

// Middle slides by purpose option index, picked in order as many as fit.
// Each carries its own job on the slide (a generic "one message + proof" for
// every slide read as boilerplate, not expertise).
const MIDDLE = [
  [
    ['الحل المقترح', 'The solution', 'كيف يحل المنتج الألم المذكور، في جملة ثم صورة أو مخطط', 'How the product removes the pain: one sentence, then a visual'],
    ['نموذج العمل والإيرادات', 'Business model & revenue', 'من يدفع، وكم، وكيف يتكرر الدخل', 'Who pays, how much, and how revenue repeats'],
    ['الميزة التنافسية', 'Competitive edge', 'مقارنة مختصرة بالبدائل وسبب صعوبة تقليدنا', 'A short comparison with alternatives and why we are hard to copy'],
    ['الفريق', 'Team', 'الخبرات التي تثبت قدرتنا على التنفيذ، لا قائمة أسماء', 'Experience that proves we can execute, not a list of names'],
    ['المطلوب من المستثمر', 'The ask', 'المبلغ، ونسبة الملكية، وفيمَ سيُنفق بالأرقام', 'The amount, the stake, and what it funds, in numbers'],
    ['المخاطر وكيف نديرها', 'Risks & mitigation', 'أكبر خطرين وخطة التعامل مع كل منهما', 'The two biggest risks and the plan for each'],
    ['دراسة حالة', 'Case study', 'عميل حقيقي: قبل وبعد بالأرقام', 'A real customer: before and after, in numbers']
  ],
  [
    ['أهداف التعلّم', 'Learning objectives', '3 أهداف بأفعال قابلة للقياس', '3 objectives with measurable verbs'],
    ['المفهوم الأول بمثال', 'Concept 1 with an example', 'تعريف قصير + مثال من حياة المتعلم', 'A short definition + an example from the learner’s life'],
    ['المفهوم الثاني بمثال', 'Concept 2 with an example', 'تعريف قصير + مثال يبني على الأول', 'A short definition + an example building on the first'],
    ['المفهوم الثالث بمثال', 'Concept 3 with an example', 'تعريف قصير + تطبيق عملي', 'A short definition + a practical application'],
    ['تمرين تطبيقي', 'Practice exercise', 'مهمة يؤديها الحضور خلال دقائق مع النتيجة المتوقعة', 'A task the audience does in minutes, with the expected result'],
    ['أخطاء شائعة', 'Common mistakes', 'خطآن شائعان وكيف نتجنبهما', 'Two common mistakes and how to avoid them'],
    ['سؤال مراجعة', 'Review question', 'سؤال يقيس هدفاً واحداً مع إجابته', 'One question that checks one objective, with its answer']
  ],
  [
    ['الملخص التنفيذي', 'Executive summary', 'الخلاصة والقرار المطلوب في ثلاث نقاط', 'The bottom line and the decision needed, in three points'],
    ['النتائج مقابل المستهدف', 'Results vs targets', 'جدول المؤشرات: المستهدف، المتحقق، الفرق', 'KPI table: target, actual, gap'],
    ['ما نجح وما تعثّر', 'What worked, what did not', 'سببان للنجاح وسببان للتعثر', 'Two reasons for success, two for setbacks'],
    ['التوصيات', 'Recommendations', '3 توصيات مرتبة بالأولوية والأثر', '3 recommendations ranked by priority and impact'],
    ['الموارد المطلوبة', 'Resources needed', 'الميزانية والأشخاص والمدة', 'Budget, people and time'],
    ['المخاطر', 'Risks', 'المخاطر الرئيسية مع مالك كل خطر', 'Key risks, each with an owner'],
    ['قرارات مطلوبة', 'Decisions needed', 'القرارات بصيغة «نعم/لا» مع موعدها', 'Decisions as yes/no questions with a deadline']
  ],
  [
    ['المنتج في جملة', 'The product in one line', 'لمن، وما المشكلة، وما الوعد', 'For whom, which problem, what promise'],
    ['كيف يعمل', 'How it works', '3 خطوات من البداية حتى النتيجة', '3 steps from start to result'],
    ['المزايا الرئيسية', 'Key features', '3 مزايا، كل ميزة بفائدتها للعميل', '3 features, each with its customer benefit'],
    ['قصة عميل', 'Customer story', 'موقف حقيقي ونتيجة بالأرقام', 'A real situation and a result in numbers'],
    ['الأسعار والباقات', 'Pricing & plans', 'الباقات وما يناسب كل فئة', 'Plans and who each one suits'],
    ['مقارنة بالبدائل', 'Versus alternatives', 'جدول مقارنة صادق بثلاثة معايير', 'An honest comparison table on three criteria'],
    ['الأسئلة الشائعة', 'FAQ', 'أهم 3 اعتراضات وإجاباتها', 'The top 3 objections and their answers']
  ]
];

export function slideTarget(answers = {}, sourceAnalysis) {
  const idx = optionIndex('presentations', 'slidesCount', answers.slidesCount);
  if (idx >= 0) return { count: COUNTS[idx][0], range: COUNTS[idx][1] };
  const n = sourceAnalysis?.suggestedSlides || 8;
  return { count: n, range: [Math.max(3, n - 1), n + 2], assumed: !sourceAnalysis?.suggestedSlides };
}

function storyline(count, purpose, t) {
  const pool = MIDDLE[Math.max(0, purpose)];
  const middleCount = Math.max(0, count - 5);
  const middle = Array.from({ length: middleCount }, (_, i) =>
    pool[i] || [`محور إضافي ${i + 1}`, `Extra point ${i + 1}`, 'رسالة واحدة في العنوان + دليل يدعمها', 'One message in the title + supporting proof']
  );
  return [
    [t('الغلاف', 'Cover'), t('عنوان يحمل الوعد + سطر فرعي', 'Title that states the promise + subtitle')],
    [t('المشكلة / لماذا الآن', 'Problem / why now'), t('ألم حقيقي يعرفه الجمهور', 'A real pain the audience recognises')],
    [t('الدليل بالأرقام', 'Evidence in numbers'), t('2–3 مؤشرات رقمية (KPI) مع مصدرها', '2–3 KPIs with their source')],
    ...middle.map(([ar, en, pAr, pEn]) => [t(ar, en), t(pAr, pEn)]),
    [t('خارطة الطريق', 'Roadmap / timeline'), t('مراحل بتواريخ أو مدد', 'Phases with dates or durations')],
    [t('الختام والدعوة للإجراء', 'Closing & call to action'), t('طلب واحد محدد قابل للتنفيذ', 'One specific, doable ask')]
  ].slice(0, Math.max(count, 3));
}

export function buildPresentationsPlan({ idea, answers = {}, sourceAnalysis, lang }) {
  const t = tr(lang);
  const { count, range, assumed } = slideTarget(answers, sourceAnalysis);
  const purpose = optionIndex('presentations', 'purpose', answers.purpose);
  const rows = storyline(count, purpose, t);
  // No number in the heading: the card and the prompt number the list already.
  const sections = rows.map(([h, p]) => section(h, p, t('شريحة', '1 slide')));
  return {
    title: t(`خط القصة: ${idea || 'العرض'}`, `Storyline: ${idea || 'the deck'}`),
    count: sections.length,
    range: assumed ? null : range,
    sections,
    principles: [
      t('عنوان كل شريحة رسالة كاملة (جملة تحمل الاستنتاج) لا مجرد تسمية مثل «مقدمة».', 'Every slide title is a message (a sentence with the takeaway), not a label like "Introduction".'),
      t('فكرة واحدة لكل شريحة، و3–5 نقاط كحد أقصى.', 'One idea per slide, 3–5 bullets at most.'),
      t('الأرقام قبل الصفات: كل ادعاء يدعمه رقم أو مثال.', 'Numbers before adjectives: back every claim with a figure or example.'),
      assumed ? t(`نقترح نحو ${count} شرائح.`, `About ${count} slides is suggested.`) : t(`عدد الشرائح بين ${range[0]} و${range[1]}.`, `Between ${range[0]} and ${range[1]} slides.`),
      t('الشريحة الأخيرة تطلب إجراءً واحداً واضحاً.', 'The last slide asks for one clear action.')
    ]
  };
}

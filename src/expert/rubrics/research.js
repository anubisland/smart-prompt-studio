// Research / book rubric: the parts a reviewer reads to decide if the summary
// is worth anything — the claim, the lessons, what to do with them, the limits.
import { has, hasTable, item } from './textChecks';

const L = (ar, en) => ({ ar, en });

export function researchRubric(text) {
  return [
    item('thesis', L('الأطروحة أو الفكرة المحورية', 'Thesis / central idea stated'), has(text, /الأطروحة|الفكرة المحورية|الفكرة الرئيسية|الفكرة الجوهرية|الحجة الأساسية|سؤال البحث|thesis|central idea|core (idea|argument)|main argument|research question|big idea/i), L('جملة واحدة تلخص حجة العمل.', 'One sentence that states the core argument.')),
    item('takeaways', L('الدروس والخلاصات', 'Key takeaways'), has(text, /الدروس|الخلاصات|الخلاصة|أهم الأفكار|أبرز الأفكار|النتائج الرئيسية|الفوائد|المستخلصة|القواعد الكلية|العبر|takeaways|key (lessons|ideas|findings)|lessons/i), L('قائمة بالدروس الأهم.', 'A list of the main lessons.')),
    item('application', L('التطبيق العملي', 'Practical application'), has(text, /التطبيق|تطبيق عملي|خطة عمل|خطوات عملية|كيف تطبق|application|apply|playbook|action (plan|steps)/i), L('خطوات يطبقها القارئ.', 'Steps the reader can apply.')),
    item('comparisonTable', L('جدول مقارنة', 'Comparison table'), hasTable(text), L('جدول يقارن المفاهيم أو البدائل.', 'A table comparing concepts or alternatives.')),
    item('limits', L('الحدود والنقد', 'Limits & critique'), has(text, /حدود|نقد|مآخذ|نقاط الضعف|قيود|limitations?|critique|criticism|weakness/i), L('أين تضعف الحجة أو لا تنطبق.', 'Where the argument is weak or does not apply.'))
  ];
}

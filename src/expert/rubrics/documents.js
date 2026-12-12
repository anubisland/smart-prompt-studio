// Document rubric, by document type: a letter is judged on its frame, a CV on
// quantified achievements, a report on its summary and recommendations.
import { has, hasNumber, item, listItems } from './textChecks';

const L = (ar, en) => ({ ar, en });
const DATE = /التاريخ|\d{1,4}\s*[/.-]\s*\d{1,2}|[\d٠-٩]{3,4}\s*(هـ|م)(?=[\s.,،]|$)|(يناير|فبراير|مارس|أبريل|إبريل|مايو|يونيو|يوليو|أغسطس|سبتمبر|أكتوبر|نوفمبر|ديسمبر|محرم|صفر|ربيع|جمادى|رجب|شعبان|رمضان|شوال|ذو القعدة|ذو الحجة)|\b(date|january|february|march|april|may|june|july|august|september|october|november|december)\b/i;

function letterChecks(text) {
  return [
    item('date', L('التاريخ', 'Date'), has(text, DATE), L('تاريخ الخطاب ظاهر في أعلاه.', 'The letter date is shown at the top.')),
    item('recipient', L('المرسل إليه', 'Recipient'), has(text, /سعادة|السيد|السيدة|المحترم|إلى\s*:|حضرة|معالي|dear|to\s*:|attn|attention/i), L('الجهة أو الشخص المرسل إليه.', 'The person or body addressed.')),
    item('subject', L('الموضوع', 'Subject line'), has(text, /الموضوع|subject|re\s*:/i), L('سطر موضوع صريح.', 'An explicit subject line.')),
    item('closing', L('الختام الرسمي', 'Formal closing'), has(text, /وتفضلوا|وتفضّلوا|مع خالص|مع وافر|وتقبلوا|والسلام عليكم|sincerely|regards|yours (faithfully|truly)|respectfully/i), L('عبارة ختام وتوقيع.', 'A closing phrase and signature.'))
  ];
}

function cvChecks(text) {
  const wins = listItems(text).filter(hasNumber);
  return [
    item('quantified', L('إنجازات بالأرقام', 'Quantified achievements'), wins.length >= 3, L(`نقاط فيها أرقام: ${wins.length} (المطلوب 3 على الأقل).`, `Bullets with numbers: ${wins.length} (at least 3 expected).`)),
    item('summary', L('ملخص مهني', 'Professional summary'), has(text, /الملخص|نبذة|الملف المهني|summary|profile/i), L('فقرة قصيرة في الأعلى.', 'A short paragraph at the top.')),
    item('skills', L('المهارات', 'Skills'), has(text, /المهارات|skills/i), L('قسم للمهارات.', 'A skills section.')),
    item('education', L('التعليم', 'Education'), has(text, /التعليم|المؤهلات|الشهادات|education|qualifications|certific/i), L('قسم للتعليم أو الشهادات.', 'An education or certificates section.'))
  ];
}

function reportChecks(text) {
  return [
    item('execSummary', L('ملخص تنفيذي', 'Executive summary'), has(text, /الملخص التنفيذي|ملخص تنفيذي|الخلاصة التنفيذية|executive summary/i), L('خلاصة في البداية.', 'A summary up front.')),
    item('recommendations', L('توصيات', 'Recommendations'), has(text, /التوصيات|توصية|نوصي|recommendation|we recommend/i), L('توصيات قابلة للتنفيذ.', 'Actionable recommendations.')),
    item('figures', L('أرقام داعمة', 'Supporting figures'), (text.match(/\d/g) || []).length >= 3, L('أرقام تدعم النتائج.', 'Numbers that back the findings.'))
  ];
}

function coverChecks(text) {
  return [letterChecks(text)[1], letterChecks(text)[3], item('quantified', L('إنجاز بالأرقام', 'A quantified achievement'), hasNumber(text.replace(DATE, '')), L('إنجاز واحد على الأقل برقم.', 'At least one achievement with a number.'))];
}

const BY_KIND = { letter: letterChecks, cv: cvChecks, report: reportChecks, cover: coverChecks };

export function documentsRubric(text, plan) {
  const kind = plan?.kind || (has(text, /الخبرات|الخبرة العملية|experience/i) && has(text, /المهارات|skills/i) ? 'cv' : 'report');
  return BY_KIND[kind](text);
}

// Document plan: the conventions of the chosen document type — a formal letter
// is judged on its frame, a CV on quantified achievements, a report on its
// recommendations. Word budgets follow the requested length.
import { apportion, optionIndex, section, tr } from '../answers';

const LENGTH_WORDS = [350, 700, 1500];

const KINDS = {
  letter: [['الترويسة والتاريخ والمرسل إليه', 'Header, date & recipient'], ['الموضوع والافتتاح', 'Subject & opening'], ['صلب الخطاب', 'Body'], ['الطلب المحدد', 'The specific request'], ['الختام والتوقيع', 'Closing & signature']],
  report: [['الملخص التنفيذي', 'Executive summary'], ['الخلفية', 'Background'], ['النتائج بالأرقام', 'Findings in numbers'], ['التحليل', 'Analysis'], ['التوصيات وخطة العمل', 'Recommendations & action plan']],
  cv: [['الملخص المهني', 'Professional summary'], ['الخبرات بإنجازات رقمية', 'Experience with quantified achievements'], ['المهارات', 'Skills'], ['التعليم والشهادات', 'Education & certificates']],
  cover: [['الافتتاح والوظيفة المستهدفة', 'Opening & target role'], ['لماذا أنا: إنجازان بالأرقام', 'Why me: two quantified wins'], ['لماذا أنتم', 'Why this company'], ['الختام وطلب المقابلة', 'Closing & interview request']]
};
const KIND_BY_INDEX = ['letter', 'report', 'cv', 'cover'];
const WEIGHTS = { letter: [10, 15, 45, 20, 10], report: [15, 15, 25, 20, 25], cv: [15, 50, 20, 15], cover: [20, 40, 20, 20] };

export function documentKind(answers = {}) {
  return KIND_BY_INDEX[optionIndex('documents', 'docType', answers.docType)] || 'report';
}

export function buildDocumentsPlan({ idea, answers = {}, lang }) {
  const t = tr(lang);
  const kind = documentKind(answers);
  const words = LENGTH_WORDS[optionIndex('documents', 'length', answers.length)] || 700;
  const w = apportion(words, WEIGHTS[kind]);
  const sections = KINDS[kind].map(([ar, en], i) => section(t(ar, en), '', t(`≈ ${w[i]} كلمة`, `≈ ${w[i]} words`)));
  const principles = {
    letter: [t('تاريخ، جهة مرسل إليها، موضوع، وختام رسمي — كلها ظاهرة.', 'Date, recipient, subject and a formal closing — all present.'), t('طلب واحد واضح في فقرة مستقلة.', 'One clear request in its own paragraph.')],
    report: [t('ابدأ بالخلاصة والتوصية ثم التفاصيل.', 'Lead with the conclusion and recommendation, then the detail.'), t('كل توصية بمسؤول وموعد.', 'Each recommendation has an owner and a date.')],
    cv: [t('كل خبرة: فعل إنجاز + رقم (نسبة، مبلغ، عدد).', 'Each role: action verb + a number (%, amount, count).'), t('لا ضمائر ولا جمل إنشائية.', 'No pronouns, no filler sentences.')],
    cover: [t('إنجازان مرقمان مرتبطان بمتطلبات الوظيفة.', 'Two quantified wins tied to the job requirements.'), t('ختام يطلب مقابلة صراحة.', 'A closing that asks for an interview.')]
  }[kind];
  return { title: t(`هيكل الوثيقة: ${idea || 'الوثيقة'}`, `Document outline: ${idea || 'the document'}`), kind, sections, principles };
}

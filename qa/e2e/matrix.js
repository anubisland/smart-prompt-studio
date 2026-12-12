// The end-to-end matrix: every card with three kinds of topic that have each
// exposed different bugs — general, Islamic/heritage (verses, hadith,
// classical names) and technical (English terms, numbers, codes inside Arabic).

export const TOPICS = {
  general: {
    lectures: 'درس تفاعلي حول مهارات التفكير النقدي للمرحلة الثانوية',
    presentations: 'عرض استراتيجي لخطة التحول الرقمي خلال 12 شهراً',
    research: 'تلخيص شامل لكتاب العادات الذرية لجيمس كلير',
    business: 'دراسة جدوى لمقهى مختص ومساحة عمل مشتركة',
    documents: 'خطاب رسمي لطلب شراكة مع جامعة محلية',
    apps: 'تطبيق لتتبع العادات اليومية مع تذكيرات ذكية',
    design: 'أيقونة تطبيق لمتجر عطور شرقية فاخرة',
    content: 'حزمة محتوى لإطلاق دورة تدريبية في كتابة البرومبت'
  },
  islamic: {
    lectures: 'محاضرة عن الإمام مالك بن أنس: سيرته ومنهجه في الموطأ وتلاميذه',
    presentations: 'عرض تقديمي عن مقاصد الشريعة الخمسة مع الآيات والأحاديث',
    research: 'تلخيص كتاب رياض الصالحين للإمام النووي: أبوابه ومنهجه وأهم أحاديثه',
    business: 'خطة عمل لمكتبة ومركز تحفيظ قرآن إلكتروني',
    documents: 'خطاب رسمي من جمعية خيرية لطلب دعم مشروع كفالة أيتام',
    apps: 'تطبيق لحفظ القرآن الكريم ومراجعته بالتكرار المتباعد',
    design: 'شعار ومطويات لمؤتمر عن الحضارة الإسلامية في الأندلس',
    content: 'سلسلة منشورات رمضانية عن أخلاق الصائم مع آيات وأحاديث'
  },
  technical: {
    lectures: 'محاضرة عن أساسيات الشبكات: TCP/IP و DNS و HTTP/3 للمبتدئين',
    presentations: 'عرض عن ترحيل الأنظمة إلى السحابة AWS و Azure مع مؤشرات KPI',
    research: 'تلخيص ورقة Attention Is All You Need عن نموذج Transformer',
    business: 'دراسة جدوى لشركة ناشئة SaaS لإدارة العيادات بالذكاء الاصطناعي',
    documents: 'سيرة ذاتية لمهندس DevOps خبرة 5 سنوات في Kubernetes و CI/CD',
    apps: 'تطبيق React Native لإدارة المخزون مع واجهة REST API',
    design: 'هوية بصرية لشركة أمن سيبراني مع ألوان Hex وأيقونات 3D',
    content: 'حملة LinkedIn لإطلاق منصة تحليل بيانات تعتمد على Python و SQL'
  }
};

// A real user picks options that fit the idea; the second option is a neutral,
// common choice for every card. Shared by the prompt writer and the grader so
// the expert review checks against the same plan the prompt carried.
export const answersFor = (wf) => Object.fromEntries(wf.questions.map((q) => [q.id, (q.options[1] || q.options[0]).ar]));

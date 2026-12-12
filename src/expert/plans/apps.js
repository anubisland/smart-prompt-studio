// App plan: a product manager's spec order — who hurts and why, the smallest
// product that proves it (MoSCoW), how it flows, what it stores and runs on,
// then when it ships and what could stop it.
import { optionIndex, section, tr } from '../answers';

const PLATFORM = [['PWA: React/Vite + خدمة سحابية مُدارة', 'PWA: React/Vite + a managed backend'], ['جوال: Flutter أو React Native', 'Mobile: Flutter or React Native'], ['SaaS: واجهة ويب + API + قاعدة بيانات متعددة المستأجرين', 'SaaS: web UI + API + multi-tenant database'], ['سطح المكتب: Electron أو Tauri', 'Desktop: Electron or Tauri']];

export function buildAppsPlan({ idea, answers = {}, lang }) {
  const t = tr(lang);
  const platform = PLATFORM[optionIndex('apps', 'platform', answers.platform)] || PLATFORM[0];
  const devDepth = optionIndex('apps', 'techLevel', answers.techLevel) === 2;
  const s = (ar, en, par, pen) => section(t(ar, en), t(par, pen), '');
  const sections = [
    s('المشكلة', 'Problem', 'من يعاني، كم مرة، وكم يكلّفه ذلك', 'Who suffers, how often, what it costs them'),
    s('الشخصيات المستهدفة', 'Personas', 'شخصيتان أو ثلاث بهدف وإحباط لكل منها', '2–3 personas, each with a goal and a frustration'),
    s('مزايا النسخة الأولى (MVP)', 'MVP features', 'Must / Should / Could', 'Must / Should / Could'),
    s('رحلة المستخدم', 'User flow', 'من أول فتح حتى تحقيق القيمة بخطوات مرقمة', 'Numbered steps from first open to first value'),
    s('نموذج البيانات', 'Data model', devDepth ? 'الجداول والحقول والعلاقات' : 'الكيانات الرئيسية وعلاقاتها', devDepth ? 'Tables, fields, relations' : 'Main entities and how they relate'),
    s('جدول التقنيات', 'Tech stack table', 'الطبقة | التقنية | سبب الاختيار', 'Layer | technology | why'),
    s('خارطة الطريق', 'Roadmap', 'مراحل بأسابيع ومخرج لكل مرحلة', 'Phases in weeks with a deliverable each'),
    s('المخاطر', 'Risks', 'تقنية وسوقية مع خطة تخفيف', 'Technical and market, each with a mitigation')
  ];
  return {
    title: t(`مواصفة المنتج: ${idea || 'التطبيق'}`, `Product spec: ${idea || 'the app'}`),
    sections,
    principles: [
      t(`المنصة المقترحة: ${platform[0]}.`, `Suggested platform: ${platform[1]}.`),
      t('الـMVP لا يتجاوز 5 مزايا Must.', 'The MVP has at most 5 Must features.'),
      t('كل ميزة مرتبطة بمشكلة شخصية محددة.', 'Every feature traces back to a persona problem.'),
      t('جدول التقنيات يبرر كل اختيار بجملة.', 'The stack table justifies each choice in one line.')
    ]
  };
}

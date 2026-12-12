// Design plan: an art director's brief — one concept, a five-colour palette,
// composition rules, then a single best prompt (with its Avoid line) and where
// the asset will be used.
import { optionIndex, section, tr } from '../answers';

const SIZES = [['1024×1024 للأيقونات، وتصغيرات 512 و192', '1024×1024 for icons, plus 512 and 192 exports'], ['1920×1080 للأغلفة والعروض', '1920×1080 for covers and slides'], ['1080×1920 للستوري والريلز', '1080×1920 for stories and reels']];

export function buildDesignPlan({ idea, answers = {}, lang }) {
  const t = tr(lang);
  const size = SIZES[optionIndex('design', 'aspect', answers.aspect)] || SIZES[0];
  const s = (ar, en, par, pen) => section(t(ar, en), t(par, pen), '');
  const sections = [
    s('الفكرة البصرية', 'Concept', 'استعارة بصرية واحدة تحمل معنى الهوية', 'One visual metaphor that carries the brand meaning'),
    s('لوحة الألوان', 'Colour palette', '5 ألوان بأكواد Hex: أساسي، ثانوي، تمييز، خلفية، نص', '5 Hex colours: primary, secondary, accent, background, text'),
    s('التكوين', 'Composition', 'العنصر البطل، المساحات الفارغة، زاوية الإضاءة', 'Hero element, negative space, light direction'),
    s('البرومبت الموصى به', 'Recommended prompt', 'برومبت واحد فقط ينتهي بسطر Avoid:', 'Exactly one prompt ending with an Avoid: line'),
    s('المقاسات والاستخدام', 'Sizes & usage', size[0], size[1])
  ];
  return {
    title: t(`موجز التصميم: ${idea || 'التصميم'}`, `Design brief: ${idea || 'the asset'}`),
    sections,
    principles: [
      t('تباين كافٍ بين النص والخلفية (4.5:1 على الأقل).', 'Enough text/background contrast (at least 4.5:1).'),
      t('بلا نصوص داخل الصورة ما لم يُطلب؛ مولّدات الصور تشوّه الحروف العربية.', 'No text inside the image unless asked; image models garble Arabic letters.'),
      t('برومبت واحد فقط، لا بدائل.', 'One prompt only, no alternatives.')
    ]
  };
}

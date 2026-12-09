export const THEMES = [
  /* ==================== MODERN & EXECUTIVE (REAL ARTWORK) ==================== */
  {
    id: 'royal-navy-gold',
    frameStyle: 'artwork',
    category: 'modern',
    isDarkSlide: false,
    backdropImage: './assets/backdrops/bg-executive-royal.jpg',
    name: { ar: 'ملكي تنفيذي (كحلي وذهبي)', en: 'Royal Executive Navy & Gold' },
    desc: { ar: 'أشرطة معمارية كحلية وذهبية على خلفية لؤلؤية', en: '3D navy & brushed gold ribbons on pearl white' },
    colors: {
      primary: '#0B1B3B',
      secondary: '#17356E',
      accent: '#C99A2E',
      accentSoft: 'rgba(253, 247, 231, 0.9)',
      bg: '#FFFFFF',
      surface: 'rgba(255, 255, 255, 0.86)',
      text: '#0F172A',
      muted: '#475569',
      border: '#D4AF37'
    }
  },
  {
    id: 'pitch-obsidian-gold',
    frameStyle: 'artwork',
    category: 'modern',
    isDarkSlide: true,
    backdropImage: './assets/backdrops/bg-pitch-obsidian.jpg',
    name: { ar: 'مستثمرين داكن سينمائي', en: 'Obsidian Pitch Deck' },
    desc: { ar: 'أسود حريري وموجات إضاءة ذهبية لعروض المستثمرين', en: 'Matte obsidian silk with warm metallic gold light' },
    colors: {
      primary: '#0B0E17',
      secondary: '#151B2C',
      accent: '#F0BC4B',
      accentSoft: 'rgba(29, 37, 62, 0.82)',
      bg: '#0E121E',
      surface: 'rgba(22, 28, 45, 0.82)',
      text: '#F8FAFC',
      muted: '#CBD5E1',
      border: '#D4A537'
    }
  },
  {
    id: 'finance-forest-gold',
    frameStyle: 'artwork',
    category: 'modern',
    isDarkSlide: false,
    backdropImage: './assets/backdrops/bg-finance-emerald.jpg',
    name: { ar: 'مالي واستشاري (زمردي ورخام)', en: 'Executive Emerald & Marble' },
    desc: { ar: 'رخام أبيض ناعم وإطار زمردي وذهبي لدراسات الجدوى', en: 'Silky marble paper framed in forest emerald & gold' },
    colors: {
      primary: '#0D3B2E',
      secondary: '#165B47',
      accent: '#C99A2E',
      accentSoft: 'rgba(242, 250, 246, 0.9)',
      bg: '#FFFFFF',
      surface: 'rgba(255, 255, 255, 0.86)',
      text: '#10241D',
      muted: '#475F56',
      border: '#C9A23F'
    }
  },

  /* ==================== CLASSIC & ACADEMIC (REAL ARTWORK) ==================== */
  {
    id: 'warm-parchment',
    frameStyle: 'artwork',
    category: 'classic',
    isDarkSlide: false,
    backdropImage: './assets/backdrops/bg-classic-ivory.jpg',
    name: { ar: 'كلاسيكي أدبي عاجي', en: 'Classic Literary Ivory' },
    desc: { ar: 'ورق قطني فاخر وإطار كلاسيكي بزخارف نباتية رفيعة', en: 'Archival cotton ivory with delicate antique corners' },
    colors: {
      primary: '#3B2818',
      secondary: '#5C3D24',
      accent: '#B88428',
      accentSoft: 'rgba(250, 243, 227, 0.9)',
      bg: '#FFFDF7',
      surface: 'rgba(255, 253, 247, 0.86)',
      text: '#23180F',
      muted: '#645242',
      border: '#C9A66B'
    }
  },
  {
    id: 'diplomatic-burgundy',
    frameStyle: 'artwork',
    category: 'classic',
    isDarkSlide: false,
    backdropImage: './assets/backdrops/bg-classic-burgundy.jpg',
    name: { ar: 'دبلوماسي عنابي وذهبي', en: 'Diplomatic Burgundy & Gold' },
    desc: { ar: 'وقور للخطابات الرسمية والتقارير العليا والشهادات', en: 'Regal burgundy matte & brushed gold formal frame' },
    colors: {
      primary: '#5B1427',
      secondary: '#7C1D37',
      accent: '#C99A3B',
      accentSoft: 'rgba(253, 244, 246, 0.9)',
      bg: '#FFFFFF',
      surface: 'rgba(255, 255, 255, 0.88)',
      text: '#1F1216',
      muted: '#5D444C',
      border: '#C99A3B'
    }
  },
  {
    id: 'academic-sapphire',
    frameStyle: 'artwork',
    category: 'classic',
    isDarkSlide: false,
    backdropImage: './assets/backdrops/bg-academic-sapphire.jpg',
    name: { ar: 'أكاديمي سماوي راقٍ', en: 'Collegiate Sapphire' },
    desc: { ar: 'ورق مشرق بإطار جامعي أزرق وذهبي للمحاضرات والبحوث', en: 'Bright scholarly paper with sapphire watercolor frame' },
    colors: {
      primary: '#1E3A5F',
      secondary: '#2B5488',
      accent: '#2F6FC2',
      accentSoft: 'rgba(239, 246, 255, 0.9)',
      bg: '#FFFFFF',
      surface: 'rgba(255, 255, 255, 0.86)',
      text: '#1E293B',
      muted: '#475569',
      border: '#93C5FD'
    }
  },

  /* ==================== ISLAMIC HERITAGE (4 REAL ARTWORK) ==================== */
  {
    id: 'islamic-umayyad',
    frameStyle: 'artwork',
    category: 'islamic',
    isDarkSlide: false,
    backdropImage: './assets/backdrops/bg-islamic-umayyad.jpg',
    name: { ar: 'أموي دمشقي (نجمة ثمانية)', en: 'Umayyad Damascus Star' },
    desc: { ar: 'إطار زمردي ومذهّب حقيقي بالنجمة الثمانية في الأركان', en: 'Royal emerald & gold manuscript with 8-point stars' },
    colors: {
      primary: '#0B4635',
      secondary: '#12614A',
      accent: '#C9982E',
      accentSoft: 'rgba(243, 250, 246, 0.9)',
      bg: '#FFFDF8',
      surface: 'rgba(255, 253, 248, 0.84)',
      text: '#0F2920',
      muted: '#3F6356',
      border: '#C9A23F'
    }
  },
  {
    id: 'islamic-abbasid',
    frameStyle: 'artwork',
    category: 'islamic',
    isDarkSlide: false,
    backdropImage: './assets/backdrops/bg-islamic-abbasid.jpg',
    name: { ar: 'عباسي بغدادي (مخطوط مذهّب)', en: 'Abbasid Baghdad Manuscript' },
    desc: { ar: 'لازوردي ملكي وتذهيب أرابيسك فاخر على ورق عاجي', en: 'Lapis indigo & antique gold illuminated manuscript' },
    colors: {
      primary: '#162C5B',
      secondary: '#244485',
      accent: '#C9972C',
      accentSoft: 'rgba(250, 244, 230, 0.9)',
      bg: '#FFFDF6',
      surface: 'rgba(255, 253, 246, 0.84)',
      text: '#1B2233',
      muted: '#535F7A',
      border: '#D4A843'
    }
  },
  {
    id: 'islamic-ottoman',
    frameStyle: 'artwork',
    category: 'islamic',
    isDarkSlide: false,
    backdropImage: './assets/backdrops/bg-islamic-ottoman.jpg',
    name: { ar: 'عثماني إزنيق (فيروزي وذهبي)', en: 'Ottoman Iznik Gilded' },
    desc: { ar: 'خزف إزنيق الفيروزي والكحلي المذهّب حول وسط لؤلؤي', en: 'Glazed turquoise, navy & gold Iznik porcelain frame' },
    colors: {
      primary: '#0E4D64',
      secondary: '#166B8A',
      accent: '#C9972C',
      accentSoft: 'rgba(238, 248, 250, 0.9)',
      bg: '#FFFFFF',
      surface: 'rgba(255, 255, 255, 0.86)',
      text: '#102A36',
      muted: '#456775',
      border: '#C89E3C'
    }
  },
  {
    id: 'islamic-andalusian',
    frameStyle: 'artwork',
    category: 'islamic',
    isDarkSlide: false,
    backdropImage: './assets/backdrops/bg-islamic-andalusian.jpg',
    name: { ar: 'أندلسي الحمراء (زخرفة جصية)', en: 'Andalusian Alhambra' },
    desc: { ar: 'زخارف قصر الحمراء المنحوتة بالقرمزي الهادئ والذهبي', en: 'Carved Alhambra terracotta & gold geometric arches' },
    colors: {
      primary: '#6E2622',
      secondary: '#8F3630',
      accent: '#C48E30',
      accentSoft: 'rgba(252, 244, 236, 0.9)',
      bg: '#FFFDF8',
      surface: 'rgba(255, 253, 248, 0.86)',
      text: '#261412',
      muted: '#6E4F4B',
      border: '#D9AF62'
    }
  },

  /* ==================== PHARAONIC / ANCIENT EGYPTIAN (3 REAL ARTWORK) ==================== */
  {
    id: 'pharaonic-papyrus-gold',
    frameStyle: 'artwork',
    category: 'pharaonic',
    isDarkSlide: false,
    backdropImage: './assets/backdrops/bg-pharaonic-papyrus.jpg',
    name: { ar: 'بردي وأهرامات الجيزة', en: 'Royal Papyrus & Pyramids' },
    desc: { ar: 'ورق بردي حقيقي ومشهد الأهرامات وأبو الهول وإطار اللوتس', en: 'Authentic papyrus, Giza pyramids & golden lotus border' },
    colors: {
      primary: '#122B5C',
      secondary: '#1E4080',
      accent: '#B88418',
      accentSoft: 'rgba(248, 238, 211, 0.88)',
      bg: '#FCF6E6',
      surface: 'rgba(252, 246, 230, 0.82)',
      text: '#1E1A11',
      muted: '#5E533B',
      border: '#C99624'
    }
  },
  {
    id: 'pharaonic-lapis-temple',
    frameStyle: 'artwork',
    category: 'pharaonic',
    isDarkSlide: true,
    backdropImage: './assets/backdrops/bg-pharaonic-karnak.jpg',
    name: { ar: 'معبد الكرنك اللازوردي', en: 'Karnak Temple Lapis' },
    desc: { ar: 'أعمدة معبد الكرنك المضاءة بالذهب على لازوردي ملكي', en: 'Golden-lit Karnak lotus columns on deep lapis stone' },
    colors: {
      primary: '#0B1D42',
      secondary: '#132D63',
      accent: '#F0C040',
      accentSoft: 'rgba(22, 44, 89, 0.84)',
      bg: '#0E2148',
      surface: 'rgba(18, 38, 79, 0.82)',
      text: '#FDF8EC',
      muted: '#D1DBF0',
      border: '#E8B838'
    }
  },
  {
    id: 'pharaonic-luxor-turquoise',
    frameStyle: 'artwork',
    category: 'pharaonic',
    isDarkSlide: false,
    backdropImage: './assets/backdrops/bg-pharaonic-luxor.jpg',
    name: { ar: 'الأقصر رملي وفيروزي', en: 'Luxor Sandstone & Turquoise' },
    desc: { ar: 'حجر رملي مشرق ونقش لوتس فيروزي نيلي وذهبي عتيق', en: 'Sunlit sandstone with Nile turquoise & antique gold' },
    colors: {
      primary: '#0D5E66',
      secondary: '#137A85',
      accent: '#B8841E',
      accentSoft: 'rgba(245, 239, 224, 0.88)',
      bg: '#FAF4E8',
      surface: 'rgba(250, 244, 232, 0.84)',
      text: '#1D221F',
      muted: '#525E59',
      border: '#C99326'
    }
  },

  /* ==================== CLEAN MINIMAL ATS (FOR PURE FORMAL CVs) ==================== */
  {
    id: 'ats-clean-mono',
    frameStyle: 'minimal-clean',
    category: 'modern',
    isDarkSlide: false,
    backdropImage: null,
    name: { ar: 'سيرة ذاتية رسمية (ATS نظيف)', en: 'Clean Formal ATS' },
    desc: { ar: 'أبيض ناصع رسمي بدون زخارف متوافق 100% مع أنظمة التوظيف', en: 'Pure crisp white executive layout for ATS CVs' },
    colors: {
      primary: '#111827',
      secondary: '#1F2937',
      accent: '#2563EB',
      accentSoft: '#F3F4F6',
      bg: '#FFFFFF',
      surface: '#F9FAFB',
      text: '#111827',
      muted: '#4B5563',
      border: '#D1D5DB'
    }
  }
];

export const WORKFLOW_RECOMMENDED_THEMES = {
  research: [
    'warm-parchment',
    'academic-sapphire',
    'islamic-abbasid',
    'islamic-andalusian',
    'pharaonic-papyrus-gold',
    'royal-navy-gold'
  ],
  lectures: [
    'academic-sapphire',
    'islamic-umayyad',
    'warm-parchment',
    'pharaonic-papyrus-gold',
    'royal-navy-gold',
    'islamic-ottoman'
  ],
  presentations: [
    'royal-navy-gold',
    'pitch-obsidian-gold',
    'finance-forest-gold',
    'islamic-umayyad',
    'pharaonic-papyrus-gold',
    'pharaonic-lapis-temple'
  ],
  content: [
    'pitch-obsidian-gold',
    'royal-navy-gold',
    'pharaonic-luxor-turquoise',
    'islamic-ottoman',
    'diplomatic-burgundy',
    'warm-parchment'
  ],
  business: [
    'finance-forest-gold',
    'royal-navy-gold',
    'pitch-obsidian-gold',
    'diplomatic-burgundy',
    'academic-sapphire',
    'ats-clean-mono'
  ],
  documents: [
    'ats-clean-mono',
    'diplomatic-burgundy',
    'royal-navy-gold',
    'warm-parchment',
    'finance-forest-gold',
    'islamic-abbasid'
  ],
  apps: [
    'pitch-obsidian-gold',
    'royal-navy-gold',
    'academic-sapphire',
    'finance-forest-gold',
    'ats-clean-mono'
  ],
  design: [
    'pitch-obsidian-gold',
    'pharaonic-lapis-temple',
    'islamic-ottoman',
    'diplomatic-burgundy',
    'royal-navy-gold'
  ]
};

export const FONT_OPTIONS = [
  { id: 'Cairo', label: { ar: 'Cairo (عصري واضح)', en: 'Cairo (Modern)' } },
  { id: 'Tajawal', label: { ar: 'Tajawal (ناعم مريح)', en: 'Tajawal (Clean)' } },
  { id: 'Amiri', label: { ar: 'Amiri (أكاديمي كلاسيكي)', en: 'Amiri (Classic)' } },
  { id: 'Plus Jakarta Sans', label: { ar: 'Plus Jakarta (إنجليزي حديث)', en: 'Plus Jakarta Sans' } }
];

export const SIZE_PRESETS = {
  heading: [
    { id: 'md', label: { ar: 'متوسط', en: 'Medium' }, cssScale: 0.94, pptxPt: 22, docxHalfPt: 26 },
    { id: 'lg', label: { ar: 'كبير (مقترح)', en: 'Large (Default)' }, cssScale: 1, pptxPt: 25, docxHalfPt: 30 },
    { id: 'xl', label: { ar: 'عريض وبارز', en: 'Bold XL' }, cssScale: 1.12, pptxPt: 29, docxHalfPt: 34 }
  ],
  body: [
    { id: 'sm', label: { ar: 'مضغوط', en: 'Compact' }, cssPx: 14, pptxPt: 14, docxHalfPt: 22 },
    { id: 'md', label: { ar: 'مريح (مقترح)', en: 'Balanced' }, cssPx: 15.5, pptxPt: 16, docxHalfPt: 24 },
    { id: 'lg', label: { ar: 'كبير للقراءة', en: 'Large Read' }, cssPx: 17.5, pptxPt: 18, docxHalfPt: 27 }
  ]
};

export function getThemeById(id) {
  return THEMES.find((t) => t.id === id) || THEMES[0];
}

export function getDefaultThemeForWorkflow(workflowId) {
  const list = WORKFLOW_RECOMMENDED_THEMES[workflowId] || ['royal-navy-gold'];
  return getThemeById(list[0]);
}

export function getRecommendedThemes(workflowId) {
  const ids = WORKFLOW_RECOMMENDED_THEMES[workflowId] || [];
  return ids.map((id) => getThemeById(id));
}

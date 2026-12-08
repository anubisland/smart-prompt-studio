export const THEMES = [
  {
    id: 'royal-navy-gold',
    frameStyle: 'royal-gold',
    category: 'executive',
    isDarkSlide: false,
    name: { ar: 'كحلي ملكي وذهبي', en: 'Royal Navy & Gold' },
    desc: { ar: 'فخم للقيادة والعروض الرسمية', en: 'Luxury executive & formal decks' },
    colors: {
      primary: '#0B1B3B',
      secondary: '#17356E',
      accent: '#D4AF37',
      accentSoft: '#FDF7E7',
      bg: '#FFFFFF',
      surface: '#F8FAFD',
      text: '#0F172A',
      muted: '#475569',
      border: '#D4AF37'
    }
  },
  {
    id: 'pitch-obsidian-gold',
    frameStyle: 'dark-tech',
    category: 'pitch',
    isDarkSlide: true,
    name: { ar: 'مستثمرين داكن فاخر', en: 'Obsidian Pitch Deck' },
    desc: { ar: 'جريء لعروض المستثمرين والشركات الناشئة', en: 'Bold dark theme for investor pitches' },
    colors: {
      primary: '#090D1A',
      secondary: '#131B31',
      accent: '#F5B942',
      accentSoft: '#1D253E',
      bg: '#0E1426',
      surface: '#161F38',
      text: '#F8FAFC',
      muted: '#CBD5E1',
      border: '#F5B942'
    }
  },
  {
    id: 'minimal-swiss-blue',
    frameStyle: 'minimal-top',
    category: 'pitch',
    isDarkSlide: false,
    name: { ar: 'أبيض مينيمال عصري', en: 'Minimal Swiss Blue' },
    desc: { ar: 'نظيف وعصري للشركات والتقنية', en: 'Crisp modern Swiss business style' },
    colors: {
      primary: '#1D4ED8',
      secondary: '#2563EB',
      accent: '#0EA5E9',
      accentSoft: '#EFF6FF',
      bg: '#FFFFFF',
      surface: '#F8FAFC',
      text: '#0F172A',
      muted: '#475569',
      border: '#BFDBFE'
    }
  },
  {
    id: 'academic-sapphire',
    frameStyle: 'academic-card',
    category: 'academic',
    isDarkSlide: false,
    name: { ar: 'أكاديمي سماوي هادئ', en: 'Academic Sapphire' },
    desc: { ar: 'مريح للعين للمحاضرات والدروس الجامعية', en: 'Calm & clear for lectures and lessons' },
    colors: {
      primary: '#1E3A5F',
      secondary: '#2B5488',
      accent: '#3B82F6',
      accentSoft: '#EFF6FF',
      bg: '#FFFFFF',
      surface: '#F5F9FF',
      text: '#1E293B',
      muted: '#475569',
      border: '#93C5FD'
    }
  },
  {
    id: 'warm-parchment',
    frameStyle: 'editorial-classic',
    category: 'academic',
    isDarkSlide: false,
    name: { ar: 'كلاسيكي عاجي دافئ', en: 'Warm Scholarly Ivory' },
    desc: { ar: 'أنيق للبحوث العلمية وتلخيص الكتب والمحاضرات', en: 'Classic ivory for research & book summaries' },
    colors: {
      primary: '#3B2818',
      secondary: '#5C3D24',
      accent: '#C28B2E',
      accentSoft: '#FAF3E3',
      bg: '#FFFDF7',
      surface: '#FBF6EA',
      text: '#23180F',
      muted: '#645242',
      border: '#DEC28E'
    }
  },
  {
    id: 'trainer-emerald',
    frameStyle: 'executive-bar',
    category: 'academic',
    isDarkSlide: false,
    name: { ar: 'دليل المدرب الزمردي', en: 'Emerald Workshop Guide' },
    desc: { ar: 'مثالي لورش العمل والأنشطة التدريبية', en: 'Vibrant emerald for interactive workshops' },
    colors: {
      primary: '#064E3B',
      secondary: '#047857',
      accent: '#10B981',
      accentSoft: '#ECFDF5',
      bg: '#FFFFFF',
      surface: '#F3FCF8',
      text: '#0F172A',
      muted: '#334155',
      border: '#6EE7B7'
    }
  },
  {
    id: 'consulting-slate',
    frameStyle: 'executive-bar',
    category: 'business',
    isDarkSlide: false,
    name: { ar: 'استشاري رمادي وتنفيذي', en: 'Consulting Slate Executive' },
    desc: { ar: 'أسلوب مكاتب الاستشارات ودراسات الجدوى', en: 'McKinsey-style clean consulting layout' },
    colors: {
      primary: '#1E293B',
      secondary: '#334155',
      accent: '#0284C7',
      accentSoft: '#F0F9FF',
      bg: '#FFFFFF',
      surface: '#F8FAFC',
      text: '#0F172A',
      muted: '#475569',
      border: '#CBD5E1'
    }
  },
  {
    id: 'finance-forest-gold',
    frameStyle: 'royal-gold',
    category: 'business',
    isDarkSlide: false,
    name: { ar: 'أخضر مالي وذهبي', en: 'Financial Forest & Gold' },
    desc: { ar: 'موثوق لخطط الأعمال والتقارير المالية', en: 'Trusted palette for business & finance' },
    colors: {
      primary: '#0D3B2E',
      secondary: '#165B47',
      accent: '#D4A537',
      accentSoft: '#F6FBF8',
      bg: '#FFFFFF',
      surface: '#F5FAF7',
      text: '#10241D',
      muted: '#475F56',
      border: '#C9A23F'
    }
  },
  {
    id: 'ats-clean-mono',
    frameStyle: 'minimal-top',
    category: 'documents',
    isDarkSlide: false,
    name: { ar: 'سيرة ذاتية رسمية (ATS)', en: 'Clean ATS Formal' },
    desc: { ar: 'مصمم للسير الذاتية والخطابات الرسمية', en: 'Crisp ATS-friendly CV & formal letters' },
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
  },
  {
    id: 'diplomatic-burgundy',
    frameStyle: 'editorial-classic',
    category: 'documents',
    isDarkSlide: false,
    name: { ar: 'رسمي عنابي وذهبي', en: 'Diplomatic Burgundy' },
    desc: { ar: 'وقور للخطابات الرسمية والتقارير العليا', en: 'Distinguished burgundy for formal reports' },
    colors: {
      primary: '#5B1427',
      secondary: '#7C1D37',
      accent: '#C99A3B',
      accentSoft: '#FDF4F6',
      bg: '#FFFFFF',
      surface: '#FCF8F9',
      text: '#1F1216',
      muted: '#5D444C',
      border: '#E5B8C4'
    }
  },
  {
    id: 'blueprint-architect',
    frameStyle: 'blueprint-grid',
    category: 'tech',
    isDarkSlide: false,
    name: { ar: 'مخطط هندسي (Blueprint)', en: 'Engineering Blueprint' },
    desc: { ar: 'مثالي لمخططات التطبيقات والبنية التقنية', en: 'Technical blueprint for app architecture' },
    colors: {
      primary: '#0F3D6E',
      secondary: '#1B5A9E',
      accent: '#06B6D4',
      accentSoft: '#ECFEFF',
      bg: '#FFFFFF',
      surface: '#F0F8FF',
      text: '#0B2239',
      muted: '#3E5C76',
      border: '#7DD3FC'
    }
  },
  {
    id: 'dev-cyber-dark',
    frameStyle: 'dark-tech',
    category: 'tech',
    isDarkSlide: true,
    name: { ar: 'تقني داكن مضيء', en: 'Cyber Tech Dark' },
    desc: { ar: 'عصري للمشاريع التقنية والذكاء الاصطناعي', en: 'Sleek dark UI for AI & software decks' },
    colors: {
      primary: '#0A101F',
      secondary: '#111B33',
      accent: '#38BDF8',
      accentSoft: '#162442',
      bg: '#0D1528',
      surface: '#131F3A',
      text: '#F1F5F9',
      muted: '#94A3B8',
      border: '#38BDF8'
    }
  },
  {
    id: 'creative-coral-studio',
    frameStyle: 'soft-pastel',
    category: 'content',
    isDarkSlide: false,
    name: { ar: 'إبداعي مرجاني حيوي', en: 'Creative Coral Studio' },
    desc: { ar: 'جذاب لحملات المحتوى ومنصات التواصل', en: 'Energetic coral for content & campaigns' },
    colors: {
      primary: '#9D174D',
      secondary: '#BE185D',
      accent: '#F43F5E',
      accentSoft: '#FFF1F2',
      bg: '#FFFFFF',
      surface: '#FFF7F8',
      text: '#1F1218',
      muted: '#6B4856',
      border: '#FECDD3'
    }
  },
  {
    id: 'innovator-violet',
    frameStyle: 'minimal-top',
    category: 'pitch',
    isDarkSlide: false,
    name: { ar: 'أرجواني ابتكاري حديث', en: 'Innovator Violet' },
    desc: { ar: 'عصري للمنتجات الرقمية وصناعة المحتوى', en: 'Modern violet for SaaS & creative pitches' },
    colors: {
      primary: '#4C1D95',
      secondary: '#6D28D9',
      accent: '#8B5CF6',
      accentSoft: '#F5F3FF',
      bg: '#FFFFFF',
      surface: '#FAF8FF',
      text: '#1E1B4B',
      muted: '#5B5482',
      border: '#DDD6FE'
    }
  },
  {
    id: 'gallery-noir-art',
    frameStyle: 'dark-tech',
    category: 'design',
    isDarkSlide: true,
    name: { ar: 'معرض فني داكن', en: 'Noir Art Gallery' },
    desc: { ar: 'يُبرز الألوان والهوية البصرية والأيقونات', en: 'Gallery dark canvas for visual briefs' },
    colors: {
      primary: '#121216',
      secondary: '#1D1D24',
      accent: '#E8A85C',
      accentSoft: '#24222A',
      bg: '#16161C',
      surface: '#1F1F28',
      text: '#F8FAFC',
      muted: '#B4B4C2',
      border: '#E8A85C'
    }
  },
  {
    id: 'research-sage',
    frameStyle: 'academic-card',
    category: 'research',
    isDarkSlide: false,
    name: { ar: 'بحثي أخضر هادئ', en: 'Research Sage' },
    desc: { ar: 'مريح للقراءة الطويلة والبحوث المنهجية', en: 'Serene sage for deep reading & papers' },
    colors: {
      primary: '#1E4631',
      secondary: '#2B6245',
      accent: '#4D9B6E',
      accentSoft: '#EFF8F2',
      bg: '#FFFFFF',
      surface: '#F6FBF7',
      text: '#13261C',
      muted: '#486254',
      border: '#B7DFC5'
    }
  },
  /* ==================== ISLAMIC HERITAGE FRAMES (4) ==================== */
  {
    id: 'islamic-umayyad',
    frameStyle: 'islamic-star',
    category: 'islamic',
    isDarkSlide: false,
    name: { ar: 'أموي دمشقي (نجمة ثمانية)', en: 'Umayyad Damascus Star' },
    desc: { ar: 'زمردي ملكي وذهبي بزخرفة النجمة الثمانية', en: 'Royal emerald & gold with 8-point star corners' },
    colors: {
      primary: '#0B4635',
      secondary: '#12614A',
      accent: '#D4A838',
      accentSoft: '#F3FAF6',
      bg: '#FFFDF8',
      surface: '#F6FBF8',
      text: '#0F2920',
      muted: '#3F6356',
      border: '#C9A23F'
    }
  },
  {
    id: 'islamic-abbasid',
    frameStyle: 'islamic-arabesque',
    category: 'islamic',
    isDarkSlide: false,
    name: { ar: 'عباسي بغدادي (أرابيسك)', en: 'Abbasid Baghdad Arabesque' },
    desc: { ar: 'لازوردي ومخطوط عاجي بإطار أرابيسك مذهّب', en: 'Lapis indigo & parchment with arabesque border' },
    colors: {
      primary: '#162C5B',
      secondary: '#244485',
      accent: '#C9972C',
      accentSoft: '#FAF4E6',
      bg: '#FFFDF6',
      surface: '#FBF6EA',
      text: '#1B2233',
      muted: '#535F7A',
      border: '#D4A843'
    }
  },
  {
    id: 'islamic-ottoman',
    frameStyle: 'islamic-star',
    category: 'islamic',
    isDarkSlide: false,
    name: { ar: 'عثماني إزنيق (فيروزي وذهبي)', en: 'Ottoman Iznik Turquoise' },
    desc: { ar: 'فيروزي عثماني وكحلي عميق بتذهيب نجمي', en: 'Iznik turquoise, deep navy & gilded star motif' },
    colors: {
      primary: '#0E4D64',
      secondary: '#166B8A',
      accent: '#D9A73A',
      accentSoft: '#EEF8FA',
      bg: '#FFFFFF',
      surface: '#F3FAFC',
      text: '#102A36',
      muted: '#456775',
      border: '#C89E3C'
    }
  },
  {
    id: 'islamic-andalusian',
    frameStyle: 'islamic-arabesque',
    category: 'islamic',
    isDarkSlide: false,
    name: { ar: 'أندلسي الحمراء (زخرفة هندسية)', en: 'Andalusian Alhambra' },
    desc: { ar: 'قرمزي أندلسي هادئ وعاجي بزخارف هندسية', en: 'Alhambra terracotta & ivory geometric frame' },
    colors: {
      primary: '#6E2622',
      secondary: '#8F3630',
      accent: '#CE9B3C',
      accentSoft: '#FCF4EC',
      bg: '#FFFDF8',
      surface: '#FAF3EA',
      text: '#261412',
      muted: '#6E4F4B',
      border: '#D9AF62'
    }
  },
  /* ==================== PHARAONIC / ANCIENT EGYPTIAN FRAMES (3) ==================== */
  {
    id: 'pharaonic-papyrus-gold',
    frameStyle: 'pharaonic-papyrus',
    category: 'pharaonic',
    isDarkSlide: false,
    name: { ar: 'بردي فرعوني وذهبي', en: 'Royal Papyrus & Gold' },
    desc: { ar: 'ورق بردي دافئ ولازوردي ملكي بزخرفة اللوتس', en: 'Warm papyrus, lapis blue & golden lotus frieze' },
    colors: {
      primary: '#122B5C',
      secondary: '#1E4080',
      accent: '#D4A124',
      accentSoft: '#F8EED3',
      bg: '#FCF6E6',
      surface: '#F7EED7',
      text: '#1E1A11',
      muted: '#5E533B',
      border: '#C99624'
    }
  },
  {
    id: 'pharaonic-lapis-temple',
    frameStyle: 'pharaonic-temple',
    category: 'pharaonic',
    isDarkSlide: true,
    name: { ar: 'معبد الكرنك اللازوردي', en: 'Karnak Lapis & Gold' },
    desc: { ar: 'لازوردي فرعوني داكن وذهب ملكي مهيب', en: 'Deep Egyptian lapis lazuli & temple gold' },
    colors: {
      primary: '#0B1D42',
      secondary: '#132D63',
      accent: '#E8B838',
      accentSoft: '#162C59',
      bg: '#0E2148',
      surface: '#152E60',
      text: '#FDF8EC',
      muted: '#D1DBF0',
      border: '#E8B838'
    }
  },
  {
    id: 'pharaonic-luxor-turquoise',
    frameStyle: 'pharaonic-papyrus',
    category: 'pharaonic',
    isDarkSlide: false,
    name: { ar: 'الأقصر رملي وفيروزي', en: 'Luxor Sandstone & Turquoise' },
    desc: { ar: 'رملي معبدي وفيروزي نيلي بإطار مصري قديم', en: 'Temple sandstone, Nile turquoise & antique gold' },
    colors: {
      primary: '#0D5E66',
      secondary: '#137A85',
      accent: '#C99326',
      accentSoft: '#F5EFE0',
      bg: '#FAF4E8',
      surface: '#F3EBDC',
      text: '#1D221F',
      muted: '#525E59',
      border: '#C99326'
    }
  }
];

export const WORKFLOW_RECOMMENDED_THEMES = {
  presentations: [
    'royal-navy-gold',
    'pitch-obsidian-gold',
    'minimal-swiss-blue',
    'islamic-umayyad',
    'pharaonic-papyrus-gold',
    'consulting-slate'
  ],
  lectures: [
    'academic-sapphire',
    'islamic-umayyad',
    'islamic-abbasid',
    'trainer-emerald',
    'pharaonic-papyrus-gold',
    'warm-parchment'
  ],
  design: [
    'gallery-noir-art',
    'pharaonic-lapis-temple',
    'islamic-ottoman',
    'innovator-violet',
    'creative-coral-studio'
  ],
  apps: [
    'blueprint-architect',
    'dev-cyber-dark',
    'minimal-swiss-blue',
    'innovator-violet',
    'consulting-slate'
  ],
  documents: [
    'ats-clean-mono',
    'royal-navy-gold',
    'diplomatic-burgundy',
    'islamic-abbasid',
    'consulting-slate'
  ],
  content: [
    'creative-coral-studio',
    'innovator-violet',
    'pharaonic-luxor-turquoise',
    'islamic-ottoman',
    'pitch-obsidian-gold'
  ],
  research: [
    'research-sage',
    'islamic-abbasid',
    'islamic-andalusian',
    'warm-parchment',
    'pharaonic-papyrus-gold',
    'academic-sapphire'
  ],
  business: [
    'finance-forest-gold',
    'consulting-slate',
    'royal-navy-gold',
    'pitch-obsidian-gold',
    'minimal-swiss-blue'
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

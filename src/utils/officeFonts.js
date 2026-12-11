// The studio preview uses web fonts (Cairo, Tajawal, Amiri…), but a Word or
// PowerPoint file only shows them if the reader has them installed — most
// Office machines do not. PowerPoint then substitutes a font that lacks the ◆
// bullet and drew Arabic-context digits as "Ċ / Đ". Exports therefore name a
// font that ships with Office on Windows and Mac and covers Arabic.

const OFFICE_FONT = {
  Cairo: 'Arial',
  Tajawal: 'Arial',
  Amiri: 'Times New Roman',
  'Plus Jakarta Sans': 'Calibri'
};

// Fonts every Office install has; anything else (an older saved choice, a
// future web font) falls back so the substitution glyph bugs cannot return.
const OFFICE_SAFE = new Set(['Arial', 'Calibri', 'Times New Roman', 'Tahoma', 'Segoe UI']);

export function officeFontFor(webFont, isArabic) {
  if (webFont && OFFICE_FONT[webFont]) return OFFICE_FONT[webFont];
  if (OFFICE_SAFE.has(webFont)) return webFont;
  return isArabic ? 'Arial' : 'Calibri';
}

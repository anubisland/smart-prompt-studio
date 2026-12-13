// Pure helpers that turn pdf.js text items into readable lines. Kept apart
// from the loader (src/skills/pdfExtractor.js) so they can be tested without
// a PDF or a worker.

const ARABIC = /[؀-ۿ]/;
const ARABIC_WORD = /[ء-ي]{4,}/g;
const BIDI_MARKS = /[‎‏‪-‮⁦-⁩]/g;

// Arabic presentation forms (ﻣ ﺤ ﻤ ﺪ, ﻻ) → standard letters, and stray bidi
// control marks removed. NFKC also unfolds ligatures such as ﷺ / ﷲ into words.
// Word's PDFs store the lam-alef-with-hamza ligature (ﻹ ﻷ ﻵ) as «إل»
// (alef first), so «الإمام» came out «اإلمام» and «الأحاديث» «األحاديث».
// Only right after an alef: «اإ» never occurs in correct Arabic, while «لأل»
// does («الألوان»), so «لإلمام» is left as is rather than risk real words.
const SWAPPED_LAM_ALEF = /(\u0627)([\u0622\u0623\u0625])\u0644/g;

export function normalizeGlyphs(text = '') {
  return String(text).normalize('NFKC').replace(BIDI_MARKS, '').replace(SWAPPED_LAM_ALEF, '$1\u0644$2');
}

// Some PDFs store Arabic in visual order, so a line reads backwards: the
// article «ال» shows up at the END of words («باتكلا» for «الكتاب»).
export function looksReversed(line = '') {
  const words = line.match(ARABIC_WORD) || [];
  const starts = words.filter((w) => w.startsWith('ال')).length;
  const ends = words.filter((w) => w.endsWith('لا')).length;
  return ends >= 2 && ends > starts * 2;
}

const MIRROR = { '(': ')', ')': '(', '[': ']', ']': '[', '{': '}', '}': '{', '«': '»', '»': '«', '﴿': '﴾', '﴾': '﴿' };

// Reverses the characters of a visually stored line, then puts Latin and
// digit runs (which were stored left-to-right) and brackets back the right way.
export function unreverseLine(line = '') {
  const flipped = Array.from(line).reverse().map((c) => MIRROR[c] || c).join('');
  return flipped.replace(/[A-Za-z0-9٠-٩.,:%/\-]+/g, (run) => Array.from(run).reverse().join(''));
}

const itemX = (it) => it.transform[4];
const itemY = (it) => it.transform[5];
const itemH = (it) => Math.abs(it.transform[3]) || it.height || 10;

// Groups items that share a baseline (within half a line height).
function groupByBaseline(items) {
  const lines = [];
  for (const it of items) {
    const y = itemY(it);
    const line = lines.find((l) => Math.abs(l.y - y) <= Math.max(2, itemH(it) * 0.5));
    if (line) line.items.push(it);
    else lines.push({ y, h: itemH(it), items: [it] });
  }
  return lines.sort((a, b) => b.y - a.y);
}

// Joins one line's items in reading order, adding a space only where the
// glyphs are visibly apart (pdf.js often splits a word into several items).
function joinLine(line) {
  const rtl = line.items.some((it) => ARABIC.test(it.str));
  const items = [...line.items].sort((a, b) => (rtl ? itemX(b) - itemX(a) : itemX(a) - itemX(b)));
  let out = '';
  let prev = null;
  for (const it of items) {
    if (prev) {
      const gap = rtl ? itemX(prev) - (itemX(it) + (it.width || 0)) : itemX(it) - (itemX(prev) + (prev.width || 0));
      if (gap > line.h * 0.15 && !/\s$/.test(out) && !/^\s/.test(it.str)) out += ' ';
    }
    out += it.str;
    prev = it;
  }
  return out.replace(/\s+/g, ' ').trim();
}

// One page of pdf.js text items → text, with a blank line where the vertical
// gap is clearly larger than a normal line (a new paragraph).
export function itemsToText(items = []) {
  const usable = items.filter((it) => it && typeof it.str === 'string' && it.str.trim() && Array.isArray(it.transform));
  const lines = groupByBaseline(usable);
  const out = [];
  lines.forEach((line, i) => {
    let text = normalizeGlyphs(joinLine(line));
    if (looksReversed(text)) text = unreverseLine(text);
    if (!text) return;
    const gap = i > 0 ? lines[i - 1].y - line.y : 0;
    if (i > 0 && gap > line.h * 1.9) out.push('');
    out.push(text);
  });
  return out.join('\n');
}

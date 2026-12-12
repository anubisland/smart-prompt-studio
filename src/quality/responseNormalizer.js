import { isSurahName } from './surahNames';

// Repairs the common ways chat models drift from the output contract before
// the text reaches the parser. Pure: returns the repaired text plus the list
// of fixes applied, so the studio can tell the user what it changed.

const PREAMBLE_LIMIT = 400; // longer leading prose is probably real content

function unwrapWholeFence(text, fixes) {
  const m = text.match(/^```[a-zA-Z]*\s*\n([\s\S]*?)\n```\s*$/);
  if (!m) return text;
  fixes.push('unwrappedFence');
  return m[1].trim();
}

function dropReasoning(text, fixes) {
  // DeepSeek R1 (and some others) paste their hidden reasoning first.
  const out = text.replace(/<think>[\s\S]*?<\/think>\s*/gi, '').trim();
  if (out === text) return text;
  fixes.push('droppedReasoning');
  return out;
}

// A colon or dash is required: "Slide 2.5 shows…" in a sentence is not a heading.
const SLIDE_HEADING = /^[ \t]*(?:#{1,6}[ \t]*)?\*{0,2}(?:slide|الشريحة|شريحة)[ \t]*[\d٠-٩]+[ \t]*\*{0,2}[ \t]*[:：\-–—][ \t]*(.+?)[ \t]*$/gim;

function normalizeSlideHeadings(text, fixes) {
  // Gemini writes "**Slide 1: Title**" instead of "## Title". The first one
  // becomes the deck title unless the reply already has a "# " heading.
  let first = !/^#\s+\S/m.test(text);
  const out = text.replace(SLIDE_HEADING, (_, title) => {
    const clean = title.replace(/^\*+|\*+$/g, '').trim();
    const hashes = first ? '#' : '##';
    first = false;
    return `${hashes} ${clean}`;
  });
  if (out !== text) fixes.push('normalizedSlideHeadings');
  return out;
}

function normalizeSpeakerNotes(text, fixes) {
  // "*Speaker Notes:* …" or a bare "ملاحظات المتحدث: …" line → "> …" note
  const out = text.replace(
    // The colon is required, so a sentence that merely starts with
    // "Speaker notes are…" is left alone.
    /^[ \t]*[*_]*(speaker notes|presenter notes|ملاحظات المتحدث)[ \t]*(?::[*_]*|[*_]+:)[ \t]*/gim,
    (_, label) => `> ${label}: `
  );
  // A label alone on its line ("**Speaker Notes:**" then the notes below):
  // pull the next line into the note so it is not read as slide body text.
  const joined = out.replace(/^(> [^\n]*:[ \t]*)\n(?!\s*$|#|---|\[LAYOUT)([^\n]+)/gm, '$1$2');
  if (joined !== text) fixes.push('normalizedSpeakerNotes');
  return joined;
}

function dropPreamble(text, fixes) {
  const start = text.search(/^(\[LAYOUT:|#{1,6}\s|```)/m);
  if (start <= 0 || start > PREAMBLE_LIMIT) return text;
  fixes.push('droppedPreamble');
  return text.slice(start);
}

function dropClosingChatter(text, fixes) {
  // e.g. "Let me know if you'd like any changes!" after the last section
  // Only offers about the reply itself; a marketing CTA such as "Do you want
  // to grow your sales?" or «هل ترغب في معرفة المزيد؟» is real content.
  const m = text.match(
    /\n+(?:[-*_]{3,}\s*\n+)?((?:let me know|i hope|feel free|would you like me|would you like (?:(?:a|an|another) [^?\n]{0,40}(?:version|summary|draft|slide|deck|outline)|any changes|to (?:adjust|change|expand|modify))|do you want me|shall i|هل (?:تريد|ترغب)(?:ين)? (?:أن أ|مني|في )?(?:إضافة|تعديل|توسيع|تغيير|أن أ|مني)|أتمنى أن|إذا أردت|لا تتردد)[^\n]*)\s*$/i
  );
  if (!m) return text;
  fixes.push('droppedClosingChatter');
  return text.slice(0, m.index).trim();
}

function normalizeSeparators(text, fixes) {
  const out = text.replace(/^[ \t]*(\*{3,}|_{3,}|-{4,})[ \t]*$/gm, '---');
  if (out !== text) fixes.push('normalizedSeparators');
  return out;
}

function normalizeLayoutTags(text, fixes) {
  // **[LAYOUT: kpi]**, `[LAYOUT: KPI]`, [ layout : kpi ] → [LAYOUT: KPI]
  const out = text.replace(
    /^[ \t]*[*`_]*\[\s*layout\s*:\s*([a-z_ ]+?)\s*\][*`_]*[ \t]*$/gim,
    (_, name) => `[LAYOUT: ${name.trim().toUpperCase().replace(/\s+/g, '_')}]`
  );
  if (out !== text) fixes.push('normalizedLayoutTags');
  return out;
}

// "لِيَبْلُوَكُمْ…" (سورة هود، الآية 7)  →  ﴿لِيَبْلُوَكُمْ…﴾ [هود: 7]
// A lead-in label such as «جملة قرآنية محورية:» is dropped; «قال تعالى:» is kept.
const QUOTED_VERSE =
  /(?:(?:جملة|آية)\s+قرآنية(?:\s+محورية)?\s*:\s*)?["“”«]\s*([^"“”«»\n]{3,400}?)\s*["“”»]\s*[(\[]\s*(?:سورة\s+)?([\u0600-\u06FF ]{2,20}?)\s*[،,:]\s*(?:الآيات|الآية|آيات|آية)?\s*([\d٠-٩]+(?:\s*[-–]\s*[\d٠-٩]+)?)\s*[)\]]/g;

function normalizeQuranQuotes(text, fixes) {
  // Only a real surah name makes it a verse; any other source (a hadith
  // collection, an author, a year) leaves the quotation untouched.
  const out = text.replace(QUOTED_VERSE, (whole, verse, surah, ayah) =>
    isSurahName(surah) ? `﴿${verse.trim()}﴾ [${surah.trim()}: ${ayah.replace(/\s+/g, '')}]` : whole
  );
  if (out !== text) fixes.push('normalizedQuranQuotes');
  return out;
}

export function normalizeResponse(raw = '', { slides = true } = {}) {
  const fixes = [];
  let text = raw.replace(/\r\n/g, '\n').replace(/\u200f|\u200e|\ufeff/g, '').trim();
  if (!text) return { text: '', fixes };
  // Order matters: reasoning goes first; tags and slide headings are then
  // normalized so a decorated **[layout: x]** or "**Slide 1: …**" counts as
  // the start of content. The preamble and sign-off around a fenced reply
  // must both go before the fence can be unwrapped.
  text = dropReasoning(text, fixes);
  text = normalizeLayoutTags(text, fixes);
  if (slides) {
    text = normalizeSlideHeadings(text, fixes);
    text = normalizeSpeakerNotes(text, fixes);
  }
  text = dropPreamble(text, fixes);
  text = dropClosingChatter(text, fixes);
  text = unwrapWholeFence(text, fixes);
  text = normalizeSeparators(text, fixes);
  text = normalizeQuranQuotes(text, fixes);
  return { text, fixes };
}

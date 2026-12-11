// Branding lines that mix Arabic and Latin text. In a right-to-left paragraph,
// neutral characters (spaces, •, |, /) between the two scripts get reordered,
// which scrambled the PowerPoint cover ("ANUBISLANDصانع…") and flipped slide
// numbers ("6 / 1"). Arabic goes first, and each separator is pinned to the
// right-to-left direction with a Right-to-Left Mark.

const RLM = '\u200F';
const SEP = (s, isArabic) => (isArabic ? ` ${RLM}${s}${RLM} ` : ` ${s} `);

export function brandKicker(workflowTitle, isArabic) {
  return isArabic ? `${workflowTitle}${SEP('•', true)}ANUBISLAND` : `ANUBISLAND${SEP('•', false)}${workflowTitle}`;
}

export function brandFooter(isArabic) {
  return isArabic
    ? `جسر البرومبت الذكي${SEP('|', true)}Smart Prompt Bridge`
    : `Smart Prompt Bridge${SEP('|', false)}جسر البرومبت الذكي`;
}

export function slideFooter(index, total, isArabic) {
  return isArabic
    ? `الشريحة ${index} من ${total}${SEP('•', true)}جسر البرومبت الذكي`
    : `${index} / ${total}${SEP('•', false)}Smart Prompt Bridge`;
}

// "الذكاء الضيق (Narrow AI)": PowerPoint and Word do not pair brackets the way
// browsers do, so parentheses around a Latin phrase inside Arabic text could
// land on the wrong sides. An RLM just outside each bracket ties both of them
// to the right-to-left paragraph. Export-only: the preview never sees it.
const ARABIC = /[\u0600-\u06FF]/;

// Used by the exporter to lay out an all-English paragraph left-to-right in an
// Arabic deck (an image prompt), where RTL layout scrambled its punctuation.
export const hasArabic = (text) => typeof text === 'string' && ARABIC.test(text);

export function isolateLatinParens(text) {
  if (typeof text !== 'string') return text;
  // Leave inline code (`fn(x)`) untouched: it is split out and kept as-is.
  return text
    .split(/(`[^`]*`)/)
    .map((part) =>
      // Marks inside the brackets too: "(Hook — 5 دقائق)" starts with Latin,
      // which otherwise flips the bracket pair in PowerPoint.
      part.startsWith('`') ? part : part.replace(/\(([^()\n]*[A-Za-z][^()\n]*)\)/g, `${RLM}(${RLM}$1${RLM})${RLM}`)
    )
    .join('');
}

// Note: LRE/PDF embedding and per-run language tags were tried for Latin
// words inside Arabic lines ("3D Clay", "#A4D3F0") and both rendered worse in
// PowerPoint, so only the bracket marks below are applied.
const bidiFix = (t) => isolateLatinParens(t);
const fixAll = (list) => list.map(bidiFix);
const fixTable = (t) => ({ headers: fixAll(t.headers), rows: t.rows.map(fixAll) });

export function bidiSafeSlide(slide) {
  if (!slide.isArabic) return slide;
  return {
    ...slide,
    title: bidiFix(slide.title),
    subtitle: bidiFix(slide.subtitle),
    bullets: fixAll(slide.bullets || []),
    kpis: (slide.kpis || []).map((k) => ({ ...k, label: bidiFix(k.label) })),
    columns: (slide.columns || []).map((c) => ({ ...c, heading: bidiFix(c.heading), items: fixAll(c.items || []) })),
    table: slide.table && fixTable(slide.table),
    extraTables: (slide.extraTables || []).map(fixTable)
  };
}

export function bidiSafeDocument(parsed) {
  if (!parsed.isArabic) return parsed;
  const block = (b) => {
    if (b.type === 'code') return b;
    return {
      ...b,
      ...(b.text !== undefined && { text: bidiFix(b.text) }),
      ...(b.items && { items: fixAll(b.items) }),
      ...(b.headers && { headers: fixAll(b.headers), rows: b.rows.map(fixAll) })
    };
  };
  return { ...parsed, title: bidiFix(parsed.title), subtitle: bidiFix(parsed.subtitle), blocks: parsed.blocks.map(block) };
}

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
export function isolateLatinParens(text) {
  if (typeof text !== 'string') return text;
  // Leave inline code (`fn(x)`) untouched: it is split out and kept as-is.
  return text
    .split(/(`[^`]*`)/)
    .map((part) =>
      part.startsWith('`') ? part : part.replace(/\(([^()\n]*[A-Za-z][^()\n]*)\)/g, `${RLM}($1)${RLM}`)
    )
    .join('');
}

const fixAll = (list) => list.map(isolateLatinParens);

export function bidiSafeSlide(slide) {
  if (!slide.isArabic) return slide;
  return {
    ...slide,
    title: isolateLatinParens(slide.title),
    subtitle: isolateLatinParens(slide.subtitle),
    bullets: fixAll(slide.bullets || []),
    kpis: (slide.kpis || []).map((k) => ({ ...k, label: isolateLatinParens(k.label) })),
    columns: (slide.columns || []).map((c) => ({ ...c, heading: isolateLatinParens(c.heading), items: fixAll(c.items || []) })),
    table: slide.table && { headers: fixAll(slide.table.headers), rows: slide.table.rows.map(fixAll) }
  };
}

export function bidiSafeDocument(parsed) {
  if (!parsed.isArabic) return parsed;
  const block = (b) => {
    if (b.type === 'code') return b;
    return {
      ...b,
      ...(b.text !== undefined && { text: isolateLatinParens(b.text) }),
      ...(b.items && { items: fixAll(b.items) }),
      ...(b.headers && { headers: fixAll(b.headers), rows: b.rows.map(fixAll) })
    };
  };
  return { ...parsed, title: isolateLatinParens(parsed.title), subtitle: isolateLatinParens(parsed.subtitle), blocks: parsed.blocks.map(block) };
}

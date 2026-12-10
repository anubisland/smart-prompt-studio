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

function dropPreamble(text, fixes) {
  const start = text.search(/^(\[LAYOUT:|#{1,6}\s|```)/m);
  if (start <= 0 || start > PREAMBLE_LIMIT) return text;
  fixes.push('droppedPreamble');
  return text.slice(start);
}

function dropClosingChatter(text, fixes) {
  // e.g. "Let me know if you'd like any changes!" after the last section
  const m = text.match(/\n+(?:[-*_]{3,}\s*\n+)?((?:let me know|i hope|feel free|هل تريد|أتمنى|إذا أردت|لا تتردد)[^\n]*)\s*$/i);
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

export function normalizeResponse(raw = '') {
  const fixes = [];
  let text = raw.replace(/\r\n/g, '\n').replace(/\u200f|\u200e|\ufeff/g, '').trim();
  if (!text) return { text: '', fixes };
  // Order matters: tags are normalized first so a decorated **[layout: x]**
  // counts as the start of content, and the preamble goes before the fence
  // that usually follows it can be unwrapped.
  text = normalizeLayoutTags(text, fixes);
  text = dropPreamble(text, fixes);
  text = unwrapWholeFence(text, fixes);
  text = dropClosingChatter(text, fixes);
  text = normalizeSeparators(text, fixes);
  return { text, fixes };
}

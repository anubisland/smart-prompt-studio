// Small deterministic text probes shared by the content rubrics. Everything
// here reads Markdown as the AI wrote it; no scores, only facts.

export const toLatinDigits = (s = '') => s.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));

export const has = (text, re) => re.test(text);

// Splits Markdown into { heading, level, body } by ## / ### headings.
export function sectionsOf(text) {
  const out = [];
  let cur = { heading: '', level: 0, body: [] };
  for (const line of text.split('\n')) {
    const m = line.match(/^(#{1,4})\s+(.+)/);
    if (m) {
      out.push(cur);
      cur = { heading: m[2].replace(/\*\*/g, '').trim(), level: m[1].length, body: [] };
    } else cur.body.push(line);
  }
  out.push(cur);
  return out.map((s) => ({ ...s, body: s.body.join('\n') })).filter((s) => s.heading || s.body.trim());
}

// Every section with the text of its deeper sub-sections folded into its body
// ("## المحور الأول" keeps its "### مثال عملي"). `skip` drops sub-sections
// whose heading matches (e.g. an answer key under the questions).
export function sectionsWithChildren(text, skip = null) {
  const all = sectionsOf(text);
  return all.map((s, i) => {
    const parts = [s.body];
    for (let k = i + 1; k < all.length && (all[k].level > s.level || !all[k].heading); k += 1) {
      if (!(skip && skip.test(all[k].heading))) parts.push(`${all[k].heading}\n${all[k].body}`);
    }
    return { ...s, body: parts.join('\n') };
  });
}

// The body under the first heading matching re, including its sub-headings.
export function sectionBody(text, re, skip = null) {
  return sectionsWithChildren(text, skip).find((s) => s.heading && re.test(s.heading))?.body || '';
}

export const listItems = (body = '') =>
  body.split('\n').map((l) => l.trim()).filter((l) => /^([-*•]|\d+[.)]|[٠-٩]+[.)])\s+/.test(l));

// List items that are not nested (answer options under a question are not
// questions of their own).
export const topLevelItems = (body = '') =>
  body.split('\n').filter((l) => /^([-*•]|\d+[.)]|[٠-٩]+[.)])\s+/.test(l));

export const tableRows = (body = '') =>
  body.split('\n').map((l) => l.trim()).filter((l) => l.startsWith('|') && !/^\|[\s:|-]+\|$/.test(l));

export const hasTable = (text) => tableRows(text).length >= 2;

export const lineWith = (text, re) => text.split('\n').find((l) => re.test(l)) || '';

export const hasNumber = (s) => /\d/.test(toLatinDigits(s));

// Builds one checklist item.
export const item = (id, label, pass, detail) => ({ id, label, pass: Boolean(pass), detail });

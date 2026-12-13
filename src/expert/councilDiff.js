// What actually differs between council replies, computed locally: which
// sections/axes each reply has, how deep each one goes, and how many verses,
// hadith, examples and questions each carries — written as plain sentences.
// It also proposes a per-section choice and, after the merge, says what
// changed. No scores, only facts the user can check.
import { sectionsWithChildren } from './rubrics/textChecks';

const DIACRITICS = /[ً-ٰٟـ]/g;
const ORDINAL = /^(?:المحور|محور|الجزء|القسم|الفصل|الباب|axis|module|part|section|chapter)?\s*(?:(?:(?:ال)?(?:أول|اول|ثاني|ثالث|رابع|خامس|سادس|سابع|ثامن|تاسع|عاشر)|first|second|third|fourth|fifth|sixth|[\d٠-٩]+)(?=[\s:：.\-–—)]|$))?\s*[:：.\-–—)]?\s*/i;

const words = (s = '') => s.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;

// «المحور الأول: معنى الاسم» and «المحور الثاني — معنى الاسم» share a key.
export function headingKey(heading = '') {
  return heading.replace(DIACRITICS, '').replace(/[*_`#]/g, '').trim().replace(ORDINAL, '').replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/).filter(Boolean).map((w) => w.replace(/^ال(?=\S{2})/, '').toLowerCase()).join(' ');
}

function similar(a, b) {
  if (!a || !b) return a === b;
  const A = new Set(a.split(' '));
  const B = new Set(b.split(' '));
  const common = [...A].filter((w) => B.has(w)).length;
  return common / Math.min(A.size, B.size) >= 0.6;
}

// The level that divides the reply into its main parts: the highest heading
// level used at least twice (## in most replies; # titles are skipped).
export function mainSections(text = '') {
  const all = sectionsWithChildren(text).filter((s) => s.heading && s.level > 1);
  const levels = [2, 3, 4].filter((l) => all.filter((s) => s.level === l).length >= 2);
  const level = levels[0] || 2;
  return all.filter((s) => s.level === level).map((s) => ({ title: s.heading, key: headingKey(s.heading), words: words(s.body), level }));
}

const COUNTERS = [
  { id: 'verses', ar: 'الآيات', en: 'verses', re: /﴿[^﴾]+﴾/g },
  { id: 'hadith', ar: 'الأحاديث', en: 'hadith', re: /(رواه|أخرجه|متفق عليه|صحيح البخاري|صحيح مسلم|narrated by|reported by)/gi },
  { id: 'examples', ar: 'الأمثلة', en: 'examples', re: /(مثال|أمثلة|على سبيل المثال|example|e\.g\.)/gi },
  { id: 'questions', ar: 'الأسئلة', en: 'questions', re: /[؟?]\s*(?:[*_]*)\s*$/gm }
];

export const countItems = (text = '') => Object.fromEntries(COUNTERS.map((c) => [c.id, (text.match(c.re) || []).length]));

// Rows: one per distinct section across all replies, in first-seen order.
function sectionRows(perReply) {
  const rows = [];
  perReply.forEach((sections, r) => {
    for (const s of sections) {
      let row = rows.find((x) => similar(x.key, s.key) && x.words[r] == null);
      if (!row) {
        row = { key: s.key, title: s.title, words: perReply.map(() => null) };
        rows.push(row);
      }
      row.words[r] = (row.words[r] || 0) + s.words;
      row.at = row.at || perReply.map(() => []);
      row.at[r].push(perReply[r].indexOf(s));
    }
  });
  return rows.map((row) => ({ ...row, present: row.words.map((w) => w != null) }));
}

const DEPTH_GAP = 1.6; // one reply goes clearly deeper than another

// Sections are matched by topic, not by number, so «المحور الأول» in one
// reply can be «المحور الثاني» in another: name the topic without its number.
const topicOf = (title) => title.replace(/[*_`]/g, '').trim().replace(ORDINAL, '').trim() || title;

function sectionSentences(rows, name) {
  const out = [];
  for (const raw of rows) {
    const row = { ...raw, title: topicOf(raw.title) };
    const has = row.present.map((p, i) => (p ? i : -1)).filter((i) => i >= 0);
    const lacks = row.present.map((p, i) => (p ? -1 : i)).filter((i) => i >= 0);
    if (lacks.length) {
      const who = has.map((i) => name(i));
      out.push({
        ar: `${who.map((n) => n.ar).join(' و')} ${has.length > 1 ? 'تتناول' : 'يتناول'} «${row.title}» ولا يقابله قسم في ${lacks.map((i) => name(i).ar).join(' و')}.`,
        en: `${who.map((n) => n.en).join(' and ')} ${has.length > 1 ? 'cover' : 'covers'} "${row.title}", with no matching section in ${lacks.map((i) => name(i).en).join(' and ')}.`
      });
      continue;
    }
    const ws = row.words;
    const max = Math.max(...ws);
    const min = Math.min(...ws);
    if (min > 0 && max / min >= DEPTH_GAP) {
      const deep = ws.indexOf(max);
      const thin = ws.indexOf(min);
      out.push({
        ar: `«${row.title}» أعمق في ${name(deep).ar} (${max} كلمة مقابل ${min} في ${name(thin).ar}).`,
        en: `"${row.title}" goes deeper in ${name(deep).en} (${max} words vs ${min} in ${name(thin).en}).`
      });
    }
  }
  return out;
}

function countSentences(counts, name) {
  return COUNTERS.filter((c) => new Set(counts.map((k) => k[c.id])).size > 1).map((c) => ({
    ar: `عدد ${c.ar}: ${counts.map((k, i) => `${name(i).ar} ${k[c.id]}`).join('، ')}.`,
    en: `Number of ${c.en}: ${counts.map((k, i) => `${name(i).en} ${k[c.id]}`).join(', ')}.`
  }));
}

// names: [{ ar, en }] per reply, e.g. «الرد 2 (Gemini)».
export function diffReplies(texts, names) {
  const name = (i) => names?.[i] || { ar: `الرد ${i + 1}`, en: `Reply ${i + 1}` };
  const rows = sectionRows(texts.map((t) => mainSections(t)));
  const counts = texts.map((t) => countItems(t));
  return { rows, counts, sentences: [...sectionSentences(rows, name), ...countSentences(counts, name)] };
}

// Default per section: the only reply that has it; otherwise the deeper one,
// or 'merge' when both are about as deep.
export function defaultChoices(diff) {
  return diff.rows.map((row) => {
    const has = row.words.map((w, i) => (w == null ? -1 : i)).filter((i) => i >= 0);
    if (has.length === 1) return has[0];
    const ws = has.map((i) => row.words[i]);
    const max = Math.max(...ws);
    const min = Math.min(...ws);
    return min > 0 && max / min < 1.3 ? 'merge' : has[ws.indexOf(max)];
  });
}

// The raw Markdown of each main section of a reply, in order, plus what comes
// before the first one (title and intro line).
function splitMain(text, level) {
  const lines = text.split('\n');
  const parts = [{ head: true, lines: [] }];
  let inFence = false;
  for (const line of lines) {
    if (/^\s*```/.test(line)) inFence = !inFence;
    if (!inFence && new RegExp(`^#{${level}}\\s+\\S`).test(line)) parts.push({ lines: [] });
    parts[parts.length - 1].lines.push(line);
  }
  return parts.map((p) => p.lines.join('\n').trim());
}

// What of reply `r` the merge actually needs: the sections the user chose from
// it (or chose to merge), so a long reply 2 is not cut off before the very
// axes the user picked from it. Reply `base` also keeps its title block.
export function selectedSections(text, r, diff, choices, base) {
  const main = mainSections(text);
  if (!diff?.rows?.length || !choices || !main.length) return text.trim();
  const chunks = splitMain(text, main[0].level);
  const keep = new Set();
  diff.rows.forEach((row, k) => {
    if (choices[k] === r || choices[k] === 'merge') (row.at?.[r] || []).forEach((i) => keep.add(i));
  });
  const picked = [r === base ? chunks[0] : '', ...chunks.slice(1).filter((_, i) => keep.has(i))].filter(Boolean);
  return picked.join('\n\n');
}

// After the merged reply is pasted back: sections gained over reply 1,
// sections dropped from every input, and verses kept letter for letter.
export function mergeSummary(merged, inputs) {
  const mergedKeys = mainSections(merged).map((s) => s.key);
  const baseKeys = mainSections(inputs[0] || '').map((s) => s.key);
  const inputRows = sectionRows(inputs.map((t) => mainSections(t)));
  const gained = mainSections(merged).filter((s) => !baseKeys.some((k) => similar(k, s.key))).map((s) => s.title);
  const dropped = inputRows.filter((r) => !mergedKeys.some((k) => similar(k, r.key))).map((r) => r.title);
  const verses = [...new Set(inputs.flatMap((t) => t.match(/﴿[^﴾]+﴾/g) || []))];
  const keptVerses = verses.filter((v) => merged.includes(v)).length;
  return { gained, dropped, verses: verses.length, keptVerses, counts: countItems(merged), words: words(merged), inputWords: inputs.map(words) };
}

// Splits a long book into parts small enough for one free-tier AI chat each.
// Prefers real chapter boundaries; falls back to paragraph and sentence breaks
// so no part is cut mid-sentence.

export const PART_SIZES = { small: 2500, medium: 5000, large: 10000 }; // words

// Long-context models take bigger parts, so fewer round-trips for the user.
export function suggestedPartSize(modelId) {
  return ['gemini', 'claude'].includes(modelId) ? 'large' : 'medium';
}

const CHAPTER_LINE =
  /^(#{1,3}\s+\S.*|(?:الباب|الفصل|المبحث|المقالة|الجزء|القسم|الكتاب)\s+\S.{0,70}|(?:chapter|part|section|book)\s+[\dIVXLC]+\b.{0,70})$/i;

const countWords = (text) => (text.match(/\S+/g) || []).length;

function splitIntoSections(text) {
  const sections = [];
  let current = { title: '', lines: [] };
  for (const line of text.split('\n')) {
    const trimmed = line.trim();
    if (trimmed.length <= 80 && CHAPTER_LINE.test(trimmed)) {
      if (current.lines.join('').trim()) sections.push(current);
      current = { title: trimmed.replace(/^#+\s+/, ''), lines: [line] };
    } else {
      current.lines.push(line);
    }
  }
  if (current.lines.join('').trim()) sections.push(current);
  return sections.map((s) => ({ title: s.title, text: s.lines.join('\n').trim() }));
}

// Break one oversized piece at the largest natural boundary that works.
function splitOversized(text, maxWords) {
  const boundaries = [/\n\s*\n/, /\n/, /(?<=[.!?؟。])\s+/];
  for (const boundary of boundaries) {
    const units = text.split(boundary).filter((u) => u.trim());
    if (units.length < 2) continue;
    const joiner = boundary.source.includes('\\n\\s*\\n') ? '\n\n' : boundary.source === '\\n' ? '\n' : ' ';
    const pieces = [];
    let buf = [];
    let words = 0;
    for (const unit of units) {
      const w = countWords(unit);
      if (words + w > maxWords && buf.length) {
        pieces.push(buf.join(joiner));
        buf = [];
        words = 0;
      }
      buf.push(unit);
      words += w;
    }
    if (buf.length) pieces.push(buf.join(joiner));
    if (pieces.every((p) => countWords(p) <= maxWords * 1.2)) return pieces;
    return pieces.flatMap((p) => (countWords(p) > maxWords * 1.2 ? splitOversized(p, maxWords) : [p]));
  }
  // A single run-on block with no breaks at all: cut by word count.
  const words = text.split(/\s+/);
  const pieces = [];
  for (let i = 0; i < words.length; i += maxWords) pieces.push(words.slice(i, i + maxWords).join(' '));
  return pieces;
}

export function splitBook(rawText, maxWords = PART_SIZES.medium) {
  const text = (rawText || '').replace(/\r\n/g, '\n').trim();
  if (!text) return [];

  // 1. Oversized chapters become several pieces that keep the chapter title.
  const pieces = splitIntoSections(text).flatMap((section) => {
    if (countWords(section.text) <= maxWords) return [{ titles: [section.title], text: section.text }];
    const chunks = splitOversized(section.text, maxWords);
    return chunks.map((chunk, i) => ({
      titles: [section.title ? `${section.title} (${i + 1}/${chunks.length})` : ''],
      text: chunk
    }));
  });

  // 2. Small neighbouring chapters are packed together into one part.
  const parts = [];
  for (const piece of pieces) {
    const last = parts[parts.length - 1];
    if (last && countWords(last.text) + countWords(piece.text) <= maxWords) {
      last.text += `\n\n${piece.text}`;
      last.titles.push(...piece.titles);
    } else {
      parts.push({ titles: [...piece.titles], text: piece.text });
    }
  }

  return parts.map((p, i) => ({
    index: i + 1,
    titles: p.titles.filter(Boolean),
    words: countWords(p.text),
    text: p.text
  }));
}

export { countWords };

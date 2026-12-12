// Keeps a pasted reply within a size budget for the merge prompt. It cuts at a
// paragraph boundary and never inside a Quranic verse ﴿ … ﴾.
export const TRIM_MARK = { ar: '[… بقية الرد اختُصرت هنا لطول النص]', en: '[… the rest of this reply was trimmed for length]' };

function safeCut(text, limit) {
  let cut = text.lastIndexOf('\n\n', limit);
  if (cut < limit * 0.5) cut = text.lastIndexOf('\n', limit);
  if (cut < limit * 0.5) cut = limit;
  const open = text.lastIndexOf('﴿', cut);
  if (open > text.lastIndexOf('﴾', cut)) {
    const lineStart = text.lastIndexOf('\n', open);
    cut = lineStart > 0 ? lineStart : open;
  }
  return cut > 0 ? cut : limit;
}

export function trimReply(text, limit, lang = 'ar') {
  const clean = text.trim();
  if (clean.length <= limit) return clean;
  return `${clean.slice(0, safeCut(clean, limit)).trimEnd()}\n\n${TRIM_MARK[lang]}`;
}

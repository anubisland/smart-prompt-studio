// Rules every exported file must pass. Each rule looks at the final text of
// a slide or Word paragraph — what the reader actually sees — so it catches
// problems no matter which part of the pipeline let them through.
// Severity: 'fail' blocks a release, 'warn' is reviewed by eye.

const ARABIC = /[\u0600-\u06FF]/;

export const RULES = [
  {
    id: 'markdown-leftover',
    severity: 'fail',
    test: (t) => /\*\*|(^|\s)#{1,6}\s|\[LAYOUT:|^\|?\s*-{3,}\s*\|/m.test(t),
    message: 'Raw Markdown left in the exported text (**, #, [LAYOUT:] or a table rule).'
  },
  {
    id: 'verse-in-plain-quotes',
    severity: 'fail',
    // A quotation followed by a surah-style reference, but no ﴿ ﴾.
    test: (t) => /["“”«][^"“”«»\n]{3,300}["“”»]\s*[(\[]\s*(?:سورة\s+)?[\u0600-\u06FF ]{2,20}[،,:]\s*(?:الآية\s*)?[\d٠-٩]+/.test(t),
    message: 'A Quran verse appears in ordinary quotation marks instead of ﴿ ﴾.'
  },
  {
    id: 'verse-label',
    severity: 'fail',
    test: (t) => /(?:جملة|آية)\s+قرآنية(?:\s+محورية)?\s*:/.test(t),
    message: 'A verse is introduced by a label such as «جملة قرآنية محورية:».'
  },
  {
    id: 'unbalanced-quran-brackets',
    severity: 'fail',
    test: (t) => (t.match(/﴿/g) || []).length !== (t.match(/﴾/g) || []).length,
    message: 'Unbalanced ﴿ ﴾ brackets.'
  },
  {
    id: 'chatty-text',
    severity: 'fail',
    test: (t) => /^(بالتأكيد|إليك|Sure|Here is|Here's|Certainly)\b/im.test(t) || /let me know|هل تريد أن أ/i.test(t),
    message: 'Chat filler (preamble or sign-off) reached the file.'
  },
  {
    id: 'hex-in-arabic-line',
    severity: 'warn',
    test: (t) => ARABIC.test(t) && /#[0-9A-Fa-f]{6}\b/.test(t),
    message: 'Hex colour code inside an Arabic line (known PowerPoint ordering limit).'
  },
  {
    id: 'digit-latin-in-arabic-line',
    severity: 'warn',
    test: (t) => ARABIC.test(t) && /\b\d+[A-Za-z]/.test(t),
    message: 'A token like "3D" inside an Arabic line (known PowerPoint ordering limit).'
  }
];

export function checkText(text, where) {
  return RULES.filter((r) => r.test(text)).map((r) => ({ rule: r.id, severity: r.severity, where, message: r.message, sample: text.slice(0, 90) }));
}

// Replies that arrive in parts: a long lecture or book summary that the AI
// cut at a clean boundary and ended with a «أكمل» cue. The studio detects the
// cue and merges the next part into the same document.

const CUE = /(نهاية الجزء|الجزء الثاني|الجزء الثالث|الجزء التالي|أكمل الجزء|لمتابعة التلخيص|يتبع في الجزء|—\s*يتبع|اكتب\s*[«"]?أكمل|End of Part|Continue to Part|to be continued|type\s*[«"]?(?:أكمل|continue))/i;

export function hasContinuationCue(text = '') {
  const t = text.trim();
  // Only the last lines: «الجزء الثاني» inside the body is not a cue.
  return Boolean(t) && t.split('\n').slice(-3).some((l) => CUE.test(l));
}

// Drops the cue line(s) at the end of the earlier part, so «اكتب أكمل…» does
// not end up in the exported document.
function stripTrailingCue(text) {
  const lines = text.trim().split('\n');
  while (lines.length && (!lines[lines.length - 1].trim() || CUE.test(lines[lines.length - 1]))) lines.pop();
  return lines.join('\n').trim();
}

// Slides keep their `---` separator between parts; documents just continue.
export function appendContinuation(previous = '', next = '') {
  const head = stripTrailingCue(previous);
  const tail = next.trim();
  if (!head) return tail;
  if (!tail) return head;
  const sep = /\[LAYOUT:/i.test(head) ? '\n\n---\n\n' : '\n\n';
  return `${head}${sep}${tail}`;
}

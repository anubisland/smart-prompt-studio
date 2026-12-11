// One call the studio uses: clean the reply, find what is still wrong, and
// decide whether the user needs to send it back to the AI.
import { normalizeResponse } from './responseNormalizer';
import { validateResponse } from './responseValidator';

// Only content problems the app cannot fix itself are worth a round-trip to
// the AI. Cosmetic notes (e.g. missing speaker notes) are listed but never
// block export.
const needsAi = (issue) => issue.severity !== 'low';

// A reply with no Markdown at all (no headings, lists, tables or code) was
// copied as plain text — selecting the page, or a chat that strips formatting.
// Asking the AI to fix it changes nothing; the fix is to copy it again with
// the chat's copy button.
const MARKDOWN_LINE = /^[ \t]*(#{1,6}\s|[-–*•●▪+]\s|[\d٠-٩]+[.)\-]\s?|\||```|\[LAYOUT:|>|\*\*[^*\n]+\*\*)/m;
const looksUnformatted = (text) =>
  text.split('\n').filter((l) => l.trim()).length >= 4 && !MARKDOWN_LINE.test(text);

export function checkResponse(rawText, workflowId) {
  // Slide-heading rewriting only makes sense where slides are expected.
  const slides = workflowId === 'presentations';
  const { text, fixes } = normalizeResponse(rawText, { slides });
  const issues = validateResponse(text, workflowId);
  const blocking = issues.filter(needsAi);
  let status = blocking.length ? 'needsAi' : issues.length ? 'minorNotes' : 'clean';
  // Re-copying fixes a formatting loss, so that step comes first; the panel
  // still lists any blocking issues below it, so nothing real is hidden.
  if (looksUnformatted(text)) status = 'unformatted';
  return { text, fixes, issues, status, blockingCount: blocking.length };
}

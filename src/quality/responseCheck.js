// One call the studio uses: clean the reply, find what is still wrong, and
// decide whether the user needs to send it back to the AI.
import { normalizeResponse } from './responseNormalizer';
import { validateResponse } from './responseValidator';

// Only content problems the app cannot fix itself are worth a round-trip to
// the AI. Cosmetic notes (e.g. missing speaker notes) are listed but never
// block export.
const needsAi = (issue) => issue.severity !== 'low';

export function checkResponse(rawText, workflowId) {
  const { text, fixes } = normalizeResponse(rawText);
  const issues = validateResponse(text, workflowId);
  const blocking = issues.filter(needsAi);
  return {
    text,
    fixes,
    issues,
    status: blocking.length ? 'needsAi' : issues.length ? 'minorNotes' : 'clean'
  };
}

// Turns the per-part replies into (a) a compact digest for the overview prompt
// and (b) the final document the studio exports.
import { normalizeResponse } from '../quality/responseNormalizer';
import { PART_HEADINGS } from './bookPrompts';

const DIGEST_WORDS_PER_PART = 220;

function sectionBody(text, heading) {
  const lines = text.split('\n');
  const start = lines.findIndex((l) => l.replace(/^#+\s*/, '').trim() === heading);
  if (start === -1) return '';
  const body = [];
  for (const line of lines.slice(start + 1)) {
    if (/^#{1,3}\s/.test(line)) break;
    body.push(line);
  }
  return body.join('\n').trim();
}

const firstWords = (text, n) => {
  const words = text.split(/\s+/);
  return words.length <= n ? text : `${words.slice(0, n).join(' ')} …`;
};

export function cleanPartReply(reply) {
  return normalizeResponse(reply).text;
}

// A part reply is usable when it has some body and did not stop mid-code-fence.
export function isUsablePartReply(reply) {
  const text = cleanPartReply(reply);
  return text.split(/\s+/).length >= 40 && (text.match(/^```/gm) || []).length % 2 === 0;
}

export function buildDigest(partReplies, parts, lang) {
  const h = PART_HEADINGS[lang === 'ar' ? 'ar' : 'en'];
  return partReplies
    .map((reply, i) => {
      const text = cleanPartReply(reply);
      const label = parts[i].titles.join(' — ') || `${lang === 'ar' ? 'الجزء' : 'Part'} ${i + 1}`;
      const core = sectionBody(text, h.core);
      const points = sectionBody(text, h.points);
      // If the model ignored the headings, fall back to the start of its reply.
      const body = core || points ? `${core}\n${points}` : text;
      return `[${i + 1}] ${label}\n${firstWords(body.trim(), DIGEST_WORDS_PER_PART)}`;
    })
    .join('\n\n');
}

export function assembleBook({ overview, partReplies, book, lang }) {
  const isAr = lang === 'ar';
  const head = overview
    ? cleanPartReply(overview)
    : `# ${book.title || (isAr ? 'تلخيص الكتاب' : 'Book Summary')}`;
  const detailsHeading = isAr ? '# التلخيص التفصيلي للأجزاء' : '# Detailed Summary by Part';
  const parts = partReplies.map((r) => cleanPartReply(r)).join('\n\n');
  return `${head}\n\n---\n\n${detailsHeading}\n\n${parts}`.trim();
}

// Checks a (normalized) AI response against the output contract that the
// workflow's prompt asked for. Returns issues only; scoring and wording live
// in qualityScore.js and issueMessages.js.
import { parseSlidesFromMarkdown } from '../utils/markdownParser';

const KNOWN_LAYOUTS = ['COVER', 'KPI', 'TWO_COL', 'TIMELINE', 'TABLE', 'QUOTE', 'BULLETS', 'CLOSING'];
const MAX_BULLET_WORDS = 18;
const MAX_SLIDE_WORDS = 70;

const wordCount = (s) => (s.match(/\S+/g) || []).length;
const issue = (code, severity, extra = {}) => ({ code, severity, ...extra });

// Template words from our own format instructions that an AI sometimes copies
// verbatim instead of writing a real title («## عنوان الشريحة»).
const PLACEHOLDER_TITLES = new Set([
  'عنوان الشريحة', 'عنوان العمود الأول', 'عنوان العمود الثاني', 'عنوان العرض', 'عنوان العرض القوي', 'عنوان قصير',
  'عنوان المحاضرة', 'عنوان المحاضرة الجذاب', 'عنوان التلخيص أو البحث', 'عنوان التقرير التنفيذي', 'عنوان المحور', 'العنوان',
  'slide title', 'column heading', 'main title', 'title', 'engaging lecture title', 'executive report title', 'key point', 'phase'
].map((t) => t.toLowerCase()));

const headingText = (line) => line.replace(/^#{1,4}\s+/, '').replace(/[*_`]/g, '').trim();

// A heading is a placeholder when it is one of the template words, keeps the
// <…> brackets, or is just «المحور الأول: ...» with nothing filled in.
export function placeholderHeadings(text = '') {
  return text.split('\n').filter((l) => /^#{1,4}\s+\S/.test(l)).map(headingText).filter((h) => {
    const bare = h.replace(/[<>]/g, '').replace(/[:：]?\s*(\.{3}|…)\s*$/, '').trim().toLowerCase();
    return PLACEHOLDER_TITLES.has(bare) || /<[^>]{2,}>/.test(h) || /[:：]\s*(\.{3}|…)\s*$/.test(h);
  });
}

function checkCommon(text) {
  const issues = [];
  for (const title of placeholderHeadings(text).slice(0, 3)) issues.push(issue('placeholderTitle', 'medium', { title }));
  if (!/^#\s+\S/m.test(text)) issues.push(issue('missingTitle', 'high'));
  if (wordCount(text) < 80) issues.push(issue('tooShort', 'high'));
  const fences = (text.match(/^```/gm) || []).length;
  const lastLine = text.trim().split('\n').pop().trim();
  const endsMidSentence = /[\p{L}\d,،]$/u.test(lastLine) && !/^[-*|>#\d]/.test(lastLine) && lastLine.length > 60;
  if (fences % 2 === 1 || endsMidSentence) issues.push(issue('truncated', 'high'));
  return issues;
}

function checkSlides(text) {
  const issues = [];
  const slides = parseSlidesFromMarkdown(text);
  const tagged = text.match(/^\[LAYOUT:\s*([A-Z_]+)\]/gim) || [];

  if (slides.length < 4) issues.push(issue('fewSlides', 'high', { count: slides.length }));
  if (tagged.length < slides.length) {
    issues.push(issue('missingLayoutTags', 'medium', { count: slides.length - tagged.length }));
  }
  for (const tag of tagged) {
    const name = tag.replace(/^\[LAYOUT:\s*|\]$/gi, '').toUpperCase();
    if (!KNOWN_LAYOUTS.includes(name)) issues.push(issue('unknownLayout', 'low', { layout: name }));
  }

  slides.forEach((s) => {
    const slide = s.index;
    if (s.isCover) return;
    const longBullet = s.bullets.find((b) => wordCount(b) > MAX_BULLET_WORDS);
    // Density is cosmetic: the preview and PowerPoint export shrink text to fit,
    // so it never sends the user back to the AI on its own.
    if (longBullet) issues.push(issue('longBullet', 'low', { slide }));
    const allText = [...s.bullets, ...s.columns.flatMap((c) => c.items)].join(' ');
    if (wordCount(allText) > MAX_SLIDE_WORDS) issues.push(issue('denseSlide', 'low', { slide }));
    if (s.layout === 'KPI' && s.kpis.length < 3) issues.push(issue('weakKpi', 'low', { slide }));
    if (!s.notes) issues.push(issue('missingNotes', 'low', { slide }));
  });

  const last = slides[slides.length - 1];
  if (slides.length > 1 && last.layout !== 'CLOSING') issues.push(issue('noClosing', 'low'));
  return issues;
}

function checkDocument(text, workflowId) {
  const issues = [];
  const sections = (text.match(/^##\s+\S/gm) || []).length;
  if (sections < 2) issues.push(issue('fewSections', 'medium', { count: sections }));
  // The closing pipe is optional: models often drop it on some rows.
  const hasTable = /^\|.+\n\|?[ \t]*:?-{3,}:?[ \t]*(?:\|[ \t]*:?-{3,}:?[ \t]*)*\|?[ \t]*$/m.test(text);
  if (['research', 'business', 'apps'].includes(workflowId) && !hasTable) {
    issues.push(issue('missingTable', 'medium'));
  }
  if (workflowId === 'design') {
    const hexes = new Set(text.match(/#[0-9A-Fa-f]{6}\b/g) || []);
    if (hexes.size < 4) issues.push(issue('fewColors', 'medium', { count: hexes.size }));
    if (!/^```\w*\s*\n[\s\S]*?\n```/m.test(text)) issues.push(issue('missingImagePrompts', 'high'));
  }
  return issues;
}

export function validateResponse(text, workflowId) {
  const clean = (text || '').trim();
  if (!clean) return [];
  const specific = workflowId === 'presentations' ? checkSlides(clean) : checkDocument(clean, workflowId);
  return [...checkCommon(clean), ...specific];
}

import { describe, expect, it } from 'vitest';
import { checkResponse } from '../quality/responseCheck';
import { parseMarkdownDocument, parseSlidesFromMarkdown } from '../utils/markdownParser';
import { PRESENTATION_FIXTURES } from './fixtures/presentations';
import { DOCUMENT_FIXTURES } from './fixtures/documents';
import { documentText, slidesText } from './fixtures/collectText';

// Every realistic reply must survive clean → check → parse without losing
// content, and without sending the user back to the AI for cosmetic issues.

function expectContent(text, { contains = [], absent = [] }) {
  for (const s of contains) expect(text).toContain(s);
  for (const s of absent) expect(text).not.toContain(s);
}

describe.each(PRESENTATION_FIXTURES)('presentation reply: $name', (fx) => {
  const result = checkResponse(fx.raw, fx.workflowId);
  const slides = parseSlidesFromMarkdown(result.text);

  it('parses the expected deck', () => {
    expect(slides[0].title).toBe(fx.expect.title);
    expect(slides[0].isCover).toBe(true);
    expect(slides).toHaveLength(fx.expect.slides);
  });

  it('keeps every piece of content and drops the chatter', () => {
    expectContent(slidesText(slides), fx.expect);
  });

  it('has no raw markdown left in slide text', () => {
    expect(slidesText(slides)).not.toMatch(/\*\*|^#|\[layout/im);
  });

  it('reads as a document too, not as one code block', () => {
    const doc = parseMarkdownDocument(result.text);
    expect(doc.title).toBe(fx.expect.title);
    expect(doc.blocks.some((b) => b.type === 'code')).toBe(false);
  });

  it('only asks for the AI on real content problems', () => {
    const codes = result.issues.filter((i) => i.severity !== 'low').map((i) => i.code);
    expect(codes).not.toContain('missingTitle');
    expect(codes).not.toContain('fewSlides');
    expect(codes).not.toContain('truncated');
  });
});

describe.each(DOCUMENT_FIXTURES)('document reply: $name', (fx) => {
  const result = checkResponse(fx.raw, fx.workflowId);
  const parsed = parseMarkdownDocument(result.text);

  it('parses title and sections', () => {
    expect(parsed.title).toBe(fx.expect.title);
    const sections = parsed.blocks.filter((b) => b.type === 'heading' && b.level === 2);
    expect(sections.length).toBeGreaterThanOrEqual(fx.expect.sections);
  });

  it('keeps every piece of content and drops the chatter', () => {
    expectContent(documentText(parsed), fx.expect);
  });

  it('is ready to export without another AI round-trip', () => {
    expect(result.status).not.toBe('needsAi');
  });
});

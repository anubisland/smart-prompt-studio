// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { pickPastedText } from '../clipboard/htmlToMarkdown';
import { checkResponse } from '../quality/responseCheck';
import { parseMarkdownDocument } from '../utils/markdownParser';
import { HTML_COPY_FIXTURES } from './fixtures/htmlCopies';
import { documentText } from './fixtures/collectText';

describe.each(HTML_COPY_FIXTURES)('copied HTML reply: $name', (fx) => {
  const pasted = pickPastedText({ html: fx.html, plain: fx.plain });
  const result = checkResponse(pasted, fx.workflowId);
  const parsed = parseMarkdownDocument(result.text);

  it('rebuilds the structure the plain text lost', () => {
    expect(parsed.title).toBe(fx.expect.title);
    const sections = parsed.blocks.filter((b) => b.type === 'heading' && b.level === 2);
    expect(sections.length).toBeGreaterThanOrEqual(fx.expect.sections);
  });

  it('keeps the content and needs no AI round-trip', () => {
    for (const s of fx.expect.contains) expect(documentText(parsed)).toContain(s);
    expect(result.status).not.toBe('needsAi');
  });
});

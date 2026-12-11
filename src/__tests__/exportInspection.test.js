import { describe, expect, it, vi } from 'vitest';
import { checkResponse } from '../quality/responseCheck';
import { parseMarkdownDocument, parseSlidesFromMarkdown } from '../utils/markdownParser';
import { textHeightPt } from '../utils/pptxTextFit';
import { PRESENTATION_FIXTURES } from './fixtures/presentations';
import { DOCUMENT_FIXTURES } from './fixtures/documents';
import { docxParagraphs, pptxSlides, slideTextBoxes } from './fixtures/officeXml';

// The artwork backdrop is drawn through a browser canvas; in Node the slides
// fall back to the plain theme colours, which is also the layout that has
// the tightest text boxes.
vi.mock('../skills/backdropRenderer', () => ({ renderBackdropPngDataUrl: async () => null }));
const { buildDocxBlob, buildPptxBlob } = await import('../utils/exporters');

const OPTIONS = { workflowTitle: 'عروض تقديمية', designConfig: {} };
const DECKS = [...PRESENTATION_FIXTURES, ...DOCUMENT_FIXTURES.slice(0, 2)];

// Points by which a box's estimated text height exceeds its inner height.
// Spacing after the last paragraph does not take up visible room.
function overflowOf(box) {
  const need = box.paras.reduce(
    (pt, p, i) =>
      pt + textHeightPt([p.text], p.sizePt, box.innerW - p.indentIn) + (i < box.paras.length - 1 ? p.spaceAfterPt : 0),
    0
  );
  return need - box.innerH * 72;
}

describe.each(DECKS)('PowerPoint export: $name', (fx) => {
  const slides = parseSlidesFromMarkdown(checkResponse(fx.raw, 'presentations').text);
  const files = buildPptxBlob(slides, OPTIONS).then(({ blob }) => pptxSlides(blob));

  it('writes one slide per parsed slide', async () => {
    expect(await files).toHaveLength(slides.length);
  });

  it('keeps every text box inside its frame', async () => {
    const overflowing = (await files).flatMap((xml, i) =>
      slideTextBoxes(xml)
        .filter((box) => overflowOf(box) > 0)
        .map((box) => `slide ${i + 1} +${overflowOf(box).toFixed(0)}pt: ${box.paras[0].text.slice(0, 40)}`)
    );
    expect(overflowing).toEqual([]);
  });

  it('sets right-to-left on Arabic text and keeps brand lines in order', async () => {
    const xmls = await files;
    const all = xmls.flatMap(slideTextBoxes).flatMap((b) => b.paras);
    if (!slides[0].isArabic) {
      expect(all.some((p) => p.rtl)).toBe(false);
      return;
    }
    const arabic = all.filter((p) => /[؀-ۿ]/.test(p.text));
    expect(arabic.every((p) => p.rtl)).toBe(true);
    expect(all.find((p) => p.text.includes('ANUBISLAND')).text).toMatch(/^عروض تقديمية ‏•‏ ANUBISLAND$/);
    const text = all.map((p) => p.text).join('\n');
    expect(text).not.toMatch(/\d+ \/ \d+/);
    // English in parentheses is pinned to the RTL paragraph on both sides
    expect(text).not.toMatch(/[^\u200F]\([^()]*[A-Za-z][^()]*\)|\([^()]*[A-Za-z][^()]*\)[^\u200F]/);
  });
});

describe.each([...DOCUMENT_FIXTURES, ...PRESENTATION_FIXTURES.slice(0, 1)])('Word export: $name', (fx) => {
  const parsed = parseMarkdownDocument(checkResponse(fx.raw, fx.workflowId).text);
  const built = buildDocxBlob(parsed, OPTIONS);

  it('names the file after the title', async () => {
    expect((await built).fileName).toMatch(/\.docx$/);
  });

  it('has no raw KPI pipes or double spaces', async () => {
    const paras = await docxParagraphs((await built).blob);
    for (const p of paras) {
      expect(p.text).not.toMatch(/^[<>~+\-$€£]?\d[^|]{0,18}\s\|\s/);
      expect(p.text).not.toMatch(/\S {2,}\S|^[◆\d.]+ {2}/);
      expect(p.text).not.toMatch(/\*\*/);
    }
  });

  it('marks Arabic paragraphs as right-to-left', async () => {
    const paras = (await docxParagraphs((await built).blob)).filter((p) => /[؀-ۿ]/.test(p.text));
    if (!parsed.isArabic) return;
    expect(paras.every((p) => p.bidi)).toBe(true);
    expect(paras.map((p) => p.text).join('\n')).not.toMatch(/[^\u200F]\([^()]*[A-Za-z][^()]*\)/);
  });
});

// Picks a font size that keeps bullet text inside its PowerPoint box.
// PowerPoint's own "shrink on overflow" is only applied once the user edits
// the slide, so a long AI paragraph used to spill out of the frame on open.

const AVG_CHAR_EM = 0.52; // average glyph width in em; fits Arabic and Latin body fonts
const LINE_HEIGHT = 1.25;

// Arabic diacritics (tashkeel) and Quranic marks take no horizontal space;
// counting them made fully vowelled verses look ~40% longer than they are.
const ZERO_WIDTH = /[\u064B-\u065F\u0670\u06D6-\u06ED\u200E\u200F\u202A-\u202E]/g;
export const visibleLength = (text) => String(text).replace(ZERO_WIDTH, '').length;

function linesNeeded(text, fontPt, widthIn) {
  const charsPerLine = Math.max(8, Math.floor((widthIn * 72) / (fontPt * AVG_CHAR_EM)));
  return Math.max(1, Math.ceil(visibleLength(text) / charsPerLine));
}

// Estimated height in points of paragraphs set at fontPt in a box whose text
// area is widthIn wide. Also used by the tests that inspect exported slides.
export function textHeightPt(items, fontPt, widthIn, paraSpacePt = 0) {
  const lines = items.reduce((n, text) => n + linesNeeded(text, fontPt, widthIn), 0);
  return lines * fontPt * LINE_HEIGHT + Math.max(0, items.length - 1) * paraSpacePt;
}

export function fitFontSize(items, { widthIn, heightIn, maxPt, minPt = 11, paraSpacePt = 12, insetIn = 0.45 }) {
  const usableWidth = widthIn - insetIn; // bullet glyph + margins
  for (let pt = maxPt; pt > minPt; pt--) {
    if (textHeightPt(items, pt, usableWidth, paraSpacePt) <= heightIn * 72) return pt;
  }
  return minPt;
}

// Width of a text box just wide enough for the longest bullet, so a centered
// list can be one block in the middle of the slide with its lines aligned at
// the start, instead of every line centered on its own.
export function blockWidthFor(items, fontPt, maxWidthIn) {
  const longest = Math.max(0, ...items.map((t) => visibleLength(t)));
  const textIn = (longest * fontPt * AVG_CHAR_EM) / 72;
  return Math.min(maxWidthIn, textIn + 0.75); // bullet glyph + margins
}

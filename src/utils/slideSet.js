// The one slide set that the preview, the slide PDF and the PowerPoint
// export all show. Content too dense for one slide is split here — two dense
// columns into two bullet slides, long bullet lists and tables onto "(تابع)"
// slides — so the preview no longer shows a slide whose text the export
// spreads over three (or that ran past the preview frame).
import { SIZE_PRESETS } from '../skills/themeLibrary';
import { paginateTableSlides, splitDenseBulletSlides, splitDenseTwoColSlides } from './pptxTables';

export function tableFontPtFor(designConfig) {
  const bodyPreset = SIZE_PRESETS.body.find((s) => s.id === designConfig?.bodySize) || SIZE_PRESETS.body[1];
  return Math.max(11, bodyPreset.pptxPt - 3);
}

function expandOne(slide, continuedLabel, tableFontPt) {
  let out = splitDenseTwoColSlides([slide]);
  out = splitDenseBulletSlides(out, continuedLabel);
  return paginateTableSlides(out, { widthIn: 8.3, maxHeightIn: 3.4, fontPt: tableFontPt }, continuedLabel);
}

// Split pages keep a link to the whole slide (`editSource`), so the slide
// editor edits the full original and never drops the other pages' text.
export function expandSlides(slides = [], designConfig) {
  const continuedLabel = (slides[0]?.isArabic ?? true) ? '(تابع)' : '(cont.)';
  const tableFontPt = tableFontPtFor(designConfig);
  return slides
    .flatMap((s) => {
      const pages = expandOne(s, continuedLabel, tableFontPt);
      return pages.length === 1 && pages[0] === s ? [s] : pages.map((p) => ({ ...p, editSource: s.editSource || s }));
    })
    .map((s, i) => ({ ...s, index: i + 1 }));
}

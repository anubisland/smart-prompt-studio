// Structural checks on exported PPTX/DOCX files, on top of the text rules.
import { textHeightPt } from '../../src/utils/pptxTextFit';
import { docxParagraphs, pptxSlides, slideTextBoxes } from '../../src/__tests__/fixtures/officeXml';
import { checkText } from './contentRules';

const ARABIC = /[\u0600-\u06FF]/;

function overflowPt(box) {
  const need = box.paras.reduce(
    (pt, p, i) => pt + textHeightPt([p.text], p.sizePt, box.innerW - p.indentIn) + (i < box.paras.length - 1 ? p.spaceAfterPt : 0),
    0
  );
  return need - box.innerH * 72;
}

export async function checkPptx(blob) {
  const findings = [];
  const slides = await pptxSlides(blob);
  slides.forEach((xml, i) => {
    const where = `slide ${i + 1}`;
    const boxes = slideTextBoxes(xml);
    const texts = boxes.flatMap((b) => b.paras.map((p) => p.text));
    texts.forEach((t) => findings.push(...checkText(t, where)));
    boxes.forEach((b) => {
      const over = overflowPt(b);
      if (over > 2) findings.push({ rule: 'text-overflow', severity: 'fail', where, message: `Text box overflows by ${over.toFixed(0)}pt.`, sample: b.paras[0].text.slice(0, 60) });
      b.paras.forEach((p) => {
        if (ARABIC.test(p.text) && !p.rtl) findings.push({ rule: 'arabic-ltr-paragraph', severity: 'fail', where, message: 'Arabic paragraph without the RTL flag.', sample: p.text.slice(0, 60) });
      });
    });
    // A continuation slide carrying a single line is an orphan fragment
    // (found by eye on a lecture deck: a quiz question split from its options).
    const isContinuation = texts.some((t) => /\((تابع|cont\.)\)\s*$/.test(t));
    const bodyParas = texts.length - 2; // minus title and footer
    // A single long line (a full quiz answer) is real content, not an orphan.
    const bodyChars = texts.slice(1, -1).join('').length;
    if (isContinuation && !xml.includes('<a:tbl>') && bodyParas < 2 && bodyChars < 120) {
      findings.push({ rule: 'orphan-continuation', severity: 'fail', where, message: 'Continuation slide with a single orphan line.', sample: texts.join(' | ').slice(0, 60) });
    }
    // Title + footer only = a slide with no body (table cells live outside
    // the text boxes, so count every <a:t> run on the slide).
    const runs = (xml.match(/<a:t>[^<]*\S[^<]*<\/a:t>/g) || []).length;
    if (i > 0 && runs < 3) {
      findings.push({ rule: 'empty-slide', severity: 'fail', where, message: 'Slide has no body content.', sample: texts.join(' | ').slice(0, 60) });
    }
  });
  return { count: slides.length, findings };
}

export async function checkDocx(blob) {
  const findings = [];
  const paras = await docxParagraphs(blob);
  paras.forEach((p, i) => {
    if (!p.text.trim()) return;
    findings.push(...checkText(p.text, `paragraph ${i + 1}`));
    if (ARABIC.test(p.text) && !p.bidi) findings.push({ rule: 'arabic-ltr-paragraph', severity: 'fail', where: `paragraph ${i + 1}`, message: 'Arabic paragraph without bidi.', sample: p.text.slice(0, 60) });
  });
  return { count: paras.length, findings };
}

// Reads the parts of exported .pptx / .docx files that the export tests
// assert on. Plain regex over the XML is enough: the files come from our own
// exporters, so their shape is known.
import JSZip from 'jszip';

const EMU_PER_IN = 914400;
const decode = (s) =>
  s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');

export async function unzip(blob) {
  return JSZip.loadAsync(await blob.arrayBuffer());
}

function paragraphs(xml) {
  return [...xml.matchAll(/<a:p>([\s\S]*?)<\/a:p>/g)].map(([, p]) => ({
    text: decode([...p.matchAll(/<a:t>([\s\S]*?)<\/a:t>/g)].map((m) => m[1]).join('')),
    sizePt: Number((p.match(/<a:rPr[^>]*\bsz="(\d+)"/) || [])[1] || 1800) / 100,
    spaceAfterPt: Number((p.match(/<a:spcAft><a:spcPts val="(\d+)"/) || [])[1] || 0) / 100,
    rtl: /<a:pPr[^>]*\brtl="1"/.test(p),
    indentIn: Number((p.match(/<a:pPr[^>]*\bmarL="(\d+)"/) || [])[1] || 0) / EMU_PER_IN
  }));
}

function inset(body, side, fallbackIn) {
  const m = body.match(new RegExp(`\\b${side}Ins="(\\d+)"`));
  return m ? Number(m[1]) / EMU_PER_IN : fallbackIn;
}

// Text boxes of one slide: size in inches, inner width and the paragraphs.
export function slideTextBoxes(xml) {
  return [...xml.matchAll(/<p:sp>([\s\S]*?)<\/p:sp>/g)]
    .map(([, sp]) => {
      const ext = sp.match(/<a:ext cx="(\d+)" cy="(\d+)"/);
      const body = (sp.match(/<a:bodyPr[^>]*>/) || [''])[0];
      const paras = paragraphs(sp).filter((p) => p.text.trim());
      if (!ext || !paras.length) return null;
      const widthIn = Number(ext[1]) / EMU_PER_IN;
      const heightIn = Number(ext[2]) / EMU_PER_IN;
      const innerW = widthIn - inset(body, 'l', 0.1) - inset(body, 'r', 0.1);
      const innerH = heightIn - inset(body, 't', 0.05) - inset(body, 'b', 0.05);
      return { widthIn, heightIn, innerW, innerH, paras };
    })
    .filter(Boolean);
}

export async function pptxSlides(blob) {
  const zip = await unzip(blob);
  const names = Object.keys(zip.files)
    .filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n))
    .sort((a, b) => Number(a.match(/\d+/)[0]) - Number(b.match(/\d+/)[0]));
  return Promise.all(names.map((n) => zip.file(n).async('string')));
}

// Paragraphs of a Word document as plain text, with their bidi flag.
export async function docxParagraphs(blob) {
  const zip = await unzip(blob);
  const xml = await zip.file('word/document.xml').async('string');
  return [...xml.matchAll(/<w:p>([\s\S]*?)<\/w:p>|<w:p [^>]*>([\s\S]*?)<\/w:p>/g)].map((m) => {
    const p = m[1] ?? m[2];
    return {
      text: decode([...p.matchAll(/<w:t(?: [^>]*)?>([\s\S]*?)<\/w:t>/g)].map((t) => t[1]).join('')),
      bidi: /<w:bidi\/>|<w:bidi w:val="(1|true)"\/>/.test(p),
      rtlRun: /<w:rtl\/>|<w:rtl w:val="(1|true)"\/>/.test(p)
    };
  });
}

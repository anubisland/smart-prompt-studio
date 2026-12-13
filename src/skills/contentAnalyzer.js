import { detectIsArabic, stripMarkdown } from '../utils/markdownParser';

export function analyzeSourceContent(rawText = '') {
  const text = rawText.replace(/\r\n/g, '\n').trim();
  if (!text) return null;

  const words = text.split(/\s+/).filter(Boolean).length;
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  const headings = lines
    .filter((l) => /^#{1,3}\s+/.test(l))
    .map((l) => stripMarkdown(l.replace(/^#{1,3}\s+/, '')))
    .slice(0, 10);

  const hasTables = lines.some((l) => l.startsWith('|') && l.endsWith('|'));
  const hasNumbers = /(\d+%|\$\d+|\d{2,})/.test(text);
  const isArabic = detectIsArabic(text);

  // Suggest ideal slide count based on headings and word count
  let suggestedSlides = 8;
  if (headings.length >= 4 && headings.length <= 12) {
    suggestedSlides = Math.min(14, Math.max(6, headings.length + 2));
  } else if (words < 220) {
    suggestedSlides = 6;
  } else if (words < 650) {
    suggestedSlides = 9;
  } else {
    suggestedSlides = 12;
  }

  const firstTitle =
    headings[0] ||
    stripMarkdown(lines[0] || '').slice(0, 80);

  return {
    words,
    headings,
    firstTitle,
    hasTables,
    hasNumbers,
    isArabic,
    suggestedSlides
  };
}

export async function extractTextFromUploadedFile(file, { onProgress } = {}) {
  const name = (file.name || '').toLowerCase();

  if (name.endsWith('.pdf') || file.type === 'application/pdf') {
    let mod;
    try {
      mod = await import('./pdfExtractor'); // pdf.js loads only for PDFs
    } catch (err) {
      throw Object.assign(new Error('PDF_LOAD_FAILED', { cause: err }), { code: 'PDF_LOAD_FAILED' });
    }
    return await mod.extractTextFromPdf(file, { onProgress });
  }

  if (name.endsWith('.txt') || name.endsWith('.md') || name.endsWith('.markdown')) {
    return await file.text();
  }

  if (name.endsWith('.docx')) {
    const buffer = await file.arrayBuffer();
    const { default: JSZip } = await import('jszip'); // only needed for .docx uploads
    const zip = await JSZip.loadAsync(buffer);
    const docXmlFile = zip.file('word/document.xml');
    if (!docXmlFile) {
      throw new Error('Invalid .docx file: word/document.xml not found');
    }
    const xmlStr = await docXmlFile.async('string');
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(xmlStr, 'application/xml');
    const paragraphs = Array.from(xmlDoc.getElementsByTagName('w:p'));

    const extractedLines = [];
    for (const p of paragraphs) {
      const styleNode = p.getElementsByTagName('w:pStyle')[0];
      const styleVal = styleNode ? styleNode.getAttribute('w:val') || '' : '';
      const textNodes = Array.from(p.getElementsByTagName('w:t'));
      const line = textNodes.map((t) => t.textContent || '').join('').trim();
      if (!line) continue;

      if (/Heading1|Title/i.test(styleVal)) {
        extractedLines.push(`# ${line}`);
      } else if (/Heading2/i.test(styleVal)) {
        extractedLines.push(`## ${line}`);
      } else if (/Heading3/i.test(styleVal)) {
        extractedLines.push(`### ${line}`);
      } else {
        extractedLines.push(line);
      }
    }

    return extractedLines.join('\n\n');
  }

  throw Object.assign(new Error('UNSUPPORTED_FILE'), { code: 'fileUnsupportedToast' });
}

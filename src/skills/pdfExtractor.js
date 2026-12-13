// PDF upload → plain text. pdf.js is ~1 MB with its worker, so it loads only
// when a PDF is picked. The file is untrusted input: no eval inside pdf.js,
// bounded size and page count, and every failure surfaces as a coded error
// the UI turns into a clear bilingual message.
import { itemsToText } from '../utils/pdfText';

export const MAX_PDF_BYTES = 80 * 1024 * 1024;
export const MAX_PDF_PAGES = 1500;
// A text layer thinner than this per page is a scanned (image-only) PDF.
const MIN_CHARS_PER_PAGE = 15;

export class PdfExtractError extends Error {
  constructor(code, cause) {
    super(code);
    this.code = code;
    this.cause = cause;
  }
}

async function loadPdfJs() {
  const pdfjs = await import('pdfjs-dist');
  // `?url` makes Vite emit the worker as an asset and return its URL relative
  // to the app's base, so it resolves under the GitHub Pages sub-path too.
  const { default: workerUrl } = await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
  pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
  return pdfjs;
}

// pdf.js names its errors; a worker that failed to load (offline, stale
// deploy) is not a damaged file.
function openError(err) {
  if (err?.name === 'PasswordException') return new PdfExtractError('PDF_PASSWORD', err);
  if (err?.name === 'InvalidPDFException' || err?.name === 'MissingPDFException') return new PdfExtractError('PDF_CORRUPT', err);
  if (/worker|fetch|import/i.test(err?.message || '')) return new PdfExtractError('PDF_LOAD_FAILED', err);
  return new PdfExtractError('FILE_READ_FAILED', err);
}

export async function extractTextFromPdf(file, { onProgress } = {}) {
  if (file.size > MAX_PDF_BYTES) throw new PdfExtractError('PDF_TOO_LARGE');
  let pdfjs;
  try {
    pdfjs = await loadPdfJs();
  } catch (err) {
    throw new PdfExtractError('PDF_LOAD_FAILED', err); // e.g. offline before the reader was cached
  }
  let task;
  let doc;
  try {
    const data = new Uint8Array(await file.arrayBuffer());
    task = pdfjs.getDocument({ data, isEvalSupported: false, disableFontFace: true, useSystemFonts: false });
    doc = await task.promise;
  } catch (err) {
    task?.destroy().catch(() => {});
    throw openError(err);
  }
  try {
    if (doc.numPages > MAX_PDF_PAGES) throw new PdfExtractError('PDF_TOO_MANY_PAGES');
    const pages = [];
    for (let n = 1; n <= doc.numPages; n += 1) {
      const page = await doc.getPage(n);
      const content = await page.getTextContent();
      pages.push(itemsToText(content.items));
      page.cleanup();
      onProgress?.(n, doc.numPages);
    }
    const text = pages.filter(Boolean).join('\n\n').trim();
    if (text.replace(/\s/g, '').length < MIN_CHARS_PER_PAGE * doc.numPages) {
      throw new PdfExtractError('PDF_NO_TEXT');
    }
    return text;
  } catch (err) {
    throw err instanceof PdfExtractError ? err : new PdfExtractError('PDF_CORRUPT', err);
  } finally {
    doc.destroy().catch((e) => console.warn('[pdf] destroy failed', e));
  }
}

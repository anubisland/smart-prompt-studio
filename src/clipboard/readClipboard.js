// Paste entry points that keep the AI reply's formatting: the "Paste from
// clipboard" buttons and Ctrl+V inside the reply boxes.
import { hasStructuredHtml, pickPastedText } from './htmlToMarkdown';

export async function readClipboardMarkdown() {
  if (navigator.clipboard?.read) {
    try {
      let html = '';
      let plain = '';
      for (const item of await navigator.clipboard.read()) {
        if (!html && item.types.includes('text/html')) html = await (await item.getType('text/html')).text();
        if (!plain && item.types.includes('text/plain')) plain = await (await item.getType('text/plain')).text();
      }
      if (html || plain) return pickPastedText({ html, plain });
    } catch {
      // Some browsers allow readText but not read(); fall through.
    }
  }
  return navigator.clipboard.readText();
}

// onPaste handler for textareas: when the clipboard holds formatted HTML,
// insert the rebuilt Markdown instead of the flattened text. execCommand keeps
// the browser's undo history and fires React's onChange.
export function handleRichPaste(event) {
  const html = event.clipboardData?.getData('text/html');
  if (!hasStructuredHtml(html)) return;
  const markdown = pickPastedText({ html, plain: event.clipboardData.getData('text/plain') });
  event.preventDefault();
  if (!document.execCommand('insertText', false, markdown)) {
    const el = event.target;
    el.setRangeText(markdown, el.selectionStart, el.selectionEnd, 'end');
    el.dispatchEvent(new Event('input', { bubbles: true }));
  }
}

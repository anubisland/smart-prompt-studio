// Keeps the user's collected part replies across reloads. Ten pasted replies
// are real work; losing them to an accidental refresh would be the worst bug
// in this flow. Keyed by a hash of the book text + part size.

const PREFIX = 'spb-book-progress:';

function hashText(text) {
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = ((h << 5) + h + text.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}

export const progressKey = (sourceText, partSize) => `${PREFIX}${hashText(sourceText)}:${partSize}`;

export function loadProgress(key) {
  try {
    const saved = JSON.parse(localStorage.getItem(key) || 'null');
    return saved && Array.isArray(saved.replies) ? saved : null;
  } catch {
    return null; // corrupt entry: start fresh rather than crash the pipeline
  }
}

export function saveProgress(key, progress) {
  try {
    localStorage.setItem(key, JSON.stringify(progress));
    return true;
  } catch (err) {
    console.error('Could not save book progress', err);
    return false;
  }
}

export function clearProgress(key) {
  localStorage.removeItem(key);
}

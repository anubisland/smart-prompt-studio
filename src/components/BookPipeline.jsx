import React, { useEffect, useMemo, useState } from 'react';
import { Check, ClipboardPaste, Copy, ExternalLink, RotateCcw } from 'lucide-react';
import { PART_SIZES, splitBook, suggestedPartSize } from '../books/bookSplitter';
import { buildPartPrompt, buildSynthesisPrompt } from '../books/bookPrompts';
import { assembleBook, buildDigest, isUsablePartReply } from '../books/bookAssembly';
import { clearProgress, loadProgress, progressKey, saveProgress } from '../books/bookProgressStore';
import { handleRichPaste, readClipboardMarkdown } from '../clipboard/readClipboard';

// Guided map-reduce for long books: one self-contained prompt per part, then
// an optional overview prompt, then the merged document opens in the studio.
export default function BookPipeline({ sourceContent, book, outputLang, model, t, showToast, onFinish }) {
  const [partSize, setPartSize] = useState(() => suggestedPartSize(model.id));
  const parts = useMemo(() => splitBook(sourceContent, PART_SIZES[partSize]), [sourceContent, partSize]);
  const key = progressKey(sourceContent, partSize);

  const [replies, setReplies] = useState([]);
  const [overview, setOverview] = useState('');
  const [current, setCurrent] = useState(0); // index into parts; parts.length = overview stage
  const [draft, setDraft] = useState('');

  // Restore saved progress whenever the book or part size changes.
  useEffect(() => {
    const saved = loadProgress(key);
    const savedReplies = saved?.replies || [];
    setReplies(savedReplies);
    setOverview(saved?.overview || '');
    const firstMissing = parts.findIndex((_, i) => !savedReplies[i]);
    setCurrent(firstMissing === -1 ? parts.length : firstMissing);
    setDraft('');
  }, [key, parts]);

  const persist = (nextReplies, nextOverview) => {
    if (!saveProgress(key, { replies: nextReplies, overview: nextOverview })) showToast(t.bookSaveFailed);
  };

  const doneCount = parts.filter((_, i) => replies[i]).length;
  const isOverviewStage = current >= parts.length;

  const promptFor = () =>
    isOverviewStage
      ? buildSynthesisPrompt({ book, digest: buildDigest(replies, parts, outputLang), totalParts: parts.length, lang: outputLang })
      : buildPartPrompt({ book, part: parts[current], totalParts: parts.length, lang: outputLang });

  const copyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(promptFor());
      showToast(t.bookPromptCopied.replace('{model}', model.name));
    } catch {
      showToast(t.clipboardDenied);
    }
  };

  const pasteDraft = async () => {
    try {
      setDraft(await readClipboardMarkdown());
    } catch {
      showToast(t.clipboardDenied);
    }
  };

  const saveDraft = () => {
    if (isOverviewStage) {
      setOverview(draft);
      persist(replies, draft);
      onFinish(assembleBook({ overview: draft, partReplies: replies, book, lang: outputLang }));
      return;
    }
    if (!isUsablePartReply(draft)) {
      showToast(t.bookReplyUnusable);
      return;
    }
    const next = [...replies];
    next[current] = draft;
    setReplies(next);
    persist(next, overview);
    setDraft('');
    const nextMissing = parts.findIndex((_, i) => !next[i]);
    setCurrent(nextMissing === -1 ? parts.length : nextMissing);
  };

  const finishWithoutOverview = () =>
    onFinish(assembleBook({ overview: '', partReplies: replies, book, lang: outputLang }));

  const restart = () => {
    if (!window.confirm(t.bookRestartConfirm)) return;
    clearProgress(key);
    setReplies([]);
    setOverview('');
    setCurrent(0);
    setDraft('');
  };

  const label = (i) => parts[i].titles.join(' — ') || `${t.bookPartWord} ${i + 1}`;
  const total = parts.reduce((n, p) => n + p.words, 0);

  return (
    <div className="book-pipeline">
      <div className="book-intro">
        <strong>{t.bookIntroTitle.replace('{words}', total.toLocaleString()).replace('{parts}', parts.length)}</strong>
        <p>{t.bookIntroWhy}</p>
        <div className="toolbar-group">
          <span className="form-label" style={{ margin: 0 }}>{t.bookPartSizeLabel}</span>
          {Object.keys(PART_SIZES).map((size) => (
            <button
              key={size}
              type="button"
              className={`mode-tab-btn ${partSize === size ? 'active' : ''}`}
              disabled={doneCount > 0}
              title={doneCount > 0 ? t.bookSizeLocked : ''}
              onClick={() => setPartSize(size)}
            >
              {t[`bookSize_${size}`]}
            </button>
          ))}
        </div>
      </div>

      <div className="book-progress" aria-label={t.bookProgressLabel}>
        {parts.map((p, i) => (
          <button
            key={p.index}
            type="button"
            className={`book-chip ${replies[i] ? 'done' : ''} ${i === current ? 'active' : ''}`}
            onClick={() => {
              setCurrent(i);
              setDraft(replies[i] || '');
            }}
            title={`${label(i)} — ${p.words.toLocaleString()}`}
          >
            {replies[i] ? <Check size={12} /> : null}
            {i + 1}
          </button>
        ))}
        <button
          type="button"
          className={`book-chip overview ${isOverviewStage ? 'active' : ''}`}
          disabled={doneCount < parts.length}
          onClick={() => setCurrent(parts.length)}
        >
          {t.bookOverviewChip}
        </button>
      </div>

      <div className="source-import-box">
        <h3 className="book-step-title">
          {isOverviewStage
            ? t.bookOverviewTitle
            : t.bookPartTitle.replace('{n}', current + 1).replace('{total}', parts.length).replace('{label}', label(current))}
        </h3>
        <ol className="quality-steps">
          <li>
            <button type="button" className="btn btn-primary" style={{ padding: '6px 12px', fontSize: '0.84rem' }} onClick={copyPrompt}>
              <Copy size={14} />
              {isOverviewStage ? t.bookCopyOverviewPrompt : t.bookCopyPartPrompt.replace('{n}', current + 1)}
            </button>
          </li>
          <li>
            {t.bookStepNewChat.replace('{model}', model.name)}{' '}
            <a href={model.url} target="_blank" rel="noopener noreferrer">
              <ExternalLink size={13} /> {model.name}
            </a>
          </li>
          <li>{t.bookStepPasteBack}</li>
        </ol>
        <textarea
          className="studio-textarea"
          style={{ minHeight: 140 }}
          value={draft}
          placeholder={t.bookReplyPlaceholder}
          onChange={(e) => setDraft(e.target.value)}
          onPaste={handleRichPaste}
        />
        <div className="toolbar-group" style={{ marginTop: 8 }}>
          <button type="button" className="btn btn-secondary" onClick={pasteDraft}>
            <ClipboardPaste size={14} />
            {t.pasteClipboard}
          </button>
          <button type="button" className="btn btn-gold" disabled={!draft.trim()} onClick={saveDraft}>
            {isOverviewStage ? t.bookFinishWithOverview : t.bookSaveAndNext}
          </button>
          {isOverviewStage && (
            <button type="button" className="btn btn-ghost" onClick={finishWithoutOverview}>
              {t.bookFinishWithoutOverview}
            </button>
          )}
        </div>
      </div>

      {doneCount > 0 && (
        <button type="button" className="quality-toggle" onClick={restart}>
          <RotateCcw size={12} /> {t.bookRestart}
        </button>
      )}
    </div>
  );
}

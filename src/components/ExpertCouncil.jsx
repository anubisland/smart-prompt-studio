import React, { useMemo, useState } from 'react';
import { ClipboardPaste, Copy, Plus, Trash2, Users } from 'lucide-react';
import { handleRichPaste, readClipboardMarkdown } from '../clipboard/readClipboard';
import { buildMergePrompt, compareReplies } from '../expert/council';
import CouncilTable from './CouncilTable';

const MAX_EXTRA = 2;

// Step 4: "council of experts". The active reply is reply 1; the user pastes
// up to two more replies to the same prompt from other AIs, compares them on
// the expert criteria, adopts one, or copies a prompt that merges them. The
// merged reply, pasted back, becomes the active reply.
export default function ExpertCouncil({ aiResponse, onReplace, workflow, plan, lang, promptLang, t, showToast }) {
  const [extras, setExtras] = useState([]);
  const [merged, setMerged] = useState('');
  const replies = useMemo(() => [aiResponse, ...extras.filter((x) => x.trim())], [aiResponse, extras]);
  const filled = replies.slice(1);
  const comparison = useMemo(() => (replies.length > 1 ? compareReplies(replies, workflow.id, plan) : null), [replies, workflow.id, plan]);

  const setExtra = (i, value) => setExtras((prev) => prev.map((x, k) => (k === i ? value : x)));

  const pasteInto = async (apply) => {
    try {
      const text = await readClipboardMarkdown();
      // An empty clipboard must not wipe a reply already in the box.
      if (text.trim()) apply(text);
      else showToast(t.clipboardDenied);
    } catch {
      showToast(t.clipboardDenied);
    }
  };

  // Swap: the adopted reply becomes active and the old active takes its slot.
  const adopt = (replyIdx) => {
    const extraIdx = extras.indexOf(filled[replyIdx - 1]);
    setExtra(extraIdx, aiResponse);
    onReplace(filled[replyIdx - 1]);
    showToast(t.councilAdoptedToast);
  };

  const copyMerge = async () => {
    try {
      await navigator.clipboard.writeText(buildMergePrompt({ replies, comparisons: comparison, workflow, lang: promptLang || lang }));
      showToast(t.mergeCopiedToast);
    } catch {
      showToast(t.clipboardDenied);
    }
  };

  const applyMerged = () => {
    onReplace(merged.trim());
    setMerged('');
    showToast(t.councilMergedToast);
  };

  return (
    <div className="expert-card expert-council">
      <div className="quality-head">
        <Users size={16} />
        <strong>{t.councilTitle}</strong>
      </div>
      <p className="quality-fixed">{t.councilSub}</p>

      {extras.map((value, i) => (
        <div key={i} className="council-slot">
          <div className="paste-toolbar">
            <span className="form-label" style={{ margin: 0, fontSize: '0.86rem' }}>{t.councilReplyN.replace('{n}', String(i + 2))}</span>
            <div className="toolbar-group">
              <button type="button" className="btn btn-primary" style={{ padding: '5px 10px', fontSize: '0.8rem' }} onClick={() => pasteInto((v) => setExtra(i, v))}>
                <ClipboardPaste size={14} />
                {t.pasteClipboard}
              </button>
              <button type="button" className="btn btn-ghost" style={{ padding: '5px 10px', fontSize: '0.8rem' }} onClick={() => setExtras((prev) => prev.filter((_, k) => k !== i))} aria-label={t.councilRemove}>
                <Trash2 size={14} />
              </button>
            </div>
          </div>
          <textarea className="studio-textarea" style={{ minHeight: 90 }} onPaste={handleRichPaste} value={value} onChange={(e) => setExtra(i, e.target.value)} placeholder={t.pastePlaceholder} />
        </div>
      ))}

      {extras.length < MAX_EXTRA && (
        <button type="button" className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.82rem', alignSelf: 'flex-start' }} onClick={() => setExtras((prev) => [...prev, ''])}>
          <Plus size={14} />
          {t.councilAddReply}
        </button>
      )}

      {extras.length > 0 && !comparison && <p className="quality-fixed">{t.councilNeedTwo}</p>}

      {comparison && (
        <>
          <CouncilTable comparison={comparison} lang={lang} t={t} onAdopt={adopt} />
          <button type="button" className="btn btn-gold" style={{ padding: '6px 12px', fontSize: '0.82rem', alignSelf: 'flex-start' }} onClick={copyMerge}>
            <Copy size={14} />
            {t.councilCopyMerge}
          </button>
          <div className="paste-toolbar" style={{ marginTop: 6 }}>
            <span className="form-label" style={{ margin: 0, fontSize: '0.86rem' }}>{t.councilMergedTitle}</span>
            <button type="button" className="btn btn-primary" style={{ padding: '5px 10px', fontSize: '0.8rem' }} onClick={() => pasteInto(setMerged)}>
              <ClipboardPaste size={14} />
              {t.pasteClipboard}
            </button>
          </div>
          <textarea className="studio-textarea" style={{ minHeight: 90 }} onPaste={handleRichPaste} value={merged} onChange={(e) => setMerged(e.target.value)} placeholder={t.pastePlaceholder} />
          <button type="button" className="btn btn-primary" style={{ padding: '6px 12px', fontSize: '0.82rem', alignSelf: 'flex-start' }} disabled={!merged.trim()} onClick={applyMerged}>
            {t.councilMergedApply}
          </button>
        </>
      )}
    </div>
  );
}

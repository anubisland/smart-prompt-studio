import React, { useEffect, useMemo, useState } from 'react';
import { ClipboardPaste, Copy, Plus, Trash2, Users } from 'lucide-react';
import { handleRichPaste, readClipboardMarkdown } from '../clipboard/readClipboard';
import { buildMergePrompt, compareReplies } from '../expert/council';
import { defaultChoices, diffReplies, mergeSummary } from '../expert/councilDiff';
import CouncilTable from './CouncilTable';
import CouncilDiffReport from './council/CouncilDiffReport';
import CouncilMergeSummary from './council/CouncilMergeSummary';

const MAX_EXTRA = 2;
const MODELS = ['ChatGPT', 'Gemini', 'Claude', 'DeepSeek', 'Copilot', 'Perplexity'];
const shortModel = (name = '') => MODELS.find((m) => name.includes(m)) || name || 'ChatGPT';

// Step 4: "council of experts", as numbered steps. (1) The active reply is
// reply 1. (2) The user runs the same prompt in another AI and pastes reply 2
// (and 3), naming the model. (3) A local differences report. (4) A choice per
// section plus free-text direction. (5) A merge prompt built from those
// choices; the merged reply pasted back becomes active. (6) What changed.
export default function ExpertCouncil({ aiResponse, onReplace, workflow, plan, lang, promptLang, promptText, selectedModel, t, showToast }) {
  const [extras, setExtras] = useState([{ text: '', model: 'Gemini' }]);
  const [firstModel, setFirstModel] = useState(shortModel(selectedModel?.name));
  const [merged, setMerged] = useState('');
  const [guidance, setGuidance] = useState('');
  const [summary, setSummary] = useState(null);
  const [overrides, setOverrides] = useState({});

  const slots = useMemo(() => [{ text: aiResponse, model: firstModel }, ...extras.filter((x) => x.text.trim())], [aiResponse, firstModel, extras]);
  const replies = slots.map((s) => s.text);
  const names = slots.map((s, i) => ({ ar: `الرد ${i + 1} (${s.model})`, en: `Reply ${i + 1} (${s.model})` }));
  // Keyed on the texts and names, not on the arrays rebuilt every render.
  const repliesKey = replies.join('\u0000');
  const namesKey = names.map((n) => n.en).join('|');
  const comparison = useMemo(() => (replies.length > 1 ? compareReplies(replies, workflow.id, plan) : null), [repliesKey, workflow.id, plan]);
  const diff = useMemo(() => (replies.length > 1 ? diffReplies(replies, names) : null), [repliesKey, namesKey]);
  const choices = useMemo(() => (diff ? defaultChoices(diff).map((c, k) => overrides[diff.rows[k].key] ?? c) : []), [diff, overrides]);
  useEffect(() => setOverrides({}), [replies.length]);

  const setExtra = (i, patch) => setExtras((prev) => prev.map((x, k) => (k === i ? { ...x, ...patch } : x)));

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

  const copyText = async (text, toast) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast(toast);
    } catch {
      showToast(t.clipboardDenied);
    }
  };

  // Swap: the adopted reply becomes active and the old active takes its slot.
  const adopt = (replyIdx) => {
    const slot = slots[replyIdx];
    const extraIdx = extras.indexOf(slot);
    setExtra(extraIdx, { text: aiResponse, model: firstModel });
    setFirstModel(slot.model);
    onReplace(slot.text);
    showToast(t.councilAdoptedToast);
  };

  const mergePrompt = () => buildMergePrompt({ replies, comparisons: comparison, workflow, lang: promptLang || lang, diff, choices, guidance, names });

  const applyMerged = () => {
    setSummary(mergeSummary(merged.trim(), replies));
    onReplace(merged.trim());
    setMerged('');
    showToast(t.councilMergedToast);
  };

  const small = { padding: '5px 10px', fontSize: '0.8rem' };

  return (
    <div className="expert-card expert-council">
      <div className="quality-head">
        <Users size={16} />
        <strong>{t.councilTitle}</strong>
      </div>
      <p className="quality-fixed">{t.councilSub}</p>

      <div className="council-step">
        <span className="council-step-num">1</span>
        <span>{t.councilStep1}</span>
        <select className="studio-input council-model" value={firstModel} onChange={(e) => setFirstModel(e.target.value)} aria-label={t.councilModelLabel}>
          {MODELS.map((m) => <option key={m}>{m}</option>)}
        </select>
      </div>

      <div className="council-step">
        <span className="council-step-num">2</span>
        <span>{t.councilStep2}</span>
      </div>
      {promptText && (
        <button type="button" className="btn btn-gold council-copy-prompt" onClick={() => copyText(promptText, t.copiedToast)}>
          <Copy size={15} />
          {t.councilCopySamePrompt}
        </button>
      )}

      {extras.map((slot, i) => (
        <div key={i} className="council-slot">
          <div className="paste-toolbar">
            <span className="form-label" style={{ margin: 0, fontSize: '0.86rem' }}>{t.councilReplyN.replace('{n}', String(i + 2))}</span>
            <div className="toolbar-group">
              <select className="studio-input council-model" value={slot.model} onChange={(e) => setExtra(i, { model: e.target.value })} aria-label={t.councilModelLabel}>
                {MODELS.map((m) => <option key={m}>{m}</option>)}
              </select>
              <button type="button" className="btn btn-primary" style={small} onClick={() => pasteInto((v) => setExtra(i, { text: v }))}>
                <ClipboardPaste size={14} />
                {t.pasteClipboard}
              </button>
              {i > 0 && (
                <button type="button" className="btn btn-ghost" style={small} onClick={() => setExtras((prev) => prev.filter((_, k) => k !== i))} aria-label={t.councilRemove}>
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          </div>
          <textarea className="studio-textarea" style={{ minHeight: 80 }} onPaste={handleRichPaste} value={slot.text} onChange={(e) => setExtra(i, { text: e.target.value })} placeholder={t.pastePlaceholder} />
        </div>
      ))}

      {extras.length < MAX_EXTRA && (
        <button type="button" className="btn btn-secondary" style={{ ...small, alignSelf: 'flex-start' }} onClick={() => setExtras((prev) => [...prev, { text: '', model: 'Claude' }])}>
          <Plus size={14} />
          {t.councilAddReply}
        </button>
      )}

      {!comparison && <p className="quality-fixed">{t.councilNeedTwo}</p>}

      {comparison && diff && (
        <>
          <CouncilDiffReport diff={diff} choices={choices} onChoose={(k, v) => setOverrides((o) => ({ ...o, [diff.rows[k].key]: v }))} names={names} guidance={guidance} onGuidance={setGuidance} lang={lang} t={t}>
            <CouncilTable comparison={comparison} names={names} lang={lang} t={t} onAdopt={adopt} />
          </CouncilDiffReport>

          <div className="council-step">
            <span className="council-step-num">5</span>
            <strong>{t.councilStep5}</strong>
          </div>
          <button type="button" className="btn btn-gold" style={{ ...small, alignSelf: 'flex-start' }} onClick={() => copyText(mergePrompt(), t.mergeCopiedToast)}>
            <Copy size={14} />
            {t.councilCopyMerge}
          </button>
          <div className="paste-toolbar" style={{ marginTop: 6 }}>
            <span className="form-label" style={{ margin: 0, fontSize: '0.86rem' }}>{t.councilMergedTitle}</span>
            <button type="button" className="btn btn-primary" style={small} onClick={() => pasteInto(setMerged)}>
              <ClipboardPaste size={14} />
              {t.pasteClipboard}
            </button>
          </div>
          <textarea className="studio-textarea" style={{ minHeight: 80 }} onPaste={handleRichPaste} value={merged} onChange={(e) => setMerged(e.target.value)} placeholder={t.pastePlaceholder} />
          <button type="button" className="btn btn-primary" style={{ ...small, alignSelf: 'flex-start' }} disabled={!merged.trim()} onClick={applyMerged}>
            {t.councilMergedApply}
          </button>
        </>
      )}

      {summary && <CouncilMergeSummary summary={summary} lang={lang} t={t} />}
    </div>
  );
}

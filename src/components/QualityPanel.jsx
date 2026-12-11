import React, { useState } from 'react';
import { CheckCircle2, Copy, Wand2 } from 'lucide-react';
import { describeFix, describeIssue } from '../quality/issueMessages';
import { buildRepairPrompt } from '../quality/repairPrompt';

const STATUS_STYLE = {
  clean: { bg: '#ecfdf5', border: '#6ee7b7', color: '#065f46' },
  minorNotes: { bg: '#f8fafc', border: '#cbd5e1', color: '#334155' },
  needsAi: { bg: '#fff7ed', border: '#fdba74', color: '#7c2d12' },
  unformatted: { bg: '#fff7ed', border: '#fdba74', color: '#7c2d12' }
};

// Tells the user, in plain words, what the studio already fixed and — only when
// something is left that the app cannot fix itself — the exact steps to have
// their own AI chat fix it.
export default function QualityPanel({ check, modelName, lang, t, showToast }) {
  const [showNotes, setShowNotes] = useState(false);
  const { status, fixes, issues } = check;
  const style = STATUS_STYLE[status];

  const copyRepairRequest = async () => {
    try {
      await navigator.clipboard.writeText(buildRepairPrompt(issues, lang));
      showToast(t.repairCopiedToast.replace('{model}', modelName));
    } catch {
      showToast(t.clipboardDenied);
    }
  };

  return (
    <div
      className="origin-breadcrumb-bar quality-panel"
      style={{ background: style.bg, borderColor: style.border, color: style.color }}
    >
      <div className="quality-head">
        {status === 'needsAi' || status === 'unformatted' ? <Wand2 size={16} /> : <CheckCircle2 size={16} />}
        <strong>{t[`quality_${status}`]}</strong>
      </div>

      {fixes.length > 0 && (
        <p className="quality-fixed">
          {t.qualityAutoFixed}: {fixes.map((code) => describeFix(code, lang)).join(' • ')}
        </p>
      )}

      {status === 'unformatted' && (
        <>
          <ol className="quality-steps">
            <li>{t.unformattedStepCopy.replace('{model}', modelName)}</li>
            <li>{t.unformattedStepPaste}</li>
          </ol>
          {check.blockingCount > 0 && (
            <>
              <p className="quality-fixed">{t.unformattedThenRepair}</p>
              <ul className="quality-list">
                {issues.map((issue, idx) => (
                  <li key={`${issue.code}-${idx}`}>• {describeIssue(issue, lang)}</li>
                ))}
              </ul>
              <button type="button" className="btn btn-ghost" style={{ padding: '6px 12px', fontSize: '0.8rem' }} onClick={copyRepairRequest}>
                <Copy size={14} />
                {t.copyRepairPromptBtn}
              </button>
            </>
          )}
        </>
      )}

      {status === 'needsAi' && (
        <>
          <ul className="quality-list">
            {issues.map((issue, idx) => (
              <li key={`${issue.code}-${idx}`}>• {describeIssue(issue, lang)}</li>
            ))}
          </ul>
          <ol className="quality-steps">
            <li>
              <button type="button" className="btn btn-primary" style={{ padding: '6px 12px', fontSize: '0.82rem' }} onClick={copyRepairRequest}>
                <Copy size={14} />
                {t.copyRepairPromptBtn}
              </button>
            </li>
            <li>{t.repairStepPaste.replace('{model}', modelName)}</li>
            <li>{t.repairStepReturn}</li>
          </ol>
        </>
      )}

      {status === 'minorNotes' && (
        <>
          <button type="button" className="quality-toggle" onClick={() => setShowNotes((v) => !v)} style={{ color: style.color }}>
            {showNotes ? t.qualityHideNotes : t.qualityShowNotes} ({issues.length})
          </button>
          {showNotes && (
            <>
              <ul className="quality-list">
                {issues.map((issue, idx) => (
                  <li key={`${issue.code}-${idx}`}>• {describeIssue(issue, lang)}</li>
                ))}
              </ul>
              <button type="button" className="btn btn-ghost" style={{ padding: '6px 12px', fontSize: '0.8rem' }} onClick={copyRepairRequest}>
                <Copy size={14} />
                {t.copyRepairPromptOptional}
              </button>
            </>
          )}
        </>
      )}
    </div>
  );
}

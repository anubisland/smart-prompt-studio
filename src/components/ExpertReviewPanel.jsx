import React from 'react';
import { CheckCircle2, Copy, GraduationCap } from 'lucide-react';
import { buildImprovePrompt } from '../expert/expertReview';

// Step 4: the expert's content checklist for the active reply, next to the
// format QualityPanel. Failed items come with one request the user pastes back
// into the same chat.
export default function ExpertReviewPanel({ review, note, modelName, lang, promptLang, t, showToast }) {
  if (!review.length) return null;
  const failed = review.filter((r) => !r.pass);

  const copyImprove = async () => {
    try {
      await navigator.clipboard.writeText(buildImprovePrompt(review, promptLang || lang));
      showToast(t.improveCopiedToast.replace('{model}', modelName));
    } catch {
      showToast(t.clipboardDenied);
    }
  };

  return (
    <div className={`expert-card expert-review ${failed.length ? 'has-fails' : 'all-pass'}`}>
      <div className="quality-head">
        {failed.length ? <GraduationCap size={16} /> : <CheckCircle2 size={16} />}
        <strong>{t.expertReviewTitle}</strong>
      </div>
      <p className="quality-fixed">
        {failed.length ? t.expertReviewSomeFail.replace('{count}', String(failed.length)) : t.expertReviewAllPass}
      </p>
      <ul className="quality-list expert-checklist">
        {review.map((r) => (
          <li key={r.id} className={r.pass ? 'pass' : 'fail'}>
            <span className="expert-mark">{r.pass ? '✓' : '✗'}</span> <strong>{r.label[lang]}</strong> — {r.detail[lang]}
          </li>
        ))}
      </ul>
      {note && (
        <p className="quality-fixed"><strong>{t.expertNoteLabel}:</strong> {note}</p>
      )}
      {failed.length > 0 && (
        <button type="button" className="btn btn-primary" style={{ padding: '6px 12px', fontSize: '0.82rem', alignSelf: 'flex-start' }} onClick={copyImprove}>
          <Copy size={14} />
          {t.copyImprovePromptBtn}
        </button>
      )}
    </div>
  );
}

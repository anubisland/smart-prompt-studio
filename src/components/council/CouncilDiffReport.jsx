import React from 'react';

// Step 3–4 of the council: the differences in plain sentences, then one
// choice per section (reply 1 / reply 2 / merge) and the user's direction.
export default function CouncilDiffReport({ children, diff, choices, onChoose, names, guidance, onGuidance, lang, t }) {
  return (
    <>
      <div className="council-step">
        <span className="council-step-num">3</span>
        <strong>{t.councilDiffTitle}</strong>
      </div>
      {children}
      {diff.sentences.length ? (
        <ul className="council-diff-list">
          {diff.sentences.map((s, i) => <li key={i}>{s[lang]}</li>)}
        </ul>
      ) : (
        <p className="quality-fixed">{t.councilNoDiff}</p>
      )}

      {diff.rows.length > 0 && (
        <>
          <div className="council-step">
            <span className="council-step-num">4</span>
            <strong>{t.councilChooseTitle}</strong>
          </div>
          <div className="council-choices">
            {diff.rows.map((row, k) => (
              <label key={`${row.key}-${k}`} className="council-choice">
                <span>{row.title}</span>
                <select className="studio-input" value={String(choices[k])} onChange={(e) => onChoose(k, e.target.value === 'merge' ? 'merge' : Number(e.target.value))}>
                  {row.present.map((p, i) => (p ? <option key={i} value={i}>{names[i][lang]}</option> : null))}
                  {row.present.filter(Boolean).length > 1 && <option value="merge">{t.councilMergeBoth}</option>}
                </select>
              </label>
            ))}
          </div>
        </>
      )}
      <label className="form-label" style={{ margin: '6px 0 0', fontSize: '0.86rem' }}>{t.councilGuidance}</label>
      <textarea className="studio-textarea" style={{ minHeight: 60 }} value={guidance} onChange={(e) => onGuidance(e.target.value)} placeholder={t.councilGuidanceHint} />
    </>
  );
}

import React from 'react';

// Step 6: what the merged reply changed compared with the inputs.
export default function CouncilMergeSummary({ summary, lang, t }) {
  const isAr = lang === 'ar';
  const join = (list) => list.map((x) => `«${x}»`).join(isAr ? '، ' : ', ');
  const lines = [
    summary.gained.length ? `${t.councilGained}: ${join(summary.gained)}` : t.councilNoGained,
    summary.dropped.length ? `${t.councilDropped}: ${join(summary.dropped)}` : null,
    summary.verses ? t.councilVersesKept.replace('{kept}', summary.keptVerses).replace('{total}', summary.verses) : null,
    t.councilWords.replace('{merged}', summary.words).replace('{inputs}', summary.inputWords.join(isAr ? ' / ' : ' / '))
  ].filter(Boolean);
  return (
    <div className="council-summary">
      <div className="council-step">
        <span className="council-step-num">6</span>
        <strong>{t.councilChangedTitle}</strong>
      </div>
      <ul className="council-diff-list">
        {lines.map((l, i) => <li key={i}>{l}</li>)}
      </ul>
    </div>
  );
}

import React from 'react';
import { Check } from 'lucide-react';

// Step 3 of the council, first half — criteria × replies grid: ✓/✗ per expert criterion, the
// format-note count as tie-breaker, and a button to make any reply active.
export default function CouncilTable({ comparison, names, lang, t, onAdopt }) {
  const { criteria, replies, bestIndex } = comparison;
  const name = (i) => names?.[i]?.[lang] || (i === 0 ? t.councilActive : t.councilReplyN.replace('{n}', String(i + 1)));

  return (
    <div className="expert-table-wrap">
      <table className="expert-table">
        <thead>
          <tr>
            <th>{t.councilCriterion}</th>
            {replies.map((_, i) => (
              <th key={i} className={i === bestIndex ? 'best' : ''}>
                {name(i)}
                {i === bestIndex && <div className="expert-best-tag">{t.councilBest}</div>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {criteria.map((c) => (
            <tr key={c.id}>
              <td>{c.label[lang]}</td>
              {c.results.map((ok, i) => <td key={i} className={ok ? 'pass' : 'fail'}>{ok ? '✓' : '✗'}</td>)}
            </tr>
          ))}
          <tr>
            <td>{t.councilQualityIssues}</td>
            {replies.map((r, i) => <td key={i}>{r.issueCount}</td>)}
          </tr>
          <tr>
            <td />
            {replies.map((_, i) => (
              <td key={i}>
                {i > 0 && (
                  <button type="button" className="btn btn-secondary" style={{ padding: '5px 10px', fontSize: '0.78rem' }} onClick={() => onAdopt(i)}>
                    <Check size={13} />
                    {t.councilAdopt}
                  </button>
                )}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}

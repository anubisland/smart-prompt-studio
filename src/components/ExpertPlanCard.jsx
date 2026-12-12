import React, { useState } from 'react';
import { ChevronDown, ChevronUp, GraduationCap } from 'lucide-react';

// Step 2: the studio's own plan for the work, updated live as the user answers.
// Collapsed by default so the form stays short; the plan is sent either way.
export default function ExpertPlanCard({ plan, t }) {
  const [open, setOpen] = useState(false);
  if (!plan) return null;

  return (
    <div className="expert-card">
      <button type="button" className="expert-card-head" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
        <GraduationCap size={17} />
        <strong>{t.expertPlanTitle}</strong>
        <span className="expert-card-toggle">
          {open ? t.expertPlanHide : t.expertPlanShow}
          {open ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
        </span>
      </button>
      <p className="quality-fixed">{t.expertPlanSub}</p>
      {open && (
        <>
          <p className="expert-plan-title">{plan.title}</p>
          <ol className="expert-plan-list">
            {plan.sections.map((s, i) => (
              <li key={`${s.heading}-${i}`}>
                <strong>{s.heading}</strong>
                {s.budget && <span className="expert-budget">{s.budget}</span>}
                {s.purpose && <div className="expert-purpose">{s.purpose}</div>}
              </li>
            ))}
          </ol>
          <p className="expert-plan-title">{t.expertPlanPrinciples}</p>
          <ul className="quality-list">
            {plan.principles.map((p) => <li key={p}>• {p}</li>)}
          </ul>
        </>
      )}
    </div>
  );
}

import React from 'react';
import { WORKFLOWS } from '../../data/workflows';

export default function StepWorkflowPicker({
  ForwardArrow,
  handleSelectWorkflow,
  lang,
  t
}) {
  return (
    <section>
      <div className="section-heading">
        <h2>{t.step1Heading}</h2>
        <p>{t.step1Sub}</p>
      </div>

      <div className="workflows-grid">
        {WORKFLOWS.map((wf) => (
          <button
            key={wf.id}
            type="button"
            className="workflow-card"
            style={{
              '--card-bg': wf.pastel.bg,
              '--card-border': wf.pastel.border,
              '--card-accent': wf.pastel.accent,
              '--card-badge': wf.pastel.badgeBg
            }}
            onClick={() => handleSelectWorkflow(wf)}
          >
            <div className="workflow-card-top">
              <div className="workflow-icon-wrap">
                <img src={wf.icon} alt={wf.title[lang]} loading="lazy" />
              </div>
              <div>
                <h3 className="workflow-title">{wf.title[lang]}</h3>
                <div className="workflow-exports">
                  {wf.exports.map((ex) => (
                    <span className="export-chip" key={ex}>
                      {ex}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <p className="workflow-subtitle">{wf.subtitle[lang]}</p>

            <span className="workflow-cta">
              {t.startWorkflow}
              <ForwardArrow size={15} />
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}

import React, { useState } from 'react';
import { Check, Copy, ExternalLink } from 'lucide-react';
import { AI_MODELS } from '../../data/aiModels';
import BookPipeline from '../BookPipeline';

export default function StepLaunch({
  BackArrow,
  bookJob,
  handleBookFinished,
  showToast,
  ForwardArrow,
  customPrompt,
  handleCopyAndOpen,
  handleCopyOnly,
  handleSelectModel,
  lang,
  selectedModel,
  selectedModelId,
  setCustomPrompt,
  setPromptEditedManually,
  setStep,
  t
}) {
  // Long books default to the part-by-part pipeline; the user can opt out.
  const [singlePrompt, setSinglePrompt] = useState(false);
  const useBookPipeline = bookJob && !singlePrompt;

  return (
    <section className="studio-card">
      <div className="section-heading" style={{ textAlign: 'start', marginBottom: 18 }}>
        <h2>{t.step3Heading}</h2>
        <p style={{ margin: 0 }}>{t.step3Sub}</p>
        <p className="copy-back-hint">📋 {t.copyBackHint}</p>
      </div>

      <div className="models-grid">
        {AI_MODELS.map((model) => {
          const isSelected = selectedModelId === model.id;
          return (
            <button
              key={model.id}
              type="button"
              className={`model-card ${isSelected ? 'selected' : ''}`}
              style={{
                '--model-color': model.color,
                '--model-bg': model.bg
              }}
              onClick={() => handleSelectModel(model.id)}
            >
              <div className="model-top">
                <span className="model-badge">{model.badge}</span>
                {isSelected && <Check size={18} color={model.color} />}
              </div>
              <div>
                <h3 className="model-name">{model.name}</h3>
                <span className="model-provider">{model.provider}</span>
              </div>
              <p className="model-tagline">{model.tagline[lang]}</p>
            </button>
          );
        })}
      </div>

      {bookJob && (
        <button type="button" className="quality-toggle" style={{ marginBottom: 12 }} onClick={() => setSinglePrompt((v) => !v)}>
          {singlePrompt ? t.bookPipelineLink : t.bookSinglePromptLink}
        </button>
      )}

      {useBookPipeline ? (
        <BookPipeline
          sourceContent={bookJob.sourceContent}
          book={bookJob.book}
          outputLang={bookJob.lang}
          model={selectedModel}
          t={t}
          showToast={showToast}
          onFinish={handleBookFinished}
        />
      ) : (
        <>
        <div className="form-block">
          <label className="form-label" htmlFor="prompt-box">
            {t.promptPreviewTitle}
          </label>
          <textarea
            id="prompt-box"
            className="studio-textarea prompt-editor"
            value={customPrompt}
            onChange={(e) => {
              setCustomPrompt(e.target.value);
              setPromptEditedManually(true);
            }}
          />
        </div>

        <div className="launch-hero">
          <div>
            <strong style={{ display: 'block', fontSize: '1.05rem', marginBottom: 4 }}>
              {selectedModel.name} ({selectedModel.provider})
            </strong>
            <span style={{ fontSize: '0.86rem', color: '#d6e4ff' }}>
              {selectedModel.tagline[lang]}
            </span>
          </div>
          <div className="toolbar-group">
            <button type="button" className="btn btn-secondary" onClick={handleCopyOnly}>
              <Copy size={16} />
              {t.copyOnly}
            </button>
            <button type="button" className="btn btn-gold" onClick={handleCopyAndOpen}>
              <ExternalLink size={16} />
              {t.copyAndOpen} {selectedModel.name}
            </button>
          </div>
        </div>

        </>
      )}

      <div className="actions-bar">
        <button type="button" className="btn btn-secondary" onClick={() => setStep(2)}>
          <BackArrow size={16} />
          {t.back}
        </button>
        <button type="button" className="btn btn-primary" onClick={() => setStep(4)}>
          {t.goToStep4}
          <ForwardArrow size={16} />
        </button>
      </div>
    </section>
  );
}

import React from 'react';
import { Check, FileUp, History, Repeat2, Sparkles, Wand2 } from 'lucide-react';
import ExpertPlanCard from '../ExpertPlanCard';

export default function StepBrief({
  BackArrow,
  ForwardArrow,
  answers,
  expertPlan,
  extraFields,
  extraValues,
  fileInputRef,
  handleFileUpload,
  uploadProgress,
  handleGeneratePrompt,
  history,
  idea,
  inputMode,
  lang,
  lectureMode,
  outputLang,
  selectedWorkflow,
  setAnswers,
  setExtraValues,
  setHistoryImportMode,
  setIdea,
  setInputMode,
  setLectureMode,
  setOutputLang,
  setShowHistory,
  setSourceContent,
  setStep,
  sourceAnalysis,
  sourceContent,
  sourceOriginTitle,
  t
}) {
  return (
    <section className="studio-card">
      {sourceOriginTitle && (
        <div className="origin-breadcrumb-bar">
          <Check size={15} />
          <span>{t.originBanner.replace('{title}', sourceOriginTitle)}</span>
        </div>
      )}
      <div
        className="selected-workflow-banner"
        style={{
          '--card-bg': selectedWorkflow.pastel.bg,
          '--card-border': selectedWorkflow.pastel.border
        }}
      >
        <div className="selected-workflow-left">
          <img src={selectedWorkflow.icon} alt={selectedWorkflow.title[lang]} />
          <div>
            <h3>{selectedWorkflow.title[lang]}</h3>
            <p>{selectedWorkflow.subtitle[lang]}</p>
          </div>
        </div>
        <button type="button" className="btn btn-ghost" onClick={() => setStep(1)}>
          {t.changeWorkflow}
        </button>
      </div>

      {/* INPUT MODE SWITCHER: 3 LECTURE MODES OR STANDARD NEW vs SOURCE */}
      {selectedWorkflow.id === 'lectures' ? (
        <div className="form-block" style={{ marginBottom: 16 }}>
          <span className="form-label" style={{ fontSize: '0.88rem' }}>{t.lectureModeLabel}</span>
          <div className="mode-switcher-row" style={{ marginBottom: 0 }}>
            <button
              type="button"
              className={`mode-tab-btn ${lectureMode === 'new' ? 'active' : ''}`}
              onClick={() => {
                setLectureMode('new');
                setInputMode('new');
              }}
            >
              <Sparkles size={15} />
              {t.lectureModeNew}
            </button>
            <button
              type="button"
              className={`mode-tab-btn ${lectureMode === 'upgrade' ? 'active' : ''}`}
              onClick={() => {
                setLectureMode('upgrade');
                setInputMode('source');
              }}
            >
              <Repeat2 size={15} />
              {t.lectureModeUpgrade}
            </button>
            <button
              type="button"
              className={`mode-tab-btn ${lectureMode === 'books' ? 'active' : ''}`}
              onClick={() => {
                setLectureMode('books');
                setInputMode('source');
              }}
            >
              <FileUp size={15} />
              {t.lectureModeBooks}
            </button>
          </div>
        </div>
      ) : (
        <div className="mode-switcher-row">
          <button
            type="button"
            className={`mode-tab-btn ${inputMode === 'new' ? 'active' : ''}`}
            onClick={() => setInputMode('new')}
          >
            <Sparkles size={15} />
            {t.inputModeNew}
          </button>
          <button
            type="button"
            className={`mode-tab-btn ${inputMode === 'source' ? 'active' : ''}`}
            onClick={() => setInputMode('source')}
          >
            <FileUp size={15} />
            {t.inputModeSource}
          </button>
        </div>
      )}

      {inputMode === 'source' && (
        <div className="source-import-box">
          <div className="paste-toolbar">
            <label className="form-label" htmlFor="source-input" style={{ margin: 0 }}>
              {t.sourceBoxLabel}
            </label>
            <div className="toolbar-group">
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,application/pdf,.docx,.txt,.md,.markdown"
                style={{ display: 'none' }}
                onChange={handleFileUpload}
              />
              <button
                type="button"
                className="btn btn-primary"
                style={{ padding: '8px 14px', fontSize: '0.84rem' }}
                onClick={() => fileInputRef.current?.click()}
              >
                <FileUp size={15} />
                {t.uploadFileBtn}
              </button>
              {history.length > 0 && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ padding: '8px 14px', fontSize: '0.84rem' }}
                  onClick={() => {
                    setHistoryImportMode(true);
                    setShowHistory(true);
                  }}
                >
                  <History size={15} />
                  {t.pickFromHistoryBtn}
                </button>
              )}
            </div>
          </div>

          {uploadProgress && (
            <div className="analysis-strip" role="status" aria-live="polite">
              <span className="analysis-tag">{uploadProgress}</span>
            </div>
          )}

          <textarea
            id="source-input"
            className="studio-textarea"
            style={{ minHeight: 150 }}
            value={sourceContent}
            onChange={(e) => setSourceContent(e.target.value)}
            placeholder={t.sourcePlaceholder}
          />

          {sourceAnalysis && (
            <div className="analysis-strip">
              <span className="analysis-tag strong">
                <Sparkles size={13} />
                {t.analysisBadge}
              </span>
              <span className="analysis-tag">
                {t.wordsCount.replace('{count}', String(sourceAnalysis.words))}
              </span>
              {sourceAnalysis.headings.length > 0 && (
                <span className="analysis-tag">
                  {t.headingsCount.replace('{count}', String(sourceAnalysis.headings.length))}
                </span>
              )}
              {selectedWorkflow.id === 'presentations' && (
                <span className="analysis-tag accent">
                  {t.suggestedSlidesLabel.replace('{count}', String(sourceAnalysis.suggestedSlides))}
                </span>
              )}
            </div>
          )}
        </div>
      )}

      <div className="form-block">
        <label className="form-label" htmlFor="idea-input">
          {t.ideaLabel}
        </label>
        <p className="form-hint">{t.ideaHint}</p>
        <textarea
          id="idea-input"
          className="studio-textarea"
          value={idea}
          onChange={(e) => setIdea(e.target.value)}
          placeholder={selectedWorkflow.ideaPlaceholder[lang]}
        />
        <div className="examples-row">
          <span className="examples-label">{t.quickExamples}</span>
          {selectedWorkflow.examples[lang].map((ex, i) => (
            <button
              key={i}
              type="button"
              className="example-chip"
              onClick={() => setIdea(ex)}
            >
              {ex}
            </button>
          ))}
        </div>
      </div>

      <div className="form-block">
        <span className="form-label">{t.smartQuestionsTitle}</span>
        <div className="questions-grid">
          {selectedWorkflow.questions.map((q) => (
            <div className="question-box" key={q.id}>
              <p className="question-title">{q.label[lang]}</p>
              <div className="options-wrap">
                {q.options.map((opt) => {
                  const val = opt[lang];
                  const isSelected = answers[q.id] === val;
                  return (
                    <button
                      key={val}
                      type="button"
                      className={`option-pill ${isSelected ? 'selected' : ''}`}
                      onClick={() =>
                        setAnswers((prev) => ({
                          ...prev,
                          [q.id]: val
                        }))
                      }
                    >
                      {val}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* SKILL-SPECIFIC OPTIONAL PRECISION FIELDS */}
      {extraFields.length > 0 && (
        <div className="form-block">
          <span className="form-label">{t.extraDetailsTitle}</span>
          <div className="extra-fields-grid">
            {extraFields.map((field) => (
              <div className="question-box" key={field.id}>
                <label className="question-title" htmlFor={`extra-${field.id}`} style={{ display: 'block' }}>
                  {field.label[lang]}
                </label>
                <input
                  id={`extra-${field.id}`}
                  type="text"
                  className="studio-input"
                  value={extraValues[field.id] || ''}
                  onChange={(e) =>
                    setExtraValues((prev) => ({
                      ...prev,
                      [field.id]: e.target.value
                    }))
                  }
                  placeholder={field.placeholder[lang]}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="form-block">
        <label className="form-label" htmlFor="vision-input">
          {t.visionLabel}
        </label>
        <p className="form-hint">{t.visionHint}</p>
        <textarea
          id="vision-input"
          className="studio-textarea"
          style={{ minHeight: 80 }}
          value={extraValues.vision || ''}
          onChange={(e) =>
            setExtraValues((prev) => ({
              ...prev,
              vision: e.target.value
            }))
          }
          placeholder={t.visionPlaceholder}
        />
      </div>

      <ExpertPlanCard plan={expertPlan} t={t} />

      <div className="form-block">
        <span className="form-label">{t.outputLangLabel}</span>
        <div className="options-wrap">
          {Object.entries(t.outputLangs).map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={`option-pill ${outputLang === key ? 'selected' : ''}`}
              onClick={() => setOutputLang(key)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="actions-bar">
        <button type="button" className="btn btn-secondary" onClick={() => setStep(1)}>
          <BackArrow size={16} />
          {t.back}
        </button>
        <button type="button" className="btn btn-primary" onClick={handleGeneratePrompt}>
          <Wand2 size={17} />
          {t.buildPromptBtn}
          <ForwardArrow size={16} />
        </button>
      </div>
    </section>
  );
}

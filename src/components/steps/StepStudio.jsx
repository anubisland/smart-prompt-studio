import React, { useState } from 'react';
import { Bookmark, Check, ClipboardPaste, Copy, Download, ExternalLink, FileSpreadsheet, FileText, Image as ImageIcon, Layers, Presentation, Repeat2, Sparkles, Trash2 } from 'lucide-react';
import DesignStudioBar from '../DesignStudioBar';
import QualityPanel from '../QualityPanel';
import { handleRichPaste } from '../../clipboard/readClipboard';
import DesignNextStep from '../DesignNextStep';
import ExpertCouncil from '../ExpertCouncil';
import ExpertReviewPanel from '../ExpertReviewPanel';
import StudioPreview from '../StudioPreview';
import { appendContinuation } from '../../utils/continuation';

export default function StepStudio({
  BackArrow,
  ForwardArrow,
  aiResponse,
  designConfig,
  exportingType,
  expertLang,
  expertNote,
  expertPlan,
  expertReview,
  handleExport,
  handleLoadDemo,
  handlePasteFromClipboard,
  handleSaveHistory,
  handleSmartHandoff,
  responseCheck,
  promptText,
  selectedModel,
  handoffOptions,
  hasNextPartCue,
  isCurrentSaved,
  lang,
  parsedDoc,
  parsedSlides,
  previewRef,
  slideControlRef,
  selectedWorkflow,
  setAiResponse,
  setDesignConfig,
  setIsCurrentSaved,
  setShowRawEditor,
  setStep,
  setViewMode,
  showRawEditor,
  showToast,
  t,
  viewMode
}) {
  // Append box and design panel are view-only state of this step; they reset
  // whenever the step unmounts (new workflow, new prompt).
  const [showDesignPanel, setShowDesignPanel] = useState(false);
  const [showAppendBox, setShowAppendBox] = useState(false);
  const [appendDraft, setAppendDraft] = useState('');

  return (
    <section className="studio-card">
      <div className="section-heading" style={{ textAlign: 'start', marginBottom: 16 }}>
        <h2>{t.step4Heading}</h2>
        <p style={{ margin: 0 }}>{t.step4Sub}</p>
        <p className="copy-back-hint">📋 {t.copyBackHint}</p>
      </div>

      {!aiResponse.trim() ? (
        /* CLEAN PASTE-ONLY VIEW BEFORE RESPONSE ARRIVES */
        <div>
          <div className="paste-toolbar">
            <div className="toolbar-group">
              <button
                type="button"
                className="btn btn-primary"
                onClick={handlePasteFromClipboard}
              >
                <ClipboardPaste size={16} />
                {t.pasteClipboard}
              </button>
              <button type="button" className="btn btn-gold" onClick={handleLoadDemo}>
                <Sparkles size={16} />
                {t.loadDemo}
              </button>
            </div>
            <button type="button" className="btn btn-secondary" onClick={() => setStep(3)}>
              <BackArrow size={15} />
              {t.back}
            </button>
          </div>

          <textarea
            className="studio-textarea"
                onPaste={handleRichPaste}
            style={{ minHeight: 190 }}
            value={aiResponse}
            onChange={(e) => {
              setAiResponse(e.target.value);
              setIsCurrentSaved(false);
            }}
            placeholder={t.pastePlaceholder}
          />
        </div>
      ) : (
        /* CLEAN RESULT STUDIO ONCE RESPONSE IS PASTED */
        <div>
          {/* CLEAR SAVE STATUS BAR */}
          <div className={`save-status-bar ${isCurrentSaved ? 'saved' : 'unsaved'}`}>
            <div className="save-status-left">
              {isCurrentSaved ? <Check size={16} /> : <Bookmark size={16} />}
              <strong>
                {isCurrentSaved ? t.savedStatusBadge : t.unsavedStatusBadge}
              </strong>
            </div>
            <div className="toolbar-group">
              {!isCurrentSaved && (
                <button
                  type="button"
                  className="btn btn-gold"
                  style={{ padding: '7px 14px', fontSize: '0.84rem' }}
                  onClick={handleSaveHistory}
                >
                  <Bookmark size={15} />
                  {t.saveNowBtn}
                </button>
              )}
              <button
                type="button"
                className="btn btn-primary"
                style={{ padding: '7px 12px', fontSize: '0.82rem' }}
                onClick={handlePasteFromClipboard}
              >
                <ClipboardPaste size={14} />
                {t.pasteClipboard}
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ padding: '7px 12px', fontSize: '0.82rem' }}
                onClick={() => setShowDesignPanel((v) => !v)}
              >
                {showDesignPanel ? t.hideDesignBtn : t.toggleDesignBtn}
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                style={{ padding: '7px 12px', fontSize: '0.82rem' }}
                onClick={() => setShowRawEditor((v) => !v)}
              >
                {showRawEditor ? t.toggleRawTextHide : t.toggleRawTextShow}
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                style={{ padding: '7px 10px', fontSize: '0.82rem' }}
                onClick={() => {
                  setAiResponse('');
                  setIsCurrentSaved(false);
                  setShowRawEditor(false);
                }}
              >
                <Trash2 size={14} />
                {t.clearText}
              </button>
            </div>
          </div>

          {selectedWorkflow.id === 'design' && (
            <DesignNextStep text={responseCheck.text} t={t} showToast={showToast} />
          )}

          <QualityPanel check={responseCheck} modelName={selectedModel.name} lang={lang} t={t} showToast={showToast} />

          <ExpertReviewPanel review={expertReview} note={expertNote} modelName={selectedModel.name} lang={lang} promptLang={expertLang} t={t} showToast={showToast} />

          <ExpertCouncil
            aiResponse={aiResponse}
            onReplace={(text) => {
              setAiResponse(text);
              setIsCurrentSaved(false);
            }}
            workflow={selectedWorkflow}
            plan={expertPlan}
            lang={lang}
            promptLang={expertLang}
            promptText={promptText}
            selectedModel={selectedModel}
            t={t}
            showToast={showToast}
          />

          {/* SMART CONTINUATION BANNER — ONLY SHOWN WHEN AI INDICATES A NEXT PART */}
          {hasNextPartCue && (
            <div className="origin-breadcrumb-bar" style={{ justifyContent: 'space-between', flexWrap: 'wrap', background: '#eff6ff', borderColor: '#93c5fd', color: '#1e3a8a' }}>
              <span>{t.continuationNotice}</span>
              <div className="toolbar-group">
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(t.copyContinuePromptText);
                      showToast(t.copyContinueToast);
                    } catch {
                      showToast(t.clipboardDenied);
                    }
                  }}
                >
                  <Copy size={14} />
                  {t.copyContinuePromptBtn}
                </button>
                <button
                  type="button"
                  className="btn btn-gold"
                  style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                  onClick={() => setShowAppendBox((v) => !v)}
                >
                  {t.appendPartBtn}
                </button>
              </div>
            </div>
          )}

          {!hasNextPartCue && aiResponse.trim() && !showAppendBox && (
            <div className="toolbar-group" style={{ marginBottom: 10 }}>
              <button type="button" className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.8rem' }} onClick={() => setShowAppendBox(true)} title={t.appendAnyPartHint}>
                {t.appendPartBtn}
              </button>
            </div>
          )}

          {showAppendBox && (
            <div className="source-import-box" style={{ marginBottom: 14 }}>
              <label className="form-label" style={{ fontSize: '0.88rem' }}>
                {t.appendPartTitle}
              </label>
              <textarea
                className="studio-textarea"
                onPaste={handleRichPaste}
                style={{ minHeight: 120, marginBottom: 10 }}
                value={appendDraft}
                onChange={(e) => setAppendDraft(e.target.value)}
                placeholder={t.pastePlaceholder}
              />
              <div className="toolbar-group">
                <button
                  type="button"
                  className="btn btn-gold"
                  disabled={!appendDraft.trim()}
                  onClick={() => {
                    setAiResponse((prev) => appendContinuation(prev, appendDraft));
                    setAppendDraft('');
                    setShowAppendBox(false);
                    setIsCurrentSaved(false);
                    showToast(t.appendPartSuccess);
                  }}
                >
                  <Check size={15} />
                  {t.appendPartApply}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowAppendBox(false)}
                >
                  {t.close}
                </button>
              </div>
            </div>
          )}

          {showRawEditor && (
            <textarea
              className="studio-textarea"
                onPaste={handleRichPaste}
              style={{ minHeight: 160, marginBottom: 16 }}
              value={aiResponse}
              onChange={(e) => {
                setAiResponse(e.target.value);
                setIsCurrentSaved(false);
              }}
              placeholder={t.pastePlaceholder}
            />
          )}

          {/* LIVE DESIGN THEME & TYPOGRAPHY SWITCHER (ON DEMAND — COLLAPSED BY DEFAULT) */}
          {showDesignPanel && (
            <div style={{ marginTop: 14 }}>
              <DesignStudioBar
                workflowId={selectedWorkflow.id}
                designConfig={designConfig}
                onChange={setDesignConfig}
                lang={lang}
                t={t}
                compact
              />
            </div>
          )}

          {/* VIEW MODE + DIRECT EXPORTS BAR */}
          <div className="studio-controls-bar">
            <div className="view-tabs" role="tablist">
              <button
                type="button"
                className={`view-tab ${viewMode === 'document' ? 'active' : ''}`}
                onClick={() => setViewMode('document')}
              >
                <FileText size={15} />
                {t.viewModes.document}
              </button>
              <button
                type="button"
                className={`view-tab ${viewMode === 'slides' ? 'active' : ''}`}
                onClick={() => setViewMode('slides')}
              >
                <Presentation size={15} />
                {t.viewModes.slides}
              </button>
              <button
                type="button"
                className={`view-tab ${viewMode === 'visual' ? 'active' : ''}`}
                onClick={() => setViewMode('visual')}
              >
                <Layers size={15} />
                {t.viewModes.visual}
              </button>
            </div>

            <div className="export-buttons">
              <button
                type="button"
                className="export-btn export-word"
                disabled={Boolean(exportingType)}
                onClick={() => handleExport('docx')}
              >
                <FileSpreadsheet size={15} />
                {exportingType === 'docx' ? t.exporting : t.exportWord}
              </button>
              <button
                type="button"
                className="export-btn export-pptx"
                disabled={Boolean(exportingType)}
                onClick={() => handleExport('pptx')}
              >
                <Presentation size={15} />
                {exportingType === 'pptx' ? t.exporting : t.exportPptx}
              </button>
              <button
                type="button"
                className="export-btn export-gslides"
                disabled={Boolean(exportingType)}
                onClick={() => handleExport('gslides')}
              >
                <ExternalLink size={15} />
                {exportingType === 'gslides' ? t.exporting : t.exportGSlides}
              </button>
              <button
                type="button"
                className="export-btn export-pdf"
                disabled={Boolean(exportingType)}
                onClick={() => handleExport('pdf')}
              >
                <FileText size={15} />
                {exportingType === 'pdf' ? t.exporting : t.exportPdf}
              </button>
              <button
                type="button"
                className="export-btn export-png"
                disabled={Boolean(exportingType)}
                onClick={() => handleExport('png')}
              >
                <ImageIcon size={15} />
                {exportingType === 'png' ? t.exporting : t.exportPng}
              </button>
              <button
                type="button"
                className="export-btn export-save"
                disabled={Boolean(exportingType)}
                onClick={() => handleExport('md')}
              >
                <Download size={15} />
                {t.exportMd}
              </button>
              {['documents', 'content'].includes(selectedWorkflow.id) && (
                <button
                  type="button"
                  className="export-btn export-save"
                  onClick={async () => {
                    try {
                      const plain = responseCheck.text
                        .replace(/\[LAYOUT:[^\]]+\]/g, '')
                        .replace(/^#{1,4}\s+/gm, '')
                        .replace(/\*\*([^*]+)\*\*/g, '$1')
                        .replace(/\*([^*]+)\*/g, '$1')
                        .trim();
                      await navigator.clipboard.writeText(plain);
                      showToast(t.copyCleanTextToast);
                    } catch {
                      showToast(t.clipboardDenied);
                    }
                  }}
                >
                  <Copy size={15} />
                  {t.copyCleanTextBtn}
                </button>
              )}
            </div>
          </div>

          {/* LIVE FORMATTED PREVIEW */}
          <StudioPreview
            previewRef={previewRef}
            slideControlRef={slideControlRef}
            parsed={parsedDoc}
            slides={parsedSlides}
            rawText={aiResponse}
            onUpdateRawText={(updated) => {
              setAiResponse(updated);
              setIsCurrentSaved(false);
            }}
            viewMode={viewMode}
            workflow={selectedWorkflow}
            designConfig={designConfig}
            onChangeDesign={(nextCfg) => {
              setDesignConfig(nextCfg);
              setIsCurrentSaved(false);
            }}
            onSaveToVault={handleSaveHistory}
            t={t}
            uiLang={lang}
          />

          {/* CLEAR CLOSURE & NEXT STEP CARD */}
          <div className="closure-card">
            <div className="closure-header">
              <h3>{t.closureTitle}</h3>
              <p>{t.closureSub}</p>
            </div>
            <div className="closure-actions">
              {!isCurrentSaved && (
                <button type="button" className="btn btn-gold" onClick={handleSaveHistory}>
                  <Bookmark size={16} />
                  {t.saveNowBtn}
                </button>
              )}
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setStep(1);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                {t.finishReturnHome}
              </button>
              {handoffOptions.map((opt) => (
                <button
                  key={opt.targetId}
                  type="button"
                  className="btn btn-primary"
                  onClick={() => handleSmartHandoff(opt.targetId)}
                >
                  <Repeat2 size={15} />
                  {opt.label[lang]}
                  <ForwardArrow size={15} />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

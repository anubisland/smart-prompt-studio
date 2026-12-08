import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  ClipboardPaste,
  Copy,
  Download,
  ExternalLink,
  FileImage,
  FileSpreadsheet,
  FileText,
  Globe,
  History,
  Image as ImageIcon,
  Layers,
  Presentation,
  Sparkles,
  Trash2,
  Wand2,
  X
} from 'lucide-react';
import { TRANSLATIONS } from './data/translations';
import { WORKFLOWS } from './data/workflows';
import { AI_MODELS } from './data/aiModels';
import { buildSmartPrompt } from './utils/promptEngine';
import { parseMarkdownDocument, parseSlidesFromMarkdown } from './utils/markdownParser';
import { exportToDocx, exportToPdf, exportToPng, exportToPptx } from './utils/exporters';
import StudioPreview from './components/StudioPreview';

const HISTORY_STORAGE_KEY = 'anubisland_smart_prompt_history_v1';

export default function App() {
  const [lang, setLang] = useState('ar');
  const [step, setStep] = useState(1);
  const [selectedWorkflowId, setSelectedWorkflowId] = useState(null);
  const [idea, setIdea] = useState('');
  const [answers, setAnswers] = useState({});
  const [outputLang, setOutputLang] = useState('ar');
  const [selectedModelId, setSelectedModelId] = useState('chatgpt');
  const [customPrompt, setCustomPrompt] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [viewMode, setViewMode] = useState('document');
  const [exportingType, setExportingType] = useState(null);
  const [toast, setToast] = useState('');
  const [showHistory, setShowHistory] = useState(false);
  const [history, setHistory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(HISTORY_STORAGE_KEY) || '[]');
    } catch {
      return [];
    }
  });
  const [installPromptEvent, setInstallPromptEvent] = useState(null);

  const previewRef = useRef(null);
  const toastTimerRef = useRef(null);

  const t = TRANSLATIONS[lang];
  const selectedWorkflow = useMemo(
    () => WORKFLOWS.find((w) => w.id === selectedWorkflowId) || WORKFLOWS[0],
    [selectedWorkflowId]
  );
  const selectedModel = useMemo(
    () => AI_MODELS.find((m) => m.id === selectedModelId) || AI_MODELS[0],
    [selectedModelId]
  );

  // Sync HTML dir & lang
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  // Capture PWA install prompt
  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setInstallPromptEvent(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const showToast = (msg) => {
    setToast(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(''), 3400);
  };

  const handleSelectWorkflow = (wf) => {
    setSelectedWorkflowId(wf.id);
    const defaultAnswers = {};
    wf.questions.forEach((q) => {
      defaultAnswers[q.id] = q.options[0][lang];
    });
    setAnswers(defaultAnswers);
    setViewMode(wf.defaultView || 'document');
    setOutputLang(lang);
    setStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleLanguage = () => {
    const nextLang = lang === 'ar' ? 'en' : 'ar';
    setLang(nextLang);
    if (outputLang === lang) {
      setOutputLang(nextLang);
    }
  };

  const handleGeneratePrompt = () => {
    if (!idea.trim()) {
      showToast(t.ideaRequiredToast);
      return;
    }
    const generated = buildSmartPrompt({
      workflow: selectedWorkflow,
      idea,
      answers,
      outputLang,
      uiLang: lang
    });
    setCustomPrompt(generated);
    setStep(3);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCopyOnly = async () => {
    try {
      await navigator.clipboard.writeText(customPrompt);
      showToast(t.copiedToast);
    } catch {
      showToast(t.clipboardDenied);
    }
  };

  const handleCopyAndOpen = async () => {
    try {
      await navigator.clipboard.writeText(customPrompt);
    } catch {
      // still open the AI model
    }
    window.open(selectedModel.url, '_blank', 'noopener,noreferrer');
    showToast(t.openedToast.replace('{model}', selectedModel.name));
    setStep(4);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePasteFromClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setAiResponse(text);
      }
    } catch {
      showToast(t.clipboardDenied);
    }
  };

  const handleLoadDemo = () => {
    const demoLang = outputLang === 'en' ? 'en' : lang;
    setAiResponse(selectedWorkflow.demoResponse[demoLang] || selectedWorkflow.demoResponse.ar);
  };

  const parsedDoc = useMemo(() => parseMarkdownDocument(aiResponse), [aiResponse]);
  const parsedSlides = useMemo(() => parseSlidesFromMarkdown(aiResponse), [aiResponse]);

  const handleExport = async (type) => {
    if (!aiResponse.trim()) return;
    setExportingType(type);
    try {
      const wfTitle = selectedWorkflow.title[parsedDoc.isArabic ? 'ar' : 'en'];
      if (type === 'docx') {
        await exportToDocx(parsedDoc, { workflowTitle: wfTitle });
      } else if (type === 'pptx') {
        await exportToPptx(parsedSlides, { workflowTitle: wfTitle });
      } else if (type === 'pdf' && previewRef.current) {
        await exportToPdf(previewRef.current, parsedDoc.title || wfTitle);
      } else if (type === 'png' && previewRef.current) {
        await exportToPng(previewRef.current, parsedDoc.title || wfTitle);
      }
      showToast(t.exportSuccess);
    } catch (err) {
      console.error(err);
      showToast(t.exportError);
    } finally {
      setExportingType(null);
    }
  };

  const handleSaveHistory = () => {
    if (!aiResponse.trim()) return;
    const entry = {
      id: Date.now().toString(),
      workflowId: selectedWorkflow.id,
      title: parsedDoc.title || selectedWorkflow.title[lang],
      response: aiResponse,
      viewMode,
      createdAt: new Date().toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-US')
    };
    const next = [entry, ...history].slice(0, 20);
    setHistory(next);
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
    showToast(t.savedToast);
  };

  const handleLoadHistoryItem = (item) => {
    setSelectedWorkflowId(item.workflowId);
    setAiResponse(item.response);
    setViewMode(item.viewMode || 'document');
    setShowHistory(false);
    setStep(4);
  };

  const handleDeleteHistoryItem = (id) => {
    const next = history.filter((h) => h.id !== id);
    setHistory(next);
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next));
  };

  const handleInstallPwa = async () => {
    if (!installPromptEvent) return;
    installPromptEvent.prompt();
    await installPromptEvent.userChoice;
    setInstallPromptEvent(null);
  };

  const canJumpToStep = (num) => {
    if (num === 1) return true;
    if (!selectedWorkflowId) return false;
    if (num === 2) return true;
    if (num === 3) return Boolean(customPrompt || idea.trim());
    if (num === 4) return true;
    return false;
  };

  const ForwardArrow = lang === 'ar' ? ArrowLeft : ArrowRight;
  const BackArrow = lang === 'ar' ? ArrowRight : ArrowLeft;

  return (
    <div className="app-shell">
      {/* LUXURY ROYAL NAVY & GOLD HEADER (CLEAN: BANNER + QUICK ACTIONS) */}
      <header className="luxury-header">
        <div className="header-inner">
          <div className="header-top-row">
            <div
              className="brand-banner-trigger"
              onClick={() => setStep(1)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') setStep(1);
              }}
            >
              <img
                src="./assets/icons/header-banner.png"
                alt={`${t.appTitle} | ${t.appSubtitle}`}
                className="brand-banner-img"
              />
            </div>

            <div className="header-actions">
              {installPromptEvent && (
                <button
                  type="button"
                  className="header-btn header-btn-gold"
                  onClick={handleInstallPwa}
                >
                  <Download size={15} />
                  <span>{t.installApp}</span>
                </button>
              )}
              <button
                type="button"
                className="header-btn"
                onClick={() => setShowHistory(true)}
              >
                <History size={15} />
                <span>
                  {t.historyBtn} ({history.length})
                </span>
              </button>
              <button
                type="button"
                className="header-btn"
                onClick={handleToggleLanguage}
              >
                <Globe size={15} />
                <span>{t.langSwitch}</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* MAIN STUDIO AREA */}
      <main className="main-container">
        {/* LIGHTER BLUE GRADIENT SUB-HERO CARD (INFO + FREE BADGE + 4-STEP BAR) */}
        <section className="hero-subcard" aria-label={t.appTitle}>
          <div className="hero-subcard-top">
            <div className="hero-subcard-info">
              <div className="brand-pill-row">
                <span className="anubis-badge">
                  <Sparkles size={11} />
                  {t.brand}
                </span>
                <span className="free-pill">{t.freeBadge}</span>
              </div>
              <div className="hero-title-row">
                <h1 className="hero-subcard-title">{t.appTitle}</h1>
                <span className="hero-subcard-subtitle">{t.appSubtitle}</span>
              </div>
              <p className="hero-subcard-tagline">{t.headerTagline}</p>
            </div>
          </div>

          <nav className="stepper-bar" aria-label="Progress">
            {t.steps.map((s) => {
              const isActive = step === s.num;
              const isDone = step > s.num && selectedWorkflowId;
              return (
                <button
                  key={s.num}
                  type="button"
                  className={`step-pill ${isActive ? 'active' : ''} ${isDone ? 'completed' : ''}`}
                  disabled={!canJumpToStep(s.num)}
                  onClick={() => {
                    if (s.num === 3 && !customPrompt && idea.trim()) {
                      handleGeneratePrompt();
                    } else {
                      setStep(s.num);
                    }
                  }}
                >
                  <span className="step-num">
                    {isDone ? <Check size={14} /> : s.num}
                  </span>
                  <span className="step-label">{s.title}</span>
                </button>
              );
            })}
          </nav>
        </section>
        {/* STEP 1: CHOOSE WORKFLOW */}
        {step === 1 && (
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
        )}

        {/* STEP 2: IDEA & SMART QUESTIONS */}
        {step === 2 && (
          <section className="studio-card">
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
        )}

        {/* STEP 3: CHOOSE AI MODEL & LAUNCH */}
        {step === 3 && (
          <section className="studio-card">
            <div className="section-heading" style={{ textAlign: 'start', marginBottom: 18 }}>
              <h2>{t.step3Heading}</h2>
              <p style={{ margin: 0 }}>{t.step3Sub}</p>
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
                    onClick={() => setSelectedModelId(model.id)}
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

            <div className="form-block">
              <label className="form-label" htmlFor="prompt-box">
                {t.promptPreviewTitle}
              </label>
              <textarea
                id="prompt-box"
                className="studio-textarea prompt-editor"
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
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
        )}

        {/* STEP 4: PASTE AI RESPONSE & INSTANT EXPORT */}
        {step === 4 && (
          <section className="studio-card">
            <div className="section-heading" style={{ textAlign: 'start', marginBottom: 16 }}>
              <h2>{t.step4Heading}</h2>
              <p style={{ margin: 0 }}>{t.step4Sub}</p>
            </div>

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
                {aiResponse && (
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => setAiResponse('')}
                  >
                    <Trash2 size={15} />
                    {t.clearText}
                  </button>
                )}
              </div>

              <button type="button" className="btn btn-secondary" onClick={() => setStep(3)}>
                <BackArrow size={15} />
                {t.back}
              </button>
            </div>

            <textarea
              className="studio-textarea"
              style={{ minHeight: 150 }}
              value={aiResponse}
              onChange={(e) => setAiResponse(e.target.value)}
              placeholder={t.pastePlaceholder}
            />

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
                  disabled={!aiResponse.trim() || Boolean(exportingType)}
                  onClick={() => handleExport('docx')}
                >
                  <FileSpreadsheet size={15} />
                  {exportingType === 'docx' ? t.exporting : t.exportWord}
                </button>
                <button
                  type="button"
                  className="export-btn export-pptx"
                  disabled={!aiResponse.trim() || Boolean(exportingType)}
                  onClick={() => handleExport('pptx')}
                >
                  <Presentation size={15} />
                  {exportingType === 'pptx' ? t.exporting : t.exportPptx}
                </button>
                <button
                  type="button"
                  className="export-btn export-pdf"
                  disabled={!aiResponse.trim() || Boolean(exportingType)}
                  onClick={() => handleExport('pdf')}
                >
                  <FileText size={15} />
                  {exportingType === 'pdf' ? t.exporting : t.exportPdf}
                </button>
                <button
                  type="button"
                  className="export-btn export-png"
                  disabled={!aiResponse.trim() || Boolean(exportingType)}
                  onClick={() => handleExport('png')}
                >
                  <ImageIcon size={15} />
                  {exportingType === 'png' ? t.exporting : t.exportPng}
                </button>
                <button
                  type="button"
                  className="export-btn export-save"
                  disabled={!aiResponse.trim()}
                  onClick={handleSaveHistory}
                >
                  <Bookmark size={15} />
                  {t.saveProject}
                </button>
              </div>
            </div>

            {/* LIVE FORMATTED PREVIEW */}
            {aiResponse.trim() ? (
              <StudioPreview
                previewRef={previewRef}
                parsed={parsedDoc}
                slides={parsedSlides}
                viewMode={viewMode}
                workflow={selectedWorkflow}
                t={t}
                uiLang={lang}
              />
            ) : (
              <div className="preview-stage empty-preview">
                <FileImage size={42} color="#94a3b8" />
                <h3>{t.emptyPreviewTitle}</h3>
                <p style={{ maxWidth: 460, margin: '0 auto 16px' }}>{t.emptyPreviewSub}</p>
                <button type="button" className="btn btn-gold" onClick={handleLoadDemo}>
                  <Sparkles size={16} />
                  {t.loadDemo}
                </button>
              </div>
            )}
          </section>
        )}
      </main>

      <footer className="app-footer">{t.footerText}</footer>

      {/* HISTORY MODAL */}
      {showHistory && (
        <div className="modal-backdrop" onClick={() => setShowHistory(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{t.historyTitle}</h3>
              <button
                type="button"
                className="header-btn"
                onClick={() => setShowHistory(false)}
                aria-label={t.close}
              >
                <X size={16} />
              </button>
            </div>
            <div className="modal-body">
              {history.length === 0 ? (
                <p style={{ color: '#64748b', textAlign: 'center', padding: '24px 0' }}>
                  {t.historyEmpty}
                </p>
              ) : (
                history.map((item) => (
                  <div className="history-item" key={item.id}>
                    <div>
                      <strong style={{ display: 'block', color: '#0b1b3b' }}>{item.title}</strong>
                      <span style={{ fontSize: '0.78rem', color: '#64748b' }}>
                        {item.createdAt}
                      </span>
                    </div>
                    <div className="toolbar-group">
                      <button
                        type="button"
                        className="btn btn-primary"
                        style={{ padding: '7px 12px', fontSize: '0.8rem' }}
                        onClick={() => handleLoadHistoryItem(item)}
                      >
                        {t.loadSaved}
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost"
                        style={{ padding: '7px 10px', fontSize: '0.8rem' }}
                        onClick={() => handleDeleteHistoryItem(item.id)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* TOAST */}
      {toast && (
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  );
}

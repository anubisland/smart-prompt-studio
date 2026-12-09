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
  FileUp,
  Globe,
  History,
  Image as ImageIcon,
  Layers,
  Presentation,
  Repeat2,
  Sparkles,
  Trash2,
  Wand2,
  X
} from 'lucide-react';
import { TRANSLATIONS } from './data/translations';
import { WORKFLOWS } from './data/workflows';
import { AI_MODELS } from './data/aiModels';
import { APP_VERSION } from './config/version';
import { parseMarkdownDocument, parseSlidesFromMarkdown } from './utils/markdownParser';
import {
  buildPptxBlob,
  exportToDocx,
  exportToPdf,
  exportToPng,
  exportToPptx
} from './utils/exporters';
import { getDefaultThemeForWorkflow, getThemeById } from './skills/themeLibrary';
import { analyzeSourceContent, extractTextFromUploadedFile } from './skills/contentAnalyzer';
import {
  compileSkillPrompt,
  HANDOFF_TARGETS,
  SKILL_EXTRA_FIELDS
} from './skills/skillRegistry';
import StudioPreview from './components/StudioPreview';
import DesignStudioBar from './components/DesignStudioBar';
import VaultModal from './components/VaultModal';
import {
  deleteVaultItem,
  exportVaultBackup,
  getVaultPayload,
  importVaultBackup,
  listVaultMeta,
  migrateLegacyHistory,
  renameVaultItem,
  saveVaultItem,
  toggleVaultStar
} from './utils/vaultDb';

export default function App() {
  const [lang, setLang] = useState('ar');
  const [step, setStep] = useState(1);
  const [selectedWorkflowId, setSelectedWorkflowId] = useState(null);
  const [inputMode, setInputMode] = useState('new'); // 'new' | 'source'
  const [lectureMode, setLectureMode] = useState('new'); // 'new' | 'upgrade' | 'books'
  const [idea, setIdea] = useState('');
  const [sourceContent, setSourceContent] = useState('');
  const [answers, setAnswers] = useState({});
  const [extraValues, setExtraValues] = useState({});
  const [designConfig, setDesignConfig] = useState({
    themeId: 'royal-navy-gold',
    font: 'Cairo',
    headingSize: 'lg',
    bodySize: 'md',
    slideAlign: 'center'
  });
  const [outputLang, setOutputLang] = useState('ar');
  const [selectedModelId, setSelectedModelId] = useState('chatgpt');
  const [customPrompt, setCustomPrompt] = useState('');
  const [promptEditedManually, setPromptEditedManually] = useState(false);
  const [aiResponse, setAiResponse] = useState('');
  const [isCurrentSaved, setIsCurrentSaved] = useState(false);
  const [showRawEditor, setShowRawEditor] = useState(false);
  const [showDesignPanel, setShowDesignPanel] = useState(false);
  const [showAppendBox, setShowAppendBox] = useState(false);
  const [appendDraft, setAppendDraft] = useState('');
  const [sourceOriginTitle, setSourceOriginTitle] = useState('');
  const [viewMode, setViewMode] = useState('document');
  const [exportingType, setExportingType] = useState(null);
  const [toast, setToast] = useState('');
  const [showHistory, setShowHistory] = useState(false);
  const [historyImportMode, setHistoryImportMode] = useState(false);
  const [history, setHistory] = useState([]);
  const [installPromptEvent, setInstallPromptEvent] = useState(null);

  const previewRef = useRef(null);
  const fileInputRef = useRef(null);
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
  const sourceAnalysis = useMemo(
    () => (sourceContent.trim() ? analyzeSourceContent(sourceContent) : null),
    [sourceContent]
  );

  // Sync HTML dir & lang
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  // Load IndexedDB Smart Vault metadata (with automatic one-time legacy migration)
  const refreshVault = async () => {
    try {
      const metas = await listVaultMeta();
      setHistory(metas);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    (async () => {
      await migrateLegacyHistory();
      await refreshVault();
    })();
  }, []);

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
    toastTimerRef.current = setTimeout(() => setToast(''), 3600);
  };

  const initWorkflowState = (wf, { preserveSource = false } = {}) => {
    setSelectedWorkflowId(wf.id);
    const defaultAnswers = {};
    wf.questions.forEach((q) => {
      defaultAnswers[q.id] = q.options[0][lang];
    });
    setAnswers(defaultAnswers);
    setExtraValues({});
    setViewMode(wf.defaultView || 'document');
    setOutputLang(lang);
    const defaultTheme = getDefaultThemeForWorkflow(wf.id);
    setDesignConfig((prev) => ({
      ...prev,
      themeId: defaultTheme.id
    }));
    if (!preserveSource) {
      setInputMode('new');
      setLectureMode('new');
      setSourceContent('');
      setSourceOriginTitle('');
      setIdea('');
    }
    setCustomPrompt('');
    setAiResponse('');
    setPromptEditedManually(false);
    setIsCurrentSaved(false);
    setShowRawEditor(false);
    setShowAppendBox(false);
    setShowDesignPanel(false);
  };

  const handleSelectWorkflow = (wf) => {
    initWorkflowState(wf, { preserveSource: false });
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

  const buildCurrentPrompt = (modelOverrideId) => {
    const activeTheme = getThemeById(designConfig.themeId);
    return compileSkillPrompt({
      workflow: selectedWorkflow,
      idea,
      sourceContent: inputMode === 'source' ? sourceContent : '',
      lectureMode,
      answers,
      extraValues,
      theme: activeTheme,
      outputLang,
      uiLang: lang,
      modelId: modelOverrideId || selectedModelId
    });
  };

  const handleGeneratePrompt = () => {
    const hasIdea = idea.trim().length > 0;
    const hasSource = inputMode === 'source' && sourceContent.trim().length > 0;
    if (!hasIdea && !hasSource) {
      showToast(t.ideaRequiredToast);
      return;
    }
    const generated = buildCurrentPrompt(selectedModelId);
    setCustomPrompt(generated);
    setPromptEditedManually(false);
    // Smart auto-theme for Documents workflow: ATS Clean for CVs, Diplomatic Burgundy for formal letters
    if (selectedWorkflow.id === 'documents') {
      const docTypeVal = answers.docType || '';
      if (/سيرة ذاتية|CV/i.test(docTypeVal)) {
        setDesignConfig((prev) => ({ ...prev, themeId: 'ats-clean-mono' }));
      } else if (/خطاب رسمي|Formal Letter/i.test(docTypeVal)) {
        setDesignConfig((prev) => ({ ...prev, themeId: 'diplomatic-burgundy' }));
      } else {
        setDesignConfig((prev) => ({ ...prev, themeId: 'royal-navy-gold' }));
      }
    }
    // Clear any previous AI response so Step 4 is always clean & ready for the new reply
    setAiResponse('');
    setIsCurrentSaved(false);
    setShowRawEditor(false);
    setShowAppendBox(false);
    setStep(3);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectModel = (modelId) => {
    setSelectedModelId(modelId);
    if (!promptEditedManually && selectedWorkflowId) {
      setCustomPrompt(buildCurrentPrompt(modelId));
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const extracted = await extractTextFromUploadedFile(file);
      setSourceContent(extracted);
      setInputMode('source');
      const analysis = analyzeSourceContent(extracted);
      if (analysis?.firstTitle && !idea.trim()) {
        setIdea(analysis.firstTitle);
      }
      showToast(t.fileLoadedToast);
    } catch {
      showToast(t.fileUnsupportedToast);
    } finally {
      e.target.value = '';
    }
  };

  const handleSmartHandoff = async (targetWorkflowId) => {
    const targetWf = WORKFLOWS.find((w) => w.id === targetWorkflowId);
    if (!targetWf || !aiResponse.trim()) return;
    const contentToTransfer = aiResponse;
    const currentTitle = parsedDoc.title || selectedWorkflow.title[lang];

    // Auto-save current work into Smart Vault first so user never loses it!
    if (!isCurrentSaved) {
      try {
        await saveVaultItem({
          workflowId: selectedWorkflow.id,
          title: currentTitle,
          response: contentToTransfer,
          viewMode,
          designConfig,
          createdAtLabel: new Date().toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-US')
        });
        await refreshVault();
      } catch {
        // continue handoff even if storage fails
      }
    }

    const analysis = analyzeSourceContent(contentToTransfer);

    initWorkflowState(targetWf, { preserveSource: true });
    setInputMode('source');
    if (targetWf.id === 'lectures') {
      setLectureMode(selectedWorkflow.id === 'research' ? 'books' : 'upgrade');
    }
    setSourceContent(contentToTransfer);
    setSourceOriginTitle(currentTitle);
    setIdea(analysis?.firstTitle || currentTitle || '');
    setAiResponse('');
    setStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast(t.handoffAutoSavedToast.replace('{target}', targetWf.title[lang]));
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
        setIsCurrentSaved(false);
        setShowRawEditor(false);
      }
    } catch {
      showToast(t.clipboardDenied);
    }
  };

  const handleLoadDemo = () => {
    const demoLang = outputLang === 'en' ? 'en' : lang;
    setAiResponse(selectedWorkflow.demoResponse[demoLang] || selectedWorkflow.demoResponse.ar);
    setIsCurrentSaved(false);
    setShowRawEditor(false);
  };

  const parsedDoc = useMemo(() => parseMarkdownDocument(aiResponse), [aiResponse]);
  const parsedSlides = useMemo(() => parseSlidesFromMarkdown(aiResponse), [aiResponse]);
  const hasNextPartCue = useMemo(() => {
    if (!aiResponse.trim()) return false;
    const tail = aiResponse.trim().slice(-600);
    return /(نهاية الجزء|الجزء الثاني|الجزء الثالث|الجزء التالي|أكمل الجزء|لمتابعة التلخيص|يتبع في الجزء|End of Part|Continue to Part|Part 2|next part)/i.test(
      tail
    );
  }, [aiResponse]);

  const handleExport = async (type) => {
    if (!aiResponse.trim()) return;
    setExportingType(type);
    try {
      const wfTitle = selectedWorkflow.title[parsedDoc.isArabic ? 'ar' : 'en'];
      if (type === 'docx') {
        await exportToDocx(parsedDoc, { workflowTitle: wfTitle, designConfig });
      } else if (type === 'pptx') {
        await exportToPptx(parsedSlides, { workflowTitle: wfTitle, designConfig });
      } else if (type === 'gslides') {
        const { blob, fileName } = await buildPptxBlob(parsedSlides, {
          workflowTitle: wfTitle,
          designConfig
        });
        const pptxFile = new File([blob], fileName, {
          type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation'
        });

        // On Android tablets / phones / iOS, open native Share Sheet to send directly to Google Slides / Drive!
        if (navigator.canShare && navigator.canShare({ files: [pptxFile] })) {
          try {
            await navigator.share({
              files: [pptxFile],
              title: parsedDoc.title || wfTitle
            });
            showToast(t.exportSuccess);
            return;
          } catch (shareErr) {
            if (shareErr?.name === 'AbortError') return;
          }
        }

        // Desktop fallback: download .pptx and guide user to open it with Google Slides
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 1500);
        showToast(t.gSlidesToast);
        return;
      } else if (type === 'pdf' && previewRef.current) {
        await exportToPdf(previewRef.current, parsedDoc.title || wfTitle);
      } else if (type === 'png' && previewRef.current) {
        await exportToPng(previewRef.current, parsedDoc.title || wfTitle);
      } else if (type === 'md') {
        const blob = new Blob([aiResponse], { type: 'text/markdown;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${(parsedDoc.title || wfTitle).replace(/[\\/:*?"<>|]/g, '').trim().slice(0, 60) || 'document'}.md`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 1500);
      }
      showToast(t.exportSuccess);
    } catch (err) {
      console.error(err);
      showToast(t.exportError);
    } finally {
      setExportingType(null);
    }
  };

  const handleSaveHistory = async () => {
    if (!aiResponse.trim()) return;
    try {
      await saveVaultItem({
        workflowId: selectedWorkflow.id,
        title: parsedDoc.title || selectedWorkflow.title[lang],
        response: aiResponse,
        viewMode,
        designConfig,
        createdAtLabel: new Date().toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-US')
      });
      await refreshVault();
      setIsCurrentSaved(true);
      showToast(t.savedToast);
    } catch {
      showToast(t.exportError);
    }
  };

  const handleLoadHistoryItem = async (item) => {
    const fullResponse = await getVaultPayload(item.id);
    if (historyImportMode) {
      setSourceContent(fullResponse);
      setInputMode('source');
      if (!idea.trim()) setIdea(item.title || '');
      setShowHistory(false);
      setHistoryImportMode(false);
      showToast(t.fileLoadedToast);
      return;
    }

    setSelectedWorkflowId(item.workflowId);
    setAiResponse(fullResponse);
    setIsCurrentSaved(true);
    setShowRawEditor(false);
    setViewMode(item.viewMode || 'document');
    if (item.designConfig) setDesignConfig(item.designConfig);
    setShowHistory(false);
    setStep(4);
  };

  const handleToggleVaultStar = async (id) => {
    await toggleVaultStar(id);
    await refreshVault();
  };

  const handleRenameVaultItem = async (id, newTitle) => {
    await renameVaultItem(id, newTitle);
    await refreshVault();
  };

  const handleDeleteHistoryItem = async (id) => {
    await deleteVaultItem(id);
    await refreshVault();
  };

  const handleVaultBackupExport = async () => {
    try {
      const backup = await exportVaultBackup();
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `anubisland-smart-vault-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      showToast(t.vaultBackupSuccess);
    } catch {
      showToast(t.exportError);
    }
  };

  const handleVaultBackupImport = async (file) => {
    try {
      const text = await file.text();
      const json = JSON.parse(text);
      const count = await importVaultBackup(json);
      await refreshVault();
      showToast(t.vaultRestoreSuccess.replace('{count}', String(count)));
    } catch {
      showToast(t.vaultRestoreError);
    }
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
    if (num === 3) return Boolean(customPrompt || idea.trim() || sourceContent.trim());
    if (num === 4) return true;
    return false;
  };

  const ForwardArrow = lang === 'ar' ? ArrowLeft : ArrowRight;
  const BackArrow = lang === 'ar' ? ArrowRight : ArrowLeft;
  const extraFields = SKILL_EXTRA_FIELDS[selectedWorkflow.id] || [];
  const handoffOptions = HANDOFF_TARGETS[selectedWorkflow.id] || [];

  return (
    <div className="app-shell">
      {/* LUXURY ROYAL NAVY & GOLD HEADER */}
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
              <span className="version-header-pill" dir="ltr">
                Version {APP_VERSION.replace(/^v/i, '')}
              </span>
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
                onClick={() => {
                  setHistoryImportMode(false);
                  setShowHistory(true);
                }}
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
        {/* LIGHTER BLUE GRADIENT SUB-HERO CARD */}
        <section className="hero-subcard" aria-label={t.appTitle}>
          <div className="hero-subcard-top">
            <div className="hero-subcard-info">
              <div className="brand-pill-row">
                <span className="anubis-badge">
                  <Sparkles size={11} />
                  {t.brand}
                </span>
                <span className="free-pill">{t.freeBadge}</span>
                <span className="free-pill" dir="ltr" style={{ fontWeight: 800 }}>
                  {APP_VERSION}
                </span>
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
                    if (s.num === 3 && !customPrompt && (idea.trim() || sourceContent.trim())) {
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

        {/* STEP 2: IDEA / READY CONTENT + SMART QUESTIONS + DESIGN STUDIO */}
        {step === 2 && (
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
                      accept=".docx,.txt,.md,.markdown"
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

        {/* STEP 4: PASTE AI RESPONSE, LIVE THEME SWITCH & CLEAR CLOSURE */}
        {step === 4 && (
          <section className="studio-card">
            <div className="section-heading" style={{ textAlign: 'start', marginBottom: 16 }}>
              <h2>{t.step4Heading}</h2>
              <p style={{ margin: 0 }}>{t.step4Sub}</p>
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

                {showAppendBox && (
                  <div className="source-import-box" style={{ marginBottom: 14 }}>
                    <label className="form-label" style={{ fontSize: '0.88rem' }}>
                      {t.appendPartTitle}
                    </label>
                    <textarea
                      className="studio-textarea"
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
                          setAiResponse((prev) => `${prev.trim()}\n\n---\n\n${appendDraft.trim()}`);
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
                    {['apps', 'research', 'design', 'business'].includes(selectedWorkflow.id) && (
                      <button
                        type="button"
                        className="export-btn export-save"
                        disabled={Boolean(exportingType)}
                        onClick={() => handleExport('md')}
                      >
                        <Download size={15} />
                        {t.exportMd}
                      </button>
                    )}
                    {['documents', 'content'].includes(selectedWorkflow.id) && (
                      <button
                        type="button"
                        className="export-btn export-save"
                        onClick={async () => {
                          try {
                            const plain = aiResponse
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
        )}
      </main>

      <footer className="app-footer">
        {t.footerText} • <span dir="ltr">{APP_VERSION}</span>
      </footer>

      {/* PERSONAL SMART VAULT MODAL (IndexedDB) */}
      <VaultModal
        isOpen={showHistory}
        onClose={() => {
          setShowHistory(false);
          setHistoryImportMode(false);
        }}
        items={history}
        importMode={historyImportMode}
        lang={lang}
        t={t}
        onOpenItem={handleLoadHistoryItem}
        onToggleStar={handleToggleVaultStar}
        onRenameItem={handleRenameVaultItem}
        onDeleteItem={handleDeleteHistoryItem}
        onBackupExport={handleVaultBackupExport}
        onBackupImport={handleVaultBackupImport}
      />

      {/* TOAST */}
      {toast && (
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  );
}

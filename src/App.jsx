import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Download,
  Globe,
  History,
  Sparkles
} from 'lucide-react';
import { TRANSLATIONS } from './data/translations';
import { WORKFLOWS } from './data/workflows';
import { AI_MODELS } from './data/aiModels';
import { APP_VERSION } from './config/version';
import { parseMarkdownDocument, parseSlidesFromMarkdown } from './utils/markdownParser';
import { checkResponse } from './quality/responseCheck';
import { buildExpertPlan } from './expert/expertPlan';
import { extractExpertNote, reviewContent } from './expert/expertReview';
import { readClipboardMarkdown } from './clipboard/readClipboard';
import { countWords } from './books/bookSplitter';
import { hasContinuationCue } from './utils/continuation';
import { expandSlides } from './utils/slideSet';
import { getDefaultThemeForWorkflow, getThemeById } from './skills/themeLibrary';
import { analyzeSourceContent, extractTextFromUploadedFile } from './skills/contentAnalyzer';
import {
  compileSkillPrompt,
  HANDOFF_TARGETS,
  SKILL_EXTRA_FIELDS
} from './skills/skillRegistry';
import StepWorkflowPicker from './components/steps/StepWorkflowPicker';
import StepBrief from './components/steps/StepBrief';
import StepLaunch from './components/steps/StepLaunch';
import StepStudio from './components/steps/StepStudio';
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
  const [sourceOriginTitle, setSourceOriginTitle] = useState('');
  const [viewMode, setViewMode] = useState('document');
  const [exportingType, setExportingType] = useState(null);
  const [toast, setToast] = useState('');
  const [showHistory, setShowHistory] = useState(false);
  const [historyImportMode, setHistoryImportMode] = useState(false);
  const [history, setHistory] = useState([]);
  const [installPromptEvent, setInstallPromptEvent] = useState(null);

  const previewRef = useRef(null);
  const slideControlRef = useRef(null);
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
    } catch (err) {
      console.error('Vault read failed', err);
      showToast(t.vaultError);
    }
  };

  useEffect(() => {
    (async () => {
      try {
        await migrateLegacyHistory();
      } catch (err) {
        console.error('Legacy history migration failed', err);
      }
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
    setStep(3);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Books too long for one chat go through the part-by-part pipeline in step 3.
  const BOOK_PIPELINE_MIN_WORDS = 6000;
  const bookJob = useMemo(() => {
    const isLongSource =
      selectedWorkflow.id === 'research' &&
      inputMode === 'source' &&
      countWords(sourceContent) >= BOOK_PIPELINE_MIN_WORDS;
    if (!isLongSource) return null;
    return {
      sourceContent,
      lang: outputLang === 'both' ? lang : outputLang,
      book: {
        title: idea.trim() || sourceAnalysis?.firstTitle || '',
        meta: extraValues.bookMeta || '',
        focus: extraValues.focusLens || ''
      }
    };
  }, [selectedWorkflow.id, inputMode, sourceContent, outputLang, lang, idea, sourceAnalysis, extraValues]);

  const handleBookFinished = (bookDocument) => {
    setAiResponse(bookDocument);
    setIsCurrentSaved(false);
    setShowRawEditor(false);
    setViewMode('document');
    setStep(4);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectModel = (modelId) => {
    setSelectedModelId(modelId);
    if (!promptEditedManually && selectedWorkflowId) {
      setCustomPrompt(buildCurrentPrompt(modelId));
    }
  };

  const [uploadProgress, setUploadProgress] = useState('');
  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const extracted = await extractTextFromUploadedFile(file, {
        onProgress: (page, total) => setUploadProgress(t.pdfReadingProgress.replace('{page}', page).replace('{total}', total))
      });
      setSourceContent(extracted);
      setInputMode('source');
      const analysis = analyzeSourceContent(extracted);
      if (analysis?.firstTitle && !idea.trim()) {
        setIdea(analysis.firstTitle);
      }
      showToast(t.fileLoadedToast);
    } catch (err) {
      console.error('[upload]', file.name, err, err?.cause);
      const code = typeof err?.code === 'string' ? err.code : 'FILE_READ_FAILED';
      showToast(t[code] || t.FILE_READ_FAILED);
    } finally {
      setUploadProgress('');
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
    let copied = true;
    try {
      await navigator.clipboard.writeText(customPrompt);
    } catch {
      copied = false; // still open the AI model, but tell the user to copy by hand
    }
    window.open(selectedModel.url, '_blank', 'noopener,noreferrer');
    showToast((copied ? t.openedToast : t.copyFailedOpenedToast).replace('{model}', selectedModel.name));
    setStep(4);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePasteFromClipboard = async () => {
    try {
      const text = await readClipboardMarkdown();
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

  // The pasted text stays as typed in the editor; preview, export and the
  // vault all use the cleaned copy, so the user never has to fix format slips.
  const responseCheck = useMemo(
    () => checkResponse(aiResponse, selectedWorkflow.id),
    [aiResponse, selectedWorkflow.id]
  );
  // The expert house: a plan before the AI (shown in step 2, also sent inside
  // the prompt) and a content review of the reply after it.
  const expertLang = outputLang === 'both' ? lang : outputLang;
  const expertPlan = useMemo(
    () => buildExpertPlan(selectedWorkflow.id, { idea, answers, extraValues, sourceAnalysis: inputMode === 'source' ? sourceAnalysis : null, lang }),
    [selectedWorkflow.id, idea, answers, extraValues, inputMode, sourceAnalysis, lang]
  );
  const expertReview = useMemo(
    () => reviewContent(selectedWorkflow.id, responseCheck.text, expertPlan),
    [selectedWorkflow.id, responseCheck, expertPlan]
  );
  const expertNote = useMemo(() => extractExpertNote(responseCheck.text), [responseCheck]);
  const parsedDoc = useMemo(() => parseMarkdownDocument(responseCheck.text), [responseCheck]);
  // Dense slides are split here, once, so the preview and every export show
  // the same slide set (src/utils/slideSet.js).
  const parsedSlides = useMemo(() => expandSlides(parseSlidesFromMarkdown(responseCheck.text), designConfig), [responseCheck, designConfig]);
  const hasNextPartCue = useMemo(() => hasContinuationCue(aiResponse), [aiResponse]);

  const handleExport = async (type) => {
    if (!aiResponse.trim()) return;
    setExportingType(type);
    try {
      // The Word/PowerPoint/PDF libraries are ~1 MB, so they load on the
      // first export instead of with the page.
      const { buildPptxBlob, exportToDocx, exportToPdf, exportSlidesToPdf, exportToPng, exportToPptx, sanitizeFilename } = await import(
        './utils/exporters'
      );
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
      } else if (type === 'pdf' && viewMode === 'slides' && slideControlRef.current) {
        // Slide view: one landscape page per slide, not just the visible one.
        await exportSlidesToPdf({
          control: slideControlRef.current,
          getElement: () => previewRef.current,
          title: parsedDoc.title || wfTitle
        });
      } else if (type === 'pdf' && previewRef.current) {
        await exportToPdf(previewRef.current, parsedDoc.title || wfTitle);
      } else if (type === 'png' && previewRef.current) {
        await exportToPng(previewRef.current, parsedDoc.title || wfTitle);
      } else if (type === 'md') {
        const blob = new Blob([responseCheck.text], { type: 'text/markdown;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${sanitizeFilename(parsedDoc.title || wfTitle)}.md`;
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
        response: responseCheck.text,
        viewMode,
        designConfig,
        createdAtLabel: new Date().toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-US')
      });
      await refreshVault();
      setIsCurrentSaved(true);
      showToast(t.savedToast);
    } catch (err) {
      console.error('Vault save failed', err);
      showToast(t.vaultError);
    }
  };

  const handleLoadHistoryItem = async (item) => {
    let fullResponse;
    try {
      fullResponse = await getVaultPayload(item.id);
    } catch (err) {
      console.error('Vault item load failed', err);
      showToast(t.vaultError);
      return;
    }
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

  // Star / rename / delete share one shape: run the vault change, then refresh.
  const runVaultChange = async (change) => {
    try {
      await change();
    } catch (err) {
      console.error('Vault update failed', err);
      showToast(t.vaultError);
    }
    await refreshVault();
  };

  const handleToggleVaultStar = (id) => runVaultChange(() => toggleVaultStar(id));
  const handleRenameVaultItem = (id, newTitle) => runVaultChange(() => renameVaultItem(id, newTitle));
  const handleDeleteHistoryItem = (id) => runVaultChange(() => deleteVaultItem(id));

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
          <StepWorkflowPicker
            ForwardArrow={ForwardArrow}
            handleSelectWorkflow={handleSelectWorkflow}
            lang={lang}
            t={t}
          />
        )}

        {/* STEP 2: IDEA / READY CONTENT + SMART QUESTIONS + DESIGN STUDIO */}
        {step === 2 && (
          <StepBrief
            BackArrow={BackArrow}
            ForwardArrow={ForwardArrow}
            answers={answers}
            expertPlan={expertPlan}
            extraFields={extraFields}
            extraValues={extraValues}
            fileInputRef={fileInputRef}
            handleFileUpload={handleFileUpload}
            uploadProgress={uploadProgress}
            handleGeneratePrompt={handleGeneratePrompt}
            history={history}
            idea={idea}
            inputMode={inputMode}
            lang={lang}
            lectureMode={lectureMode}
            outputLang={outputLang}
            selectedWorkflow={selectedWorkflow}
            setAnswers={setAnswers}
            setExtraValues={setExtraValues}
            setHistoryImportMode={setHistoryImportMode}
            setIdea={setIdea}
            setInputMode={setInputMode}
            setLectureMode={setLectureMode}
            setOutputLang={setOutputLang}
            setShowHistory={setShowHistory}
            setSourceContent={setSourceContent}
            setStep={setStep}
            sourceAnalysis={sourceAnalysis}
            sourceContent={sourceContent}
            sourceOriginTitle={sourceOriginTitle}
            t={t}
          />
        )}

        {/* STEP 3: CHOOSE AI MODEL & LAUNCH */}
        {step === 3 && (
          <StepLaunch
            BackArrow={BackArrow}
            bookJob={bookJob}
            handleBookFinished={handleBookFinished}
            showToast={showToast}
            ForwardArrow={ForwardArrow}
            customPrompt={customPrompt}
            handleCopyAndOpen={handleCopyAndOpen}
            handleCopyOnly={handleCopyOnly}
            handleSelectModel={handleSelectModel}
            lang={lang}
            selectedModel={selectedModel}
            selectedModelId={selectedModelId}
            setCustomPrompt={setCustomPrompt}
            setPromptEditedManually={setPromptEditedManually}
            setStep={setStep}
            t={t}
          />
        )}

        {/* STEP 4: PASTE AI RESPONSE, LIVE THEME SWITCH & CLEAR CLOSURE */}
        {step === 4 && (
          <StepStudio
            BackArrow={BackArrow}
            ForwardArrow={ForwardArrow}
            aiResponse={aiResponse}
            designConfig={designConfig}
            exportingType={exportingType}
            expertLang={expertLang}
            expertNote={expertNote}
            expertPlan={expertPlan}
            expertReview={expertReview}
            handleExport={handleExport}
            handleLoadDemo={handleLoadDemo}
            handlePasteFromClipboard={handlePasteFromClipboard}
            handleSaveHistory={handleSaveHistory}
            handleSmartHandoff={handleSmartHandoff}
            responseCheck={responseCheck}
            promptText={customPrompt}
            selectedModel={selectedModel}
            handoffOptions={handoffOptions}
            hasNextPartCue={hasNextPartCue}
            isCurrentSaved={isCurrentSaved}
            lang={lang}
            parsedDoc={parsedDoc}
            parsedSlides={parsedSlides}
            previewRef={previewRef}
            slideControlRef={slideControlRef}
            selectedWorkflow={selectedWorkflow}
            setAiResponse={setAiResponse}
            setDesignConfig={setDesignConfig}
            setIsCurrentSaved={setIsCurrentSaved}
            setShowRawEditor={setShowRawEditor}
            setStep={setStep}
            setViewMode={setViewMode}
            showRawEditor={showRawEditor}
            showToast={showToast}
            t={t}
            viewMode={viewMode}
          />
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

import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Copy,
  Check,
  Edit3,
  ExternalLink,
  Maximize2,
  Minimize2,
  MessageSquareText,
  Sparkles
} from 'lucide-react';
import { parseInlineTokens, splitSlideChunks } from '../utils/markdownParser';
import {
  FONT_OPTIONS,
  getThemeById,
  SIZE_PRESETS
} from '../skills/themeLibrary';
import DesignStudioBar from './DesignStudioBar';
import { useSlideFit } from './useSlideFit';

// ﴿verse﴾ [surah: ayah]: the verse in the Amiri Quran face, the reference in
// the body font and smaller, as printed in scholarly works.
function QuranText({ text }) {
  const m = text.match(/^(﴿[^﴾]+﴾)\s*(\[[^\]]+\])?$/);
  return (
    <span className="quran-verse">
      <span className="quran-verse-text">{m ? m[1] : text}</span>
      {m && m[2] && <span className="quran-verse-ref"> {m[2]}</span>}
    </span>
  );
}

function InlineRichText({ text, accentColor }) {
  const tokens = parseInlineTokens(text);
  return tokens.map((token, idx) => {
    if (token.type === 'bold') return <strong key={idx}>{token.value}</strong>;
    if (token.type === 'italic') return <em key={idx}>{token.value}</em>;
    if (token.type === 'quran') return <QuranText key={idx} text={token.value} />;
    if (token.type === 'code') {
      return (
        <code
          key={idx}
          style={{
            background: 'rgba(148, 163, 184, 0.16)',
            padding: '1px 6px',
            borderRadius: '6px',
            fontSize: '0.88em',
            color: accentColor || '#0b1b3b'
          }}
        >
          {token.value}
        </code>
      );
    }
    return <React.Fragment key={idx}>{token.value}</React.Fragment>;
  });
}

// Long column items (AI paragraphs instead of short points) ran past the slide
// frame; shrink the column text with the amount of text, as the bullet list does.
function twoColFontPx(columns, basePx) {
  const chars = columns.reduce((n, col) => n + col.items.join('').length, 0);
  const delta = chars > 520 ? -3.5 : chars > 380 ? -2.5 : chars > 260 ? -1.5 : 0;
  return Math.max(11.5, basePx + delta);
}

export default function StudioPreview({
  previewRef,
  slideControlRef,
  parsed,
  slides,
  rawText,
  onUpdateRawText,
  viewMode,
  workflow,
  designConfig,
  onChangeDesign,
  onSaveToVault,
  t,
  uiLang
}) {
  const [slideIdx, setSlideIdx] = useState(0);
  const [copiedCodeIdx, setCopiedCodeIdx] = useState(null);
  const [copiedHex, setCopiedHex] = useState(null);
  const [editingSlide, setEditingSlide] = useState(false);
  const slideEditorRef = useRef(null);
  const [editTab, setEditTab] = useState('text'); // 'text' | 'design'

  // The editor opens below the slide; bring it into view and put the cursor
  // in the title so the user sees that editing has started.
  useEffect(() => {
    if (!editingSlide || !slideEditorRef.current) return;
    slideEditorRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    slideEditorRef.current.querySelector('input[type="text"]')?.focus({ preventScroll: true });
  }, [editingSlide]);
  const [editTitle, setEditTitle] = useState('');
  const [editBody, setEditBody] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [editLayout, setEditLayout] = useState('BULLETS');
  const [isPresenting, setIsPresenting] = useState(false);
  const [showPresentNotes, setShowPresentNotes] = useState(false);
  const presentOverlayRef = useRef(null);
  const touchStartXRef = useRef(null);

  const theme = getThemeById(designConfig?.themeId);
  const c = theme.colors;
  const fontFamily = `'${designConfig?.font || 'Cairo'}', 'Cairo', 'Plus Jakarta Sans', sans-serif`;
  const headingPreset =
    SIZE_PRESETS.heading.find((s) => s.id === designConfig?.headingSize) || SIZE_PRESETS.heading[1];
  const bodyPreset =
    SIZE_PRESETS.body.find((s) => s.id === designConfig?.bodySize) || SIZE_PRESETS.body[1];

  const safeSlideIdx = slides.length ? Math.min(slideIdx, slides.length - 1) : 0;

  // Lets the PDF export step through every slide: it shows slide i, waits for
  // the frame to paint, and photographs previewRef.
  useEffect(() => {
    if (!slideControlRef) return undefined;
    slideControlRef.current = {
      count: slides.length,
      current: safeSlideIdx,
      show: (i) =>
        new Promise((resolve) => {
          setSlideIdx(i);
          requestAnimationFrame(() => requestAnimationFrame(resolve));
        })
    };
    return () => {
      slideControlRef.current = null;
    };
  }, [slideControlRef, slides.length, safeSlideIdx]);
  const activeSlide = slides[safeSlideIdx];
  const contentDir = parsed.isArabic ? 'rtl' : 'ltr';
  const hasArtwork = Boolean(theme.backdropImage);

  // Keyboard navigation in Fullscreen Present Mode
  useEffect(() => {
    if (!isPresenting) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsPresenting(false);
        if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      } else if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') {
        e.preventDefault();
        setSlideIdx((prev) =>
          contentDir === 'rtl' ? Math.max(0, prev - 1) : Math.min(slides.length - 1, prev + 1)
        );
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        setSlideIdx((prev) =>
          contentDir === 'rtl' ? Math.min(slides.length - 1, prev + 1) : Math.max(0, prev - 1)
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isPresenting, slides.length, contentDir]);

  const enterPresentMode = () => {
    setEditingSlide(false);
    setIsPresenting(true);
    setTimeout(() => {
      if (presentOverlayRef.current?.requestFullscreen) {
        presentOverlayRef.current.requestFullscreen().catch(() => {});
      }
    }, 50);
  };

  const exitPresentMode = () => {
    setIsPresenting(false);
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
  };

  const handleTouchStart = (e) => {
    touchStartXRef.current = e.touches?.[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e) => {
    if (touchStartXRef.current === null) return;
    const endX = e.changedTouches?.[0]?.clientX ?? touchStartXRef.current;
    const diff = endX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(diff) < 45) return;
    const goNext = contentDir === 'rtl' ? diff > 0 : diff < 0;
    if (goNext) {
      setSlideIdx((prev) => Math.min(slides.length - 1, prev + 1));
    } else {
      setSlideIdx((prev) => Math.max(0, prev - 1));
    }
  };

  const themeVars = {
    '--t-primary': c.primary,
    '--t-secondary': c.secondary,
    '--t-accent': c.accent,
    '--t-accent-soft': c.accentSoft,
    '--t-bg': c.bg,
    '--t-surface': c.surface,
    '--t-text': c.text,
    '--t-muted': c.muted,
    '--t-border': c.border,
    '--t-font': fontFamily,
    '--t-h-scale': headingPreset.cssScale,
    '--t-body-px': `${bodyPreset.cssPx}px`
  };

  const handleCopyBlock = async (text, idx) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCodeIdx(idx);
      setTimeout(() => setCopiedCodeIdx(null), 1600);
    } catch {
      // ignore
    }
  };

  const handleOpenSlideEditor = () => {
    if (!activeSlide) return;
    // A page split off a dense slide edits the whole original slide, so
    // saving never drops the text shown on its other pages.
    const source = activeSlide.editSource || activeSlide;
    setEditLayout(source.layout || 'BULLETS');
    setEditTitle(source.title || '');
    if (source.layout === 'KPI' && source.kpis?.length) {
      setEditBody(source.kpis.map((k) => `${k.metric} | ${k.label}`).join('\n'));
    } else if (source.layout === 'TWO_COL' && source.columns?.length) {
      setEditBody(
        source.columns
          .map((col) => `### ${col.heading}\n${col.items.map((it) => `- ${it}`).join('\n')}`)
          .join('\n\n')
      );
    } else if (source.isCover || source.layout === 'QUOTE') {
      setEditBody(source.subtitle || source.bullets.join('\n') || '');
    } else {
      setEditBody(source.bullets.join('\n'));
    }
    setEditNotes(source.notes || '');
    setEditingSlide(true);
  };

  const handleSaveSlideDraft = () => {
    if (!onUpdateRawText) return;
    // Same chunking as the parser, and the chunk this slide came from, so the
    // edit replaces the right part of the reply.
    const chunks = splitSlideChunks(rawText);
    const chunkIdx = (activeSlide.editSource || activeSlide).chunkIndex ?? safeSlideIdx;

    const linesOut = [];
    if (editLayout) linesOut.push(`[LAYOUT: ${editLayout}]`);
    const titlePrefix = editLayout === 'COVER' ? '# ' : '## ';
    linesOut.push(`${titlePrefix}${editTitle.trim()}`);

    const bodyLines = editBody
      .replace(/\r\n/g, '\n')
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    if (editLayout === 'COVER' || editLayout === 'QUOTE' || editLayout === 'TWO_COL') {
      linesOut.push(...bodyLines);
    } else if (editLayout === 'TIMELINE') {
      bodyLines.forEach((l, i) => {
        const cleaned = l.replace(/^(\d+[.)]\s*|[-*•]\s*)/, '');
        linesOut.push(`${i + 1}. ${cleaned}`);
      });
    } else {
      bodyLines.forEach((l) => {
        const cleaned = l.replace(/^[-*•]\s*/, '');
        linesOut.push(`- ${cleaned}`);
      });
    }

    if (editNotes.trim()) {
      const notePrefix = parsed.isArabic ? 'ملاحظات المتحدث:' : 'Speaker Notes:';
      linesOut.push(`> ${notePrefix} ${editNotes.trim()}`);
    }

    chunks[chunkIdx] = linesOut.join('\n');
    const rebuilt = chunks.join('\n\n---\n\n');
    onUpdateRawText(rebuilt);
    setEditingSlide(false);
  };

  // Shrinks the slide body if it still overflows the frame after layout.
  const slideFrameRef = useRef(null);
  useSlideFit(slideFrameRef, [activeSlide, safeSlideIdx, designConfig, isPresenting, viewMode]);
  const setSlideFrame = (el) => {
    slideFrameRef.current = el;
    if (previewRef) previewRef.current = isPresenting ? null : el;
  };

  if (viewMode === 'slides' && slides.length > 0) {
    const layout = activeSlide.layout || 'BULLETS';
    const isCover = activeSlide.isCover || layout === 'COVER';
    const isClosing = layout === 'CLOSING';
    // When using a real light artwork backdrop, keep text dark & legible on cover/closing too!
    const useLightText = theme.isDarkSlide || (!hasArtwork && (isCover || isClosing));

    const slideCardElement = (
      <div
        ref={setSlideFrame}
        dir={contentDir}
        className={`slide-frame ${hasArtwork ? 'slide-artwork-frame' : ''} ${
          isCover ? 'cover' : 'content'
        }`}
        style={{
          fontFamily,
          backgroundImage: hasArtwork ? `url("${theme.backdropImage}")` : 'none',
          backgroundColor: !hasArtwork && (isCover || isClosing) ? c.primary : c.bg,
          backgroundSize: '100% 100%',
          backgroundPosition: 'center',
          color: useLightText ? '#FFFFFF' : c.text,
          borderColor: c.border
        }}
      >
            {isCover ? (
              <div className="slide-cover-inner">
                <div
                  className="doc-banner-kicker"
                  style={{ color: useLightText ? c.accent : c.secondary }}
                >
                  <Sparkles size={15} />
                  <span>ANUBISLAND • {workflow.title[uiLang]}</span>
                </div>
                <h1
                  style={{
                    margin: '8px 0 14px',
                    fontSize: `calc(clamp(1.5rem, 3vw, 2.25rem) * ${headingPreset.cssScale})`,
                    color: useLightText ? '#FFFFFF' : c.primary
                  }}
                >
                  {activeSlide.title}
                </h1>
                {(activeSlide.subtitle || activeSlide.bullets[0]) && (
                  <p
                    style={{
                      margin: 0,
                      color: useLightText ? 'rgba(255,255,255,0.88)' : c.muted,
                      fontSize: `${bodyPreset.cssPx + 2}px`,
                      maxWidth: '88%'
                    }}
                  >
                    {activeSlide.subtitle || activeSlide.bullets[0]}
                  </p>
                )}
              </div>
            ) : (
              <>
                <div
                  className={`slide-header-band ${hasArtwork ? 'artwork-header-band' : ''}`}
                  style={
                    hasArtwork
                      ? {
                          background: 'transparent',
                          color: useLightText ? c.accent : c.primary,
                          borderBottomColor: c.accent
                        }
                      : {
                          background: isClosing ? 'rgba(0,0,0,0.22)' : c.primary,
                          color: '#FFFFFF',
                          borderBottomColor: c.accent
                        }
                  }
                >
                  <h2
                    style={{
                      fontSize: `calc(clamp(1.15rem, 2.2vw, 1.6rem) * ${headingPreset.cssScale})`,
                      color: hasArtwork ? (useLightText ? '#FFFFFF' : c.primary) : '#FFFFFF',
                      margin: 0,
                      flex: 1,
                      textAlign: 'center'
                    }}
                  >
                    {activeSlide.title}
                  </h2>
                  {/* A pill keeps the number legible where it sits on an ornate frame. */}
                  <span
                    dir="ltr"
                    className="slide-number-pill"
                    style={{
                      color: c.accent,
                      background: c.bg,
                      borderColor: c.border
                    }}
                  >
                    {safeSlideIdx + 1} / {slides.length}
                  </span>
                </div>

                {/* KPI LAYOUT */}
                {layout === 'KPI' && activeSlide.kpis?.length > 0 ? (
                  <div className="slide-kpi-grid">
                    {activeSlide.kpis.map((kpi, i) => (
                      <div
                        className="slide-kpi-card"
                        key={i}
                        style={{
                          background: c.surface,
                          borderColor: c.border,
                          borderTopColor: c.accent
                        }}
                      >
                        <div
                          className="slide-kpi-value"
                          style={{ color: theme.isDarkSlide ? c.accent : c.primary }}
                        >
                          {kpi.metric}
                        </div>
                        <div
                          className="slide-kpi-label"
                          style={{ color: c.muted, fontSize: `${bodyPreset.cssPx - 1}px` }}
                        >
                          {kpi.label}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : layout === 'TWO_COL' && activeSlide.columns?.length >= 2 ? (
                  <div className="slide-two-col" style={{ '--col-font': `${twoColFontPx(activeSlide.columns, bodyPreset.cssPx)}px` }}>
                    {activeSlide.columns.map((col, idx) => (
                      <div
                        className="slide-col-card"
                        key={idx}
                        style={{
                          background: c.surface,
                          borderColor: c.border
                        }}
                      >
                        <h3
                          style={{
                            color: theme.isDarkSlide ? c.accent : c.primary,
                            borderBottomColor: c.accent
                          }}
                        >
                          {col.heading}
                        </h3>
                        <div className="slide-col-list">
                          {col.items.map((item, j) => (
                            <div
                              className="slide-bullet"
                              key={j}
                              style={{ color: c.text, fontSize: 'var(--col-font)' }}
                            >
                              <span className="slide-diamond" style={{ color: c.accent }}>◆</span>
                              <span>
                                <InlineRichText text={item} accentColor={c.accent} />
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : layout === 'TIMELINE' && activeSlide.bullets?.length > 0 ? (
                  <div className="slide-timeline-grid">
                    {activeSlide.bullets.slice(0, 4).map((stepItem, i) => (
                      <div
                        className="slide-timeline-card"
                        key={i}
                        style={{ background: c.surface, borderColor: c.border }}
                      >
                        <span
                          className="slide-timeline-num"
                          style={{ background: c.accent, color: '#0B1B3B' }}
                        >
                          {i + 1}
                        </span>
                        <div
                          style={{
                            color: c.text,
                            fontSize: `${bodyPreset.cssPx - 0.5}px`,
                            lineHeight: 1.55
                          }}
                        >
                          <InlineRichText text={stepItem} accentColor={c.accent} />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : layout === 'TABLE' && activeSlide.table ? (
                  <div className="slide-table-stage">
                    <div className="doc-table-wrap" style={{ margin: 0, borderColor: c.border }}>
                      <table className="doc-table">
                        <thead>
                          <tr>
                            {activeSlide.table.headers.map((h, i) => (
                              <th key={i} style={{ background: c.primary }}>
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {activeSlide.table.rows.map((r, rIdx) => (
                            <tr key={rIdx}>
                              {activeSlide.table.headers.map((_, cIdx) => (
                                <td
                                  key={cIdx}
                                  style={{
                                    color: c.text,
                                    background: rIdx % 2 === 0 ? c.bg : c.surface
                                  }}
                                >
                                  {r[cIdx] || ''}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ) : layout === 'QUOTE' ? (
                  <div className="slide-quote-stage">
                    {(() => {
                      const quoteText = activeSlide.subtitle || activeSlide.bullets[0] || activeSlide.title;
                      // A verse carries its own ﴿ ﴾ brackets: no decorative quote mark.
                      const isVerse = quoteText.trim().startsWith('﴿');
                      const hasOwnMarks = /^[﴿«“"]/.test(quoteText.trim());
                      return (
                        <div
                          className={`slide-quote-card ${isVerse ? 'is-verse' : ''}`}
                          style={{
                            background: c.accentSoft,
                            borderInlineStartColor: c.accent,
                            color: c.text
                          }}
                        >
                          {!hasOwnMarks && <span className="slide-quote-mark" style={{ color: c.accent }}>“</span>}
                          <p style={{ fontSize: `calc(1.3rem * ${headingPreset.cssScale})` }}>
                            <InlineRichText text={quoteText} accentColor={c.accent} />
                          </p>
                        </div>
                      );
                    })()}
                  </div>
                ) : (
                  <div
                    className={`slide-body-list balanced-bullets ${
                      (designConfig?.slideAlign || 'center') === 'center' ? 'is-centered' : ''
                    }`}
                  >
                    {(() => {
                      const totalChars = activeSlide.bullets.reduce((acc, b) => acc + b.length, 0);
                      const count = activeSlide.bullets.length;
                      let autoDelta = 0;
                      if (count <= 3 && totalChars < 240) autoDelta = 3.5;
                      else if (count <= 4 && totalChars < 340) autoDelta = 1.5;
                      else if (count >= 6 || totalChars > 520) autoDelta = -2;
                      return activeSlide.bullets.map((bullet, i) => (
                        <div
                          className="slide-bullet"
                          key={i}
                          style={{
                            color: useLightText ? '#F1F5F9' : c.text,
                            fontSize: `${Math.max(12.5, bodyPreset.cssPx + autoDelta)}px`
                          }}
                        >
                          <span className="slide-diamond" style={{ color: c.accent }}>◆</span>
                          <span>
                            <InlineRichText text={bullet} accentColor={c.accent} />
                          </span>
                        </div>
                      ));
                    })()}
                  </div>
                )}
              </>
            )}
          </div>
    );

    return (
      <div className="preview-stage" style={themeVars}>
        <div className="slides-stage">
          {slideCardElement}

          <div className="slide-nav">
            <button
              type="button"
              className="btn btn-secondary"
              disabled={safeSlideIdx === 0}
              onClick={() => {
                setEditingSlide(false);
                setSlideIdx((prev) => Math.max(0, prev - 1));
              }}
            >
              {uiLang === 'ar' ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}
              {t.back}
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
              <span style={{ fontWeight: 800, color: '#0b1b3b', fontSize: '0.9rem' }}>
                {t.slideOf
                  .replace('{current}', String(safeSlideIdx + 1))
                  .replace('{total}', String(slides.length))}
              </span>
              <button
                type="button"
                className="btn btn-gold"
                style={{ padding: '7px 14px', fontSize: '0.82rem' }}
                onClick={enterPresentMode}
              >
                <Maximize2 size={14} />
                {uiLang === 'ar' ? 'عرض بملء الشاشة' : 'Present Fullscreen'}
              </button>
              {onUpdateRawText && (
                <button
                  type="button"
                  className="btn btn-ghost"
                  style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                  disabled={activeSlide.isContinuation}
                  title={
                    activeSlide.isContinuation
                      ? uiLang === 'ar'
                        ? 'هذه شريحة تكميلية لجدول؛ عدّل الشريحة الأصلية قبلها'
                        : 'This slide continues a table; edit the original slide before it'
                      : undefined
                  }
                  onClick={() => (editingSlide ? setEditingSlide(false) : handleOpenSlideEditor())}
                >
                  <Edit3 size={14} />
                  {uiLang === 'ar' ? 'تعديل هذه الشريحة' : 'Edit This Slide'}
                </button>
              )}
            </div>

            <button
              type="button"
              className="btn btn-primary"
              disabled={safeSlideIdx >= slides.length - 1}
              onClick={() => {
                setEditingSlide(false);
                setSlideIdx((prev) => Math.min(slides.length - 1, prev + 1));
              }}
            >
              {t.next}
              {uiLang === 'ar' ? <ChevronLeft size={17} /> : <ChevronRight size={17} />}
            </button>
          </div>

          {/* FULLSCREEN PRESENTATION OVERLAY */}
          {isPresenting && (
            <div
              ref={presentOverlayRef}
              className="present-fullscreen-overlay"
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
              <div className="present-stage-wrap">{slideCardElement}</div>

              {showPresentNotes && activeSlide.notes && (
                <div className="present-notes-bar" dir={contentDir}>
                  <strong>{t.speakerNotes}: </strong>
                  {activeSlide.notes}
                </div>
              )}

              <div className="present-controls-dock">
                <button
                  type="button"
                  className="header-btn"
                  disabled={safeSlideIdx === 0}
                  onClick={() => setSlideIdx((prev) => Math.max(0, prev - 1))}
                >
                  {uiLang === 'ar' ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}
                  {t.back}
                </button>

                <span style={{ color: '#f7ebc2', fontWeight: 800, fontSize: '0.9rem' }}>
                  {safeSlideIdx + 1} / {slides.length}
                </span>

                <button
                  type="button"
                  className="header-btn"
                  disabled={safeSlideIdx >= slides.length - 1}
                  onClick={() => setSlideIdx((prev) => Math.min(slides.length - 1, prev + 1))}
                >
                  {t.next}
                  {uiLang === 'ar' ? <ChevronLeft size={17} /> : <ChevronRight size={17} />}
                </button>

                {activeSlide.notes && (
                  <button
                    type="button"
                    className={`header-btn ${showPresentNotes ? 'header-btn-gold' : ''}`}
                    onClick={() => setShowPresentNotes((v) => !v)}
                  >
                    <MessageSquareText size={15} />
                    {t.speakerNotes}
                  </button>
                )}

                <button type="button" className="header-btn header-btn-gold" onClick={exitPresentMode}>
                  <Minimize2 size={15} />
                  {uiLang === 'ar' ? 'خروج' : 'Exit'}
                </button>
              </div>
            </div>
          )}

          {editingSlide && (
            <div ref={slideEditorRef} className="slide-notes-box" style={{ marginTop: 12 }}>
              <strong style={{ display: 'block', marginBottom: 10, color: '#0b1b3b', fontSize: '0.98rem' }}>
                {uiLang === 'ar'
                  ? `تعديل الشريحة رقم ${safeSlideIdx + 1} (النص والخط والحجم والتخطيط)`
                  : `Edit Slide #${safeSlideIdx + 1} (Text, Font, Size & Layout)`}
              </strong>

              {onChangeDesign && (
                <div className="slide-edit-tabs" role="tablist">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={editTab === 'text'}
                    className={`mode-tab-btn ${editTab === 'text' ? 'active' : ''}`}
                    onClick={() => setEditTab('text')}
                  >
                    {uiLang === 'ar' ? '✏️ النص' : '✏️ Text'}
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={editTab === 'design'}
                    className={`mode-tab-btn ${editTab === 'design' ? 'active' : ''}`}
                    onClick={() => setEditTab('design')}
                  >
                    {uiLang === 'ar' ? '🎨 الشكل: الإطار والخط والحجم والمحاذاة' : '🎨 Look: frame, font, size & alignment'}
                  </button>
                </div>
              )}

              {/* Design tab: frame, font, sizes, layout and alignment for the deck. */}
              {onChangeDesign && editTab === 'design' && (
                <div className="slide-edit-design">
                  <p className="slide-edit-hint">
                    {uiLang === 'ar'
                      ? 'هذه الاختيارات تُطبَّق على العرض كله وتظهر فوراً في المعاينة وفي ملف PowerPoint.'
                      : 'These choices apply to the whole deck and show instantly in the preview and the PowerPoint file.'}
                  </p>

                <div style={{ marginBottom: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <DesignStudioBar
                    workflowId={workflow.id}
                    designConfig={designConfig}
                    onChange={onChangeDesign}
                    lang={uiLang}
                    t={t}
                    compact
                  />

                  <div
                    style={{
                      background: '#f8fafd',
                      border: '1px solid #dbe4f0',
                      borderRadius: 12,
                      padding: '12px 14px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 10
                    }}
                  >
                    <div className="typo-group">
                      <span className="typo-label">
                        {uiLang === 'ar' ? 'تخطيط الشريحة:' : 'Slide Layout:'}
                      </span>
                      <div className="options-wrap">
                        {[
                          { id: 'BULLETS', ar: 'نقاط', en: 'Bullets' },
                          { id: 'TIMELINE', ar: 'مراحل زمنية', en: 'Timeline' },
                          { id: 'TWO_COL', ar: 'عمودان', en: 'Two Columns' },
                          { id: 'KPI', ar: 'أرقام KPI', en: 'KPI Numbers' },
                          { id: 'QUOTE', ar: 'اقتباس / آية', en: 'Quote' },
                          { id: 'COVER', ar: 'غلاف', en: 'Cover' },
                          { id: 'CLOSING', ar: 'ختام', en: 'Closing' }
                        ].map((lay) => (
                          <button
                            key={lay.id}
                            type="button"
                            className={`option-pill small ${editLayout === lay.id ? 'selected' : ''}`}
                            onClick={() => setEditLayout(lay.id)}
                          >
                            {uiLang === 'ar' ? lay.ar : lay.en}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="typo-group">
                      <span className="typo-label">
                        {uiLang === 'ar' ? 'محاذاة النقاط:' : 'Alignment:'}
                      </span>
                      <div className="options-wrap">
                        <button
                          type="button"
                          className={`option-pill small ${(designConfig?.slideAlign || 'center') === 'center' ? 'selected' : ''}`}
                          onClick={() => onChangeDesign({ ...designConfig, slideAlign: 'center' })}
                        >
                          {uiLang === 'ar' ? 'توسيط (افتراضي)' : 'Centered (Default)'}
                        </button>
                        <button
                          type="button"
                          className={`option-pill small ${designConfig?.slideAlign === 'start' ? 'selected' : ''}`}
                          onClick={() => onChangeDesign({ ...designConfig, slideAlign: 'start' })}
                        >
                          {uiLang === 'ar' ? 'يمين' : 'Start'}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
                </div>
              )}

              {editTab === 'text' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 12 }}>
                <div>
                  <label className="form-label" style={{ fontSize: '0.82rem' }}>
                    {uiLang === 'ar' ? 'العنوان الظاهر أعلى الشريحة' : 'Heading shown at the top of the slide'}
                  </label>
                  <input
                    type="text"
                    className="studio-input"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                  />
                </div>
                <div>
                  <label className="form-label" style={{ fontSize: '0.82rem' }}>
                    {uiLang === 'ar' ? 'النقاط الظاهرة داخل الشريحة (كل نقطة في سطر مستقل)' : 'Points shown on the slide (one per line)'}
                  </label>
                  <textarea
                    className="studio-textarea"
                    style={{ minHeight: 110 }}
                    value={editBody}
                    onChange={(e) => setEditBody(e.target.value)}
                  />
                </div>
                <div>
                  <label className="form-label" style={{ fontSize: '0.82rem' }}>
                    {t.speakerNotes}
                  </label>
                  <input
                    type="text"
                    className="studio-input"
                    value={editNotes}
                    onChange={(e) => setEditNotes(e.target.value)}
                  />
                </div>
              </div>
              )}

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button type="button" className="btn btn-primary" onClick={handleSaveSlideDraft}>
                  <Check size={15} />
                  {uiLang === 'ar' ? 'تطبيق التعديل' : 'Apply Changes'}
                </button>
                {onSaveToVault && (
                  <button
                    type="button"
                    className="btn btn-gold"
                    onClick={() => {
                      handleSaveSlideDraft();
                      setTimeout(() => onSaveToVault(), 60);
                    }}
                  >
                    <Check size={15} />
                    {uiLang === 'ar' ? 'تطبيق وحفظ في المخزن' : 'Apply & Save to Vault'}
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setEditingSlide(false)}
                >
                  {t.close}
                </button>
              </div>
            </div>
          )}

          {activeSlide.notes && (
            <div className="slide-notes-box" dir={contentDir}>
              <strong style={{ color: '#0b1b3b', display: 'block', marginBottom: 4 }}>
                {t.speakerNotes}:
              </strong>
              {activeSlide.notes}
            </div>
          )}
        </div>
      </div>
    );
  }

  /* DOCUMENT & VISUAL CARD VIEW */
  return (
    <div
      ref={previewRef}
      dir={contentDir}
      className={`preview-stage themed-doc ${hasArtwork ? 'doc-artwork-frame' : ''} ${
        theme.isDarkSlide ? 'doc-dark' : ''
      }`}
      style={{
        ...themeVars,
        '--doc-bg': c.bg,
        fontFamily,
        backgroundColor: c.bg,
        borderColor: c.border,
        color: c.text
      }}
    >
      {/* Slide artwork is 16:9; stretched over a long document its frame lines
          ran through the text. Show it at its own aspect as a top band that
          fades into the page instead. */}
      {hasArtwork && (
        <div className="doc-art-band" aria-hidden="true" style={{ backgroundImage: `url("${theme.backdropImage}")` }}>
          <div className="doc-art-fade" />
        </div>
      )}
      <div
        className="doc-banner"
        style={
          hasArtwork
            ? {
                background: 'transparent',
                color: theme.isDarkSlide ? '#FFFFFF' : c.primary,
                borderBottomColor: c.accent,
                paddingBottom: 18
              }
            : {
                background: `linear-gradient(135deg, ${c.primary} 0%, ${c.secondary} 100%)`,
                borderBottomColor: c.accent
              }
        }
      >
        <div
          className="doc-banner-kicker"
          style={{ color: hasArtwork && !theme.isDarkSlide ? c.secondary : c.accent }}
        >
          <Sparkles size={15} />
          <span>ANUBISLAND • {workflow.title[parsed.isArabic ? 'ar' : 'en']}</span>
        </div>
        <h1
          style={{
            fontSize: `calc(clamp(1.35rem, 2.5vw, 1.85rem) * ${headingPreset.cssScale})`,
            color: hasArtwork && !theme.isDarkSlide ? c.primary : '#FFFFFF'
          }}
        >
          {parsed.title || workflow.title[parsed.isArabic ? 'ar' : 'en']}
        </h1>
        {parsed.subtitle && (
          <p
            style={{
              fontSize: `${bodyPreset.cssPx}px`,
              color: hasArtwork && !theme.isDarkSlide ? c.muted : '#d6e4ff'
            }}
          >
            {parsed.subtitle}
          </p>
        )}
      </div>

      <div className="doc-body" style={{ fontSize: `${bodyPreset.cssPx}px`, color: c.text }}>
        {parsed.colors.length > 0 && (
          <div className="palette-strip" style={{ background: c.surface, borderColor: c.border }}>
            <p
              className="palette-title"
              style={{ color: theme.isDarkSlide ? c.accent : c.primary }}
            >
              {t.paletteTitle}
            </p>
            <div className="palette-swatches">
              {parsed.colors.map((hex) => (
                <button
                  type="button"
                  className="swatch-item"
                  key={hex}
                  style={{
                    background: c.bg,
                    borderColor: copiedHex === hex ? c.accent : c.border,
                    color: c.text,
                    cursor: 'pointer'
                  }}
                  title={uiLang === 'ar' ? 'اضغط لنسخ كود اللون' : 'Click to copy hex'}
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(hex);
                      setCopiedHex(hex);
                      setTimeout(() => setCopiedHex(null), 1500);
                    } catch {
                      // ignore
                    }
                  }}
                >
                  <span className="swatch-dot" style={{ background: hex }} />
                  <span>{copiedHex === hex ? '✓ ' + hex : hex}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {parsed.blocks.map((block, idx) => {
          if (block.type === 'heading') {
            return block.level <= 2 ? (
              <h2
                key={idx}
                style={{
                  color: theme.isDarkSlide ? c.accent : c.primary,
                  borderBottomColor: c.accent,
                  fontSize: `calc(1.2rem * ${headingPreset.cssScale})`
                }}
              >
                {block.text}
              </h2>
            ) : (
              <h3
                key={idx}
                style={{
                  color: theme.isDarkSlide ? '#E2E8F0' : c.secondary,
                  fontSize: `calc(1.04rem * ${headingPreset.cssScale})`
                }}
              >
                {block.text}
              </h3>
            );
          }
          if (block.type === 'paragraph') {
            return (
              <p key={idx} style={{ color: c.text, fontSize: `${bodyPreset.cssPx}px` }}>
                <InlineRichText text={block.text} accentColor={c.accent} />
              </p>
            );
          }
          if (block.type === 'ul') {
            return (
              <ul key={idx}>
                {block.items.map((item, i) => (
                  <li key={i} style={{ color: c.text, fontSize: `${bodyPreset.cssPx}px` }}>
                    <InlineRichText text={item} accentColor={c.accent} />
                  </li>
                ))}
              </ul>
            );
          }
          if (block.type === 'ol') {
            return (
              <ol key={idx} start={block.start || 1}>
                {block.items.map((item, i) => (
                  <li key={i} style={{ color: c.text, fontSize: `${bodyPreset.cssPx}px` }}>
                    <InlineRichText text={item} accentColor={c.accent} />
                  </li>
                ))}
              </ol>
            );
          }
          if (block.type === 'quote') {
            return (
              <div
                className="doc-quote"
                key={idx}
                style={{
                  background: c.accentSoft,
                  borderInlineStartColor: c.accent,
                  color: c.text
                }}
              >
                <InlineRichText text={block.text} accentColor={c.accent} />
              </div>
            );
          }
          if (block.type === 'table') {
            return (
              <div className="doc-table-wrap" key={idx} style={{ borderColor: c.border }}>
                <table className="doc-table">
                  <thead>
                    <tr>
                      {block.headers.map((h, i) => (
                        <th key={i} style={{ background: c.primary }}>
                          <InlineRichText text={h} accentColor={c.accent} />
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {block.rows.map((r, rIdx) => (
                      <tr key={rIdx}>
                        {block.headers.map((_, cIdx) => (
                          <td
                            key={cIdx}
                            style={{
                              color: c.text,
                              background: rIdx % 2 === 0 ? c.bg : c.surface
                            }}
                          >
                            <InlineRichText text={r[cIdx] || ''} accentColor={c.accent} />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          }
          if (block.type === 'code') {
            return (
              <div className="doc-code-card" key={idx}>
                <div className="doc-code-header">
                  <span>{block.lang ? block.lang.toUpperCase() : 'PROMPT'}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      onClick={() => handleCopyBlock(block.content, idx)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5,
                        background: 'rgba(212, 175, 55, 0.16)',
                        color: '#f7ebc2',
                        border: '1px solid rgba(212, 175, 55, 0.4)',
                        borderRadius: 8,
                        padding: '4px 10px',
                        cursor: 'pointer',
                        fontSize: '0.75rem',
                        fontWeight: 700
                      }}
                    >
                      {copiedCodeIdx === idx ? <Check size={13} /> : <Copy size={13} />}
                      {copiedCodeIdx === idx ? t.copiedShort : t.copyPromptChip}
                    </button>
                    {workflow.id === 'design' && (
                      <button
                        type="button"
                        onClick={async () => {
                          await handleCopyBlock(block.content, idx);
                          window.open('https://gemini.google.com/app', '_blank', 'noopener,noreferrer');
                        }}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 5,
                          background: 'linear-gradient(135deg, #d4af37, #e8c96b)',
                          color: '#061026',
                          border: 'none',
                          borderRadius: 8,
                          padding: '4px 10px',
                          cursor: 'pointer',
                          fontSize: '0.75rem',
                          fontWeight: 800
                        }}
                      >
                        <ExternalLink size={12} />
                        {t.openInGeminiImg}
                      </button>
                    )}
                  </div>
                </div>
                <pre>{block.content}</pre>
              </div>
            );
          }
          if (block.type === 'hr') {
            return (
              <hr
                key={idx}
                style={{ border: 'none', borderTop: `1.5px solid ${c.border}`, margin: '20px 0' }}
              />
            );
          }
          return null;
        })}
      </div>

      <div
        className="doc-footer"
        style={{
          background: hasArtwork ? 'transparent' : c.surface,
          borderTopColor: c.border,
          color: c.muted
        }}
      >
        <span>Anubisland • Smart Prompt Bridge</span>
        <span>{theme.name[parsed.isArabic ? 'ar' : 'en']}</span>
      </div>
    </div>
  );
}

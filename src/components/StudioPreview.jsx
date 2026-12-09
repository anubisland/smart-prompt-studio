import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Copy,
  Check,
  Edit3,
  Maximize2,
  Minimize2,
  MessageSquareText,
  Sparkles
} from 'lucide-react';
import { parseInlineTokens } from '../utils/markdownParser';
import { getThemeById, SIZE_PRESETS } from '../skills/themeLibrary';

function InlineRichText({ text, accentColor }) {
  const tokens = parseInlineTokens(text);
  return tokens.map((token, idx) => {
    if (token.type === 'bold') return <strong key={idx}>{token.value}</strong>;
    if (token.type === 'italic') return <em key={idx}>{token.value}</em>;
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

export default function StudioPreview({
  previewRef,
  parsed,
  slides,
  rawText,
  onUpdateRawText,
  viewMode,
  workflow,
  designConfig,
  t,
  uiLang
}) {
  const [slideIdx, setSlideIdx] = useState(0);
  const [copiedCodeIdx, setCopiedCodeIdx] = useState(null);
  const [editingSlide, setEditingSlide] = useState(false);
  const [slideDraft, setSlideDraft] = useState('');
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
    const clean = (rawText || '').replace(/\r\n/g, '\n').trim();
    const hasSep = /\n\s*---\s*\n/.test(clean);
    const chunks = hasSep
      ? clean.split(/\n\s*---\s*\n/)
      : clean.split(/(?=^(?:\[LAYOUT:\s*[A-Z_]+\]|##\s+))/m);
    setSlideDraft((chunks[safeSlideIdx] || '').trim());
    setEditingSlide(true);
  };

  const handleSaveSlideDraft = () => {
    if (!onUpdateRawText) return;
    const clean = (rawText || '').replace(/\r\n/g, '\n').trim();
    const hasSep = /\n\s*---\s*\n/.test(clean);
    const chunks = hasSep
      ? clean.split(/\n\s*---\s*\n/)
      : clean.split(/(?=^(?:\[LAYOUT:\s*[A-Z_]+\]|##\s+))/m);
    chunks[safeSlideIdx] = slideDraft.trim();
    const rebuilt = hasSep ? chunks.join('\n\n---\n\n') : chunks.join('\n\n');
    onUpdateRawText(rebuilt);
    setEditingSlide(false);
  };

  if (viewMode === 'slides' && slides.length > 0) {
    const layout = activeSlide.layout || 'BULLETS';
    const isCover = activeSlide.isCover || layout === 'COVER';
    const isClosing = layout === 'CLOSING';
    // When using a real light artwork backdrop, keep text dark & legible on cover/closing too!
    const useLightText = theme.isDarkSlide || (!hasArtwork && (isCover || isClosing));

    const slideCardElement = (
      <div
        ref={!isPresenting ? previewRef : undefined}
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
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                    <h2
                      style={{
                        fontSize: `calc(clamp(1.08rem, 2vw, 1.45rem) * ${headingPreset.cssScale})`,
                        color: hasArtwork ? (useLightText ? '#FFFFFF' : c.primary) : '#FFFFFF'
                      }}
                    >
                      {activeSlide.title}
                    </h2>
                    <span
                      className="layout-pill"
                      style={
                        hasArtwork && !useLightText
                          ? { background: `${c.primary}14`, color: c.primary }
                          : undefined
                      }
                    >
                      {layout}
                    </span>
                  </div>
                  <span dir="ltr" style={{ color: c.accent, fontSize: '0.84rem', fontWeight: 800 }}>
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
                  <div className="slide-two-col">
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
                              style={{ color: c.text, fontSize: `${bodyPreset.cssPx}px` }}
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
                    <div
                      className="slide-quote-card"
                      style={{
                        background: c.accentSoft,
                        borderInlineStartColor: c.accent,
                        color: c.text
                      }}
                    >
                      <span className="slide-quote-mark" style={{ color: c.accent }}>“</span>
                      <p style={{ fontSize: `calc(1.3rem * ${headingPreset.cssScale})` }}>
                        {activeSlide.subtitle || activeSlide.bullets[0] || activeSlide.title}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="slide-body-list">
                    {activeSlide.bullets.map((bullet, i) => (
                      <div
                        className="slide-bullet"
                        key={i}
                        style={{
                          color: useLightText ? '#F1F5F9' : c.text,
                          fontSize: `${bodyPreset.cssPx}px`
                        }}
                      >
                        <span className="slide-diamond" style={{ color: c.accent }}>◆</span>
                        <span>
                          <InlineRichText text={bullet} accentColor={c.accent} />
                        </span>
                      </div>
                    ))}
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
            <div className="slide-notes-box" style={{ marginTop: 12 }}>
              <strong style={{ display: 'block', marginBottom: 6, color: '#0b1b3b' }}>
                {uiLang === 'ar'
                  ? 'عدّل نص هذه الشريحة مباشرة ثم اضغط حفظ التعديل:'
                  : 'Edit this slide directly, then click Save Slide:'}
              </strong>
              <textarea
                className="studio-textarea"
                style={{ minHeight: 130, marginBottom: 10 }}
                value={slideDraft}
                onChange={(e) => setSlideDraft(e.target.value)}
              />
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" className="btn btn-gold" onClick={handleSaveSlideDraft}>
                  <Check size={15} />
                  {uiLang === 'ar' ? 'حفظ تعديل الشريحة' : 'Save Slide'}
                </button>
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
        fontFamily,
        backgroundImage: hasArtwork ? `url("${theme.backdropImage}")` : 'none',
        backgroundColor: c.bg,
        backgroundSize: '100% 100%',
        backgroundPosition: 'center',
        borderColor: c.border,
        color: c.text
      }}
    >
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
                <div
                  className="swatch-item"
                  key={hex}
                  style={{ background: c.bg, borderColor: c.border, color: c.text }}
                >
                  <span className="swatch-dot" style={{ background: hex }} />
                  <span>{hex}</span>
                </div>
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
              <ol key={idx}>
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

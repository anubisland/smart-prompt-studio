import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Copy, Check, Sparkles } from 'lucide-react';
import { parseInlineTokens } from '../utils/markdownParser';
import { getThemeById, SIZE_PRESETS } from '../skills/themeLibrary';
import { buildBackdropSvg, svgToDataUri } from '../skills/backdropRenderer';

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

function HeritageOrnament({ frameStyle, accent, primary }) {
  const isIslamic = frameStyle === 'islamic-star' || frameStyle === 'islamic-arabesque';
  const isPharaonic = frameStyle === 'pharaonic-papyrus' || frameStyle === 'pharaonic-temple';
  if (!isIslamic && !isPharaonic) return null;

  if (isIslamic) {
    return (
      <div className="heritage-ornament-bar" aria-hidden="true">
        <svg viewBox="0 0 800 26" preserveAspectRatio="none" className="heritage-svg-strip">
          <defs>
            <pattern id="islamicStarPat" width="40" height="26" patternUnits="userSpaceOnUse">
              <rect width="40" height="26" fill={primary} fillOpacity="0.06" />
              <g transform="translate(20,13)" fill="none" stroke={accent} strokeWidth="1.2">
                <rect x="-6.5" y="-6.5" width="13" height="13" />
                <rect x="-6.5" y="-6.5" width="13" height="13" transform="rotate(45)" />
                <circle cx="0" cy="0" r="2.2" fill={accent} />
              </g>
              <line x1="0" y1="13" x2="9" y2="13" stroke={accent} strokeWidth="0.9" opacity="0.6" />
              <line x1="31" y1="13" x2="40" y2="13" stroke={accent} strokeWidth="0.9" opacity="0.6" />
            </pattern>
          </defs>
          <rect width="800" height="26" fill="url(#islamicStarPat)" />
          <line x1="0" y1="1" x2="800" y2="1" stroke={accent} strokeWidth="1.5" />
          <line x1="0" y1="25" x2="800" y2="25" stroke={accent} strokeWidth="1.5" />
        </svg>
      </div>
    );
  }

  return (
    <div className="heritage-ornament-bar" aria-hidden="true">
      <svg viewBox="0 0 800 26" preserveAspectRatio="none" className="heritage-svg-strip">
        <defs>
          <pattern id="pharaonicLotusPat" width="48" height="26" patternUnits="userSpaceOnUse">
            <rect width="48" height="26" fill={primary} fillOpacity="0.08" />
            <path
              d="M24 4 C20 11 16 14 14 21 L24 17 L34 21 C32 14 28 11 24 4 Z"
              fill={accent}
              fillOpacity="0.88"
            />
            <path
              d="M24 7 C22 12 20 15 19 19 L24 16.5 L29 19 C28 15 26 12 24 7 Z"
              fill={primary}
              fillOpacity="0.55"
            />
            <rect x="2" y="10" width="6" height="6" transform="rotate(45 5 13)" fill="none" stroke={accent} strokeWidth="1.2" />
            <rect x="40" y="10" width="6" height="6" transform="rotate(45 43 13)" fill="none" stroke={accent} strokeWidth="1.2" />
          </pattern>
        </defs>
        <rect width="800" height="26" fill="url(#pharaonicLotusPat)" />
        <line x1="0" y1="1.5" x2="800" y2="1.5" stroke={accent} strokeWidth="2" />
        <line x1="0" y1="24.5" x2="800" y2="24.5" stroke={accent} strokeWidth="2" />
      </svg>
    </div>
  );
}

export default function StudioPreview({
  previewRef,
  parsed,
  slides,
  viewMode,
  workflow,
  designConfig,
  t,
  uiLang
}) {
  const [slideIdx, setSlideIdx] = useState(0);
  const [copiedCodeIdx, setCopiedCodeIdx] = useState(null);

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

  const coverBackdropUrl = useMemo(
    () => svgToDataUri(buildBackdropSvg(theme, { isCover: true, width: 1600, height: 900 })),
    [theme]
  );
  const contentBackdropUrl = useMemo(
    () => svgToDataUri(buildBackdropSvg(theme, { isCover: false, width: 1600, height: 900 })),
    [theme]
  );
  const docBackdropUrl = useMemo(
    () => svgToDataUri(buildBackdropSvg(theme, { isCover: false, width: 1200, height: 1500 })),
    [theme]
  );
  const isHeritageFrame =
    theme.frameStyle === 'islamic-star' ||
    theme.frameStyle === 'islamic-arabesque' ||
    theme.frameStyle === 'pharaonic-papyrus' ||
    theme.frameStyle === 'pharaonic-temple';
  const isMinimalHeader = theme.frameStyle === 'minimal-top';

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

  if (viewMode === 'slides' && slides.length > 0) {
    const layout = activeSlide.layout || 'BULLETS';
    const isCover = activeSlide.isCover || layout === 'COVER';
    const isClosing = layout === 'CLOSING';
    const isDarkCanvas = isCover || isClosing || theme.isDarkSlide;

    return (
      <div className="preview-stage" style={themeVars}>
        <div className="slides-stage">
          <div
            ref={previewRef}
            dir={contentDir}
            className={`slide-frame frame-${theme.frameStyle} ${isCover ? 'cover' : 'content'} ${
              isDarkCanvas ? 'slide-dark' : 'slide-light'
            }`}
            style={{
              fontFamily,
              backgroundImage: `url("${isCover || isClosing ? coverBackdropUrl : contentBackdropUrl}")`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              color: isDarkCanvas ? '#FFFFFF' : c.text,
              borderColor: c.border,
              padding: isHeritageFrame ? '22px 26px' : '0'
            }}
          >
            {isCover ? (
              <div className="slide-cover-inner">
                <div className="doc-banner-kicker" style={{ color: c.accent }}>
                  <Sparkles size={15} />
                  <span>ANUBISLAND • {workflow.title[uiLang]}</span>
                </div>
                <h1
                  style={{
                    margin: '8px 0 14px',
                    fontSize: `calc(clamp(1.5rem, 3vw, 2.25rem) * ${headingPreset.cssScale})`,
                    color: '#FFFFFF'
                  }}
                >
                  {activeSlide.title}
                </h1>
                {(activeSlide.subtitle || activeSlide.bullets[0]) && (
                  <p
                    style={{
                      margin: 0,
                      color: 'rgba(255,255,255,0.86)',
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
                  className="slide-header-band"
                  style={
                    isMinimalHeader
                      ? {
                          background: 'transparent',
                          color: c.primary,
                          borderBottomColor: c.accent,
                          paddingBottom: 12
                        }
                      : isHeritageFrame
                        ? {
                            background: isClosing ? 'rgba(0,0,0,0.28)' : `${c.primary}E6`,
                            borderBottomColor: c.accent,
                            borderRadius: 12
                          }
                        : {
                            background: isClosing ? 'rgba(0,0,0,0.22)' : c.primary,
                            borderBottomColor: c.accent
                          }
                  }
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                    <h2 style={{ fontSize: `calc(clamp(1.08rem, 2vw, 1.45rem) * ${headingPreset.cssScale})` }}>
                      {activeSlide.title}
                    </h2>
                    <span className="layout-pill">{layout}</span>
                  </div>
                  <span dir="ltr" style={{ color: c.accent, fontSize: '0.84rem', fontWeight: 800 }}>
                    {safeSlideIdx + 1} / {slides.length}
                  </span>
                </div>
                <HeritageOrnament frameStyle={theme.frameStyle} accent={c.accent} primary={c.primary} />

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
                        <div className="slide-kpi-value" style={{ color: theme.isDarkSlide ? c.accent : c.primary }}>
                          {kpi.metric}
                        </div>
                        <div className="slide-kpi-label" style={{ color: c.muted, fontSize: `${bodyPreset.cssPx - 1}px` }}>
                          {kpi.label}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : layout === 'TWO_COL' && activeSlide.columns?.length >= 2 ? (
                  /* TWO COLUMNS LAYOUT */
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
                        <h3 style={{ color: theme.isDarkSlide ? c.accent : c.primary, borderBottomColor: c.accent }}>
                          {col.heading}
                        </h3>
                        <div className="slide-col-list">
                          {col.items.map((item, j) => (
                            <div className="slide-bullet" key={j} style={{ color: c.text, fontSize: `${bodyPreset.cssPx}px` }}>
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
                  /* TIMELINE LAYOUT */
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
                        <div style={{ color: c.text, fontSize: `${bodyPreset.cssPx - 0.5}px`, lineHeight: 1.55 }}>
                          <InlineRichText text={stepItem} accentColor={c.accent} />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : layout === 'TABLE' && activeSlide.table ? (
                  /* TABLE LAYOUT */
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
                  /* QUOTE LAYOUT */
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
                  /* DEFAULT BULLETS / CLOSING LAYOUT */
                  <div className="slide-body-list">
                    {activeSlide.bullets.map((bullet, i) => (
                      <div
                        className="slide-bullet"
                        key={i}
                        style={{
                          color: isDarkCanvas ? '#F1F5F9' : c.text,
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

          <div className="slide-nav">
            <button
              type="button"
              className="btn btn-secondary"
              disabled={safeSlideIdx === 0}
              onClick={() => setSlideIdx((prev) => Math.max(0, prev - 1))}
            >
              {uiLang === 'ar' ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}
              {t.back}
            </button>

            <span style={{ fontWeight: 800, color: '#0b1b3b', fontSize: '0.9rem' }}>
              {t.slideOf
                .replace('{current}', String(safeSlideIdx + 1))
                .replace('{total}', String(slides.length))}
            </span>

            <button
              type="button"
              className="btn btn-primary"
              disabled={safeSlideIdx >= slides.length - 1}
              onClick={() => setSlideIdx((prev) => Math.min(slides.length - 1, prev + 1))}
            >
              {t.next}
              {uiLang === 'ar' ? <ChevronLeft size={17} /> : <ChevronRight size={17} />}
            </button>
          </div>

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
      className={`preview-stage themed-doc frame-${theme.frameStyle} ${theme.isDarkSlide ? 'doc-dark' : ''}`}
      style={{
        ...themeVars,
        fontFamily,
        backgroundImage: `url("${docBackdropUrl}")`,
        backgroundSize: 'cover',
        backgroundPosition: 'top center',
        borderColor: c.border,
        color: c.text,
        padding: isHeritageFrame ? '26px 28px' : '0'
      }}
    >
      <div
        className="doc-banner"
        style={
          isMinimalHeader
            ? {
                background: 'transparent',
                color: c.primary,
                borderBottomColor: c.accent
              }
            : {
                background: `linear-gradient(135deg, ${c.primary}EB 0%, ${c.secondary}EB 100%)`,
                borderBottomColor: c.accent,
                borderRadius: isHeritageFrame ? 14 : 0
              }
        }
      >
        <div className="doc-banner-kicker" style={{ color: c.accent }}>
          <Sparkles size={15} />
          <span>ANUBISLAND • {workflow.title[parsed.isArabic ? 'ar' : 'en']}</span>
        </div>
        <h1 style={{ fontSize: `calc(clamp(1.35rem, 2.5vw, 1.85rem) * ${headingPreset.cssScale})` }}>
          {parsed.title || workflow.title[parsed.isArabic ? 'ar' : 'en']}
        </h1>
        {parsed.subtitle && <p style={{ fontSize: `${bodyPreset.cssPx}px` }}>{parsed.subtitle}</p>}
      </div>
      <HeritageOrnament frameStyle={theme.frameStyle} accent={c.accent} primary={c.primary} />

      <div className="doc-body" style={{ fontSize: `${bodyPreset.cssPx}px`, color: c.text }}>
        {parsed.colors.length > 0 && (
          <div className="palette-strip" style={{ background: c.surface, borderColor: c.border }}>
            <p className="palette-title" style={{ color: theme.isDarkSlide ? c.accent : c.primary }}>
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
        style={{ background: c.surface, borderTopColor: c.border, color: c.muted }}
      >
        <span>Anubisland • Smart Prompt Bridge</span>
        <span>{theme.name[parsed.isArabic ? 'ar' : 'en']}</span>
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Copy, Check, Sparkles } from 'lucide-react';
import { parseInlineTokens } from '../utils/markdownParser';

function InlineRichText({ text }) {
  const tokens = parseInlineTokens(text);
  return tokens.map((token, idx) => {
    if (token.type === 'bold') return <strong key={idx}>{token.value}</strong>;
    if (token.type === 'italic') return <em key={idx}>{token.value}</em>;
    if (token.type === 'code') {
      return (
        <code
          key={idx}
          style={{
            background: '#eef2f9',
            padding: '1px 6px',
            borderRadius: '6px',
            fontSize: '0.88em',
            color: '#0b1b3b'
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
  viewMode,
  workflow,
  t,
  uiLang
}) {
  const [slideIdx, setSlideIdx] = useState(0);
  const [copiedCodeIdx, setCopiedCodeIdx] = useState(null);

  const safeSlideIdx = slides.length ? Math.min(slideIdx, slides.length - 1) : 0;
  const activeSlide = slides[safeSlideIdx];
  const contentDir = parsed.isArabic ? 'rtl' : 'ltr';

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
    return (
      <div className="preview-stage">
        <div className="slides-stage">
          <div
            ref={previewRef}
            dir={contentDir}
            className={`slide-frame ${activeSlide.isCover ? 'cover' : 'content'}`}
          >
            {activeSlide.isCover ? (
              <>
                <div className="doc-banner-kicker">
                  <Sparkles size={15} />
                  <span>
                    ANUBISLAND • {workflow.title[uiLang]}
                  </span>
                </div>
                <h1 style={{ margin: '6px 0 12px', fontSize: 'clamp(1.5rem, 3vw, 2.2rem)' }}>
                  {activeSlide.title}
                </h1>
                {(activeSlide.subtitle || activeSlide.bullets[0]) && (
                  <p style={{ margin: 0, color: '#d6e4ff', fontSize: '1.08rem', maxWidth: '85%' }}>
                    {activeSlide.subtitle || activeSlide.bullets[0]}
                  </p>
                )}
              </>
            ) : (
              <>
                <div className="slide-header-band">
                  <h2>{activeSlide.title}</h2>
                  <span dir="ltr" style={{ color: '#e8c96b', fontSize: '0.84rem', fontWeight: 800 }}>
                    {safeSlideIdx + 1} / {slides.length}
                  </span>
                </div>
                <div className="slide-body-list">
                  {activeSlide.bullets.map((bullet, i) => (
                    <div className="slide-bullet" key={i}>
                      <span className="slide-diamond">◆</span>
                      <span>
                        <InlineRichText text={bullet} />
                      </span>
                    </div>
                  ))}
                </div>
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

  return (
    <div
      ref={previewRef}
      dir={contentDir}
      className="preview-stage"
      style={
        viewMode === 'visual'
          ? {
              borderColor: '#d4af37',
              background: 'linear-gradient(180deg, #ffffff 0%, #fcfaf3 100%)'
            }
          : undefined
      }
    >
      <div className="doc-banner">
        <div className="doc-banner-kicker">
          <Sparkles size={15} />
          <span>
            ANUBISLAND • {workflow.title[parsed.isArabic ? 'ar' : 'en']}
          </span>
        </div>
        <h1>{parsed.title || workflow.title[parsed.isArabic ? 'ar' : 'en']}</h1>
        {parsed.subtitle && <p>{parsed.subtitle}</p>}
      </div>

      <div className="doc-body">
        {parsed.colors.length > 0 && (
          <div className="palette-strip">
            <p className="palette-title">{t.paletteTitle}</p>
            <div className="palette-swatches">
              {parsed.colors.map((hex) => (
                <div className="swatch-item" key={hex}>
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
              <h2 key={idx}>{block.text}</h2>
            ) : (
              <h3 key={idx}>{block.text}</h3>
            );
          }
          if (block.type === 'paragraph') {
            return (
              <p key={idx}>
                <InlineRichText text={block.text} />
              </p>
            );
          }
          if (block.type === 'ul') {
            return (
              <ul key={idx}>
                {block.items.map((item, i) => (
                  <li key={i}>
                    <InlineRichText text={item} />
                  </li>
                ))}
              </ul>
            );
          }
          if (block.type === 'ol') {
            return (
              <ol key={idx}>
                {block.items.map((item, i) => (
                  <li key={i}>
                    <InlineRichText text={item} />
                  </li>
                ))}
              </ol>
            );
          }
          if (block.type === 'quote') {
            return (
              <div className="doc-quote" key={idx}>
                <InlineRichText text={block.text} />
              </div>
            );
          }
          if (block.type === 'table') {
            return (
              <div className="doc-table-wrap" key={idx}>
                <table className="doc-table">
                  <thead>
                    <tr>
                      {block.headers.map((h, i) => (
                        <th key={i}>
                          <InlineRichText text={h} />
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {block.rows.map((r, rIdx) => (
                      <tr key={rIdx}>
                        {block.headers.map((_, cIdx) => (
                          <td key={cIdx}>
                            <InlineRichText text={r[cIdx] || ''} />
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
                style={{ border: 'none', borderTop: '1.5px solid #e2e8f0', margin: '20px 0' }}
              />
            );
          }
          return null;
        })}
      </div>

      <div className="doc-footer">
        <span>Anubisland • Smart Prompt Studio</span>
        <span>جسر البرومبت الذكي</span>
      </div>
    </div>
  );
}

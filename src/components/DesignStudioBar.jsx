import React, { useState } from 'react';
import { Palette, Type, Check, ChevronDown, ChevronUp } from 'lucide-react';
import {
  THEMES,
  FONT_OPTIONS,
  SIZE_PRESETS,
  getRecommendedThemes
} from '../skills/themeLibrary';

export default function DesignStudioBar({
  workflowId,
  designConfig,
  onChange,
  lang,
  t,
  compact = false
}) {
  const [showAllThemes, setShowAllThemes] = useState(false);

  const recommended = getRecommendedThemes(workflowId);
  const visibleThemes = showAllThemes ? THEMES : recommended;

  return (
    <div className={`design-studio-panel ${compact ? 'compact' : ''}`}>
      <div className="design-panel-header">
        <div className="design-panel-title">
          <Palette size={17} />
          <span>{t.designStudioTitle}</span>
        </div>
        <button
          type="button"
          className="btn-link-toggle"
          onClick={() => setShowAllThemes((v) => !v)}
        >
          {showAllThemes ? (
            <>
              {t.showRecommendedThemes}
              <ChevronUp size={15} />
            </>
          ) : (
            <>
              {t.showAllThemes.replace('{count}', String(THEMES.length))}
              <ChevronDown size={15} />
            </>
          )}
        </button>
      </div>

      <div className="themes-grid">
        {visibleThemes.map((theme) => {
          const isSelected = designConfig.themeId === theme.id;
          return (
            <button
              key={theme.id}
              type="button"
              className={`theme-chip-card ${isSelected ? 'selected' : ''}`}
              onClick={() => onChange({ ...designConfig, themeId: theme.id })}
            >
              <div
                className="theme-mini-preview"
                style={{
                  background: theme.colors.bg,
                  borderColor: theme.colors.border
                }}
              >
                <span
                  className="theme-mini-header"
                  style={{
                    background: theme.colors.primary,
                    borderBottomColor: theme.colors.accent
                  }}
                />
                <span
                  className="theme-mini-bar"
                  style={{ background: theme.colors.accent }}
                />
                <span
                  className="theme-mini-line"
                  style={{ background: theme.colors.muted }}
                />
              </div>
              <div className="theme-chip-meta">
                <strong>{theme.name[lang]}</strong>
                {!compact && <span>{theme.desc[lang]}</span>}
              </div>
              {isSelected && (
                <span className="theme-check-dot">
                  <Check size={12} />
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Typography & Sizes Row */}
      <div className="typo-controls-row">
        <div className="typo-group">
          <span className="typo-label">
            <Type size={14} />
            {t.fontLabel}
          </span>
          <div className="options-wrap">
            {FONT_OPTIONS.map((f) => (
              <button
                key={f.id}
                type="button"
                className={`option-pill small ${designConfig.font === f.id ? 'selected' : ''}`}
                style={{ fontFamily: `'${f.id}', sans-serif` }}
                onClick={() => onChange({ ...designConfig, font: f.id })}
              >
                {f.label[lang]}
              </button>
            ))}
          </div>
        </div>

        <div className="typo-group">
          <span className="typo-label">{t.headingSizeLabel}</span>
          <div className="options-wrap">
            {SIZE_PRESETS.heading.map((sz) => (
              <button
                key={sz.id}
                type="button"
                className={`option-pill small ${designConfig.headingSize === sz.id ? 'selected' : ''}`}
                onClick={() => onChange({ ...designConfig, headingSize: sz.id })}
              >
                {sz.label[lang]}
              </button>
            ))}
          </div>
        </div>

        <div className="typo-group">
          <span className="typo-label">{t.bodySizeLabel}</span>
          <div className="options-wrap">
            {SIZE_PRESETS.body.map((sz) => (
              <button
                key={sz.id}
                type="button"
                className={`option-pill small ${designConfig.bodySize === sz.id ? 'selected' : ''}`}
                onClick={() => onChange({ ...designConfig, bodySize: sz.id })}
              >
                {sz.label[lang]}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

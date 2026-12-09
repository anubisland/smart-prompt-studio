import React, { useState } from 'react';
import { Palette, Type, Check, Eye } from 'lucide-react';
import {
  THEMES,
  FONT_OPTIONS,
  SIZE_PRESETS,
  getRecommendedThemes,
  getThemeById
} from '../skills/themeLibrary';

export default function DesignStudioBar({
  workflowId,
  designConfig,
  onChange,
  lang,
  t,
  compact = false
}) {
  const [filterTab, setFilterTab] = useState('recommended');

  const recommended = getRecommendedThemes(workflowId);
  const modernThemes = THEMES.filter((th) => th.category === 'modern');
  const classicThemes = THEMES.filter((th) => th.category === 'classic');
  const islamicThemes = THEMES.filter((th) => th.category === 'islamic');
  const pharaonicThemes = THEMES.filter((th) => th.category === 'pharaonic');

  const visibleThemes =
    filterTab === 'modern'
      ? modernThemes
      : filterTab === 'classic'
        ? classicThemes
        : filterTab === 'islamic'
          ? islamicThemes
          : filterTab === 'pharaonic'
            ? pharaonicThemes
            : filterTab === 'all'
              ? THEMES
              : recommended;

  const activeTheme = getThemeById(designConfig.themeId);
  const fontFamily = `'${designConfig.font || 'Cairo'}', 'Cairo', sans-serif`;
  const headingPreset =
    SIZE_PRESETS.heading.find((s) => s.id === designConfig.headingSize) || SIZE_PRESETS.heading[1];
  const bodyPreset =
    SIZE_PRESETS.body.find((s) => s.id === designConfig.bodySize) || SIZE_PRESETS.body[1];

  return (
    <div className={`design-studio-panel ${compact ? 'compact' : ''}`}>
      <div className="design-panel-header">
        <div className="design-panel-title">
          <Palette size={17} />
          <span>{t.designStudioTitle}</span>
        </div>

        <div className="theme-filter-pills">
          <button
            type="button"
            className={`theme-filter-btn ${filterTab === 'recommended' ? 'active' : ''}`}
            onClick={() => setFilterTab('recommended')}
          >
            {t.filterRecommended}
          </button>
          <button
            type="button"
            className={`theme-filter-btn ${filterTab === 'modern' ? 'active' : ''}`}
            onClick={() => setFilterTab('modern')}
          >
            {t.filterModern.replace('{count}', String(modernThemes.length))}
          </button>
          <button
            type="button"
            className={`theme-filter-btn ${filterTab === 'classic' ? 'active' : ''}`}
            onClick={() => setFilterTab('classic')}
          >
            {t.filterClassic.replace('{count}', String(classicThemes.length))}
          </button>
          <button
            type="button"
            className={`theme-filter-btn ${filterTab === 'islamic' ? 'active' : ''}`}
            onClick={() => setFilterTab('islamic')}
          >
            {t.filterIslamic.replace('{count}', String(islamicThemes.length))}
          </button>
          <button
            type="button"
            className={`theme-filter-btn ${filterTab === 'pharaonic' ? 'active' : ''}`}
            onClick={() => setFilterTab('pharaonic')}
          >
            {t.filterPharaonic.replace('{count}', String(pharaonicThemes.length))}
          </button>
          <button
            type="button"
            className={`theme-filter-btn ${filterTab === 'all' ? 'active' : ''}`}
            onClick={() => setFilterTab('all')}
          >
            {t.filterAll.replace('{count}', String(THEMES.length))}
          </button>
        </div>
      </div>

      {/* REAL ARTWORK 16:9 VISUAL GALLERY */}
      <div className="themes-visual-grid">
        {visibleThemes.map((theme) => {
          const isSelected = designConfig.themeId === theme.id;
          return (
            <button
              key={theme.id}
              type="button"
              className={`theme-visual-card ${isSelected ? 'selected' : ''}`}
              onClick={() => onChange({ ...designConfig, themeId: theme.id })}
            >
              <div
                className="theme-visual-thumb"
                style={{
                  backgroundImage: theme.backdropImage ? `url("${theme.backdropImage}")` : 'none',
                  backgroundColor: theme.colors.bg,
                  border: theme.backdropImage ? 'none' : `1px solid ${theme.colors.border}`
                }}
              >
                {!theme.backdropImage && (
                  <div
                    className="thumb-mini-title"
                    style={{
                      background: theme.colors.primary,
                      color: '#FFFFFF',
                      borderBottomColor: theme.colors.accent
                    }}
                  >
                    ATS
                  </div>
                )}
                {isSelected && (
                  <span className="theme-check-dot">
                    <Check size={12} />
                  </span>
                )}
              </div>
              <div className="theme-visual-caption">
                <strong>{theme.name[lang]}</strong>
                {!compact && <span>{theme.desc[lang]}</span>}
              </div>
            </button>
          );
        })}
      </div>

      {/* LIVE SELECTED THEME PREVIEW (COVER + CONTENT SLIDE) IN STEP 2 */}
      {!compact && (
        <div className="live-theme-showcase">
          <div className="live-showcase-label">
            <Eye size={15} />
            <span>
              {lang === 'ar'
                ? `معاينة حية للقالب المختار: ${activeTheme.name.ar}`
                : `Live Preview of Selected Theme: ${activeTheme.name.en}`}
            </span>
          </div>
          <div className="live-showcase-pair">
            {/* Cover Preview */}
            <div
              className="live-mini-slide artwork-pad"
              style={{
                backgroundImage: activeTheme.backdropImage
                  ? `url("${activeTheme.backdropImage}")`
                  : 'none',
                backgroundColor: activeTheme.backdropImage
                  ? activeTheme.colors.bg
                  : activeTheme.colors.primary,
                fontFamily
              }}
            >
              <span
                className="live-mini-badge"
                style={{
                  color: activeTheme.isDarkSlide
                    ? activeTheme.colors.accent
                    : activeTheme.colors.secondary
                }}
              >
                ANUBISLAND
              </span>
              <strong
                style={{
                  color: activeTheme.isDarkSlide || !activeTheme.backdropImage
                    ? '#FFFFFF'
                    : activeTheme.colors.primary,
                  fontSize: `calc(1.12rem * ${headingPreset.cssScale})`
                }}
              >
                {lang === 'ar' ? 'عنوان العرض أو المحاضرة' : 'Presentation / Lecture Title'}
              </strong>
              <span
                style={{
                  color: activeTheme.isDarkSlide || !activeTheme.backdropImage
                    ? 'rgba(255,255,255,0.86)'
                    : activeTheme.colors.muted,
                  fontSize: `${bodyPreset.cssPx - 3}px`
                }}
              >
                {lang === 'ar'
                  ? 'هكذا يظهر غلاف عملك بالخلفية والإطار الحقيقي'
                  : 'How your cover looks with the real artwork frame'}
              </span>
            </div>

            {/* Content Preview */}
            <div
              className="live-mini-slide content artwork-pad"
              style={{
                backgroundImage: activeTheme.backdropImage
                  ? `url("${activeTheme.backdropImage}")`
                  : 'none',
                backgroundColor: activeTheme.colors.bg,
                fontFamily,
                color: activeTheme.colors.text
              }}
            >
              <div
                className="live-mini-content-head"
                style={{
                  background: 'transparent',
                  color: activeTheme.isDarkSlide
                    ? activeTheme.colors.accent
                    : activeTheme.colors.primary,
                  borderBottomColor: activeTheme.colors.accent,
                  fontSize: `calc(0.95rem * ${headingPreset.cssScale})`,
                  paddingInline: 0
                }}
              >
                {lang === 'ar' ? 'عنوان شريحة المحتوى' : 'Content Slide Heading'}
              </div>
              <div
                className="live-mini-content-body"
                style={{ fontSize: `${bodyPreset.cssPx - 3}px`, paddingInline: 0 }}
              >
                <div>◆ {lang === 'ar' ? 'النص داخل المساحة الصافية المحمية بالإطار' : 'Clean legible text inside the artistic frame'}</div>
                <div>◆ {lang === 'ar' ? 'نفس الخلفية تُطبع بدقة عالية في PowerPoint وPDF' : 'Exported in high-res inside PowerPoint & PDF'}</div>
              </div>
            </div>
          </div>
        </div>
      )}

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

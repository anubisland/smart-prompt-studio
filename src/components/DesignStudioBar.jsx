import React, { useMemo, useState } from 'react';
import { Palette, Type, Check, Eye } from 'lucide-react';
import {
  THEMES,
  FONT_OPTIONS,
  SIZE_PRESETS,
  getRecommendedThemes,
  getThemeById
} from '../skills/themeLibrary';
import { buildBackdropSvg, svgToDataUri } from '../skills/backdropRenderer';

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
  const islamicThemes = THEMES.filter((th) => th.category === 'islamic');
  const pharaonicThemes = THEMES.filter((th) => th.category === 'pharaonic');

  const visibleThemes =
    filterTab === 'islamic'
      ? islamicThemes
      : filterTab === 'pharaonic'
        ? pharaonicThemes
        : filterTab === 'all'
          ? THEMES
          : recommended;

  // Memoize real SVG backdrop thumbnails for visible themes
  const thumbnailsMap = useMemo(() => {
    const map = new Map();
    visibleThemes.forEach((th) => {
      map.set(
        th.id,
        svgToDataUri(buildBackdropSvg(th, { isCover: false, width: 640, height: 360 }))
      );
    });
    return map;
  }, [visibleThemes]);

  const activeTheme = getThemeById(designConfig.themeId);
  const activePreviewBg = useMemo(
    () => svgToDataUri(buildBackdropSvg(activeTheme, { isCover: false, width: 800, height: 450 })),
    [activeTheme]
  );
  const activeCoverBg = useMemo(
    () => svgToDataUri(buildBackdropSvg(activeTheme, { isCover: true, width: 800, height: 450 })),
    [activeTheme]
  );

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

      {/* LIVE VISUAL GALLERY WITH REAL 16:9 BACKDROP & FRAME THUMBNAILS */}
      <div className="themes-visual-grid">
        {visibleThemes.map((theme) => {
          const isSelected = designConfig.themeId === theme.id;
          const thumbUrl = thumbnailsMap.get(theme.id);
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
                  backgroundImage: `url("${thumbUrl}")`
                }}
              >
                <div
                  className="thumb-mini-title"
                  style={{
                    background:
                      theme.frameStyle === 'minimal-top'
                        ? 'transparent'
                        : `${theme.colors.primary}E0`,
                    color:
                      theme.frameStyle === 'minimal-top' ? theme.colors.primary : '#FFFFFF',
                    borderBottomColor: theme.colors.accent
                  }}
                >
                  {lang === 'ar' ? 'عنوان نموذجي' : 'Sample Title'}
                </div>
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
              className="live-mini-slide"
              style={{
                backgroundImage: `url("${activeCoverBg}")`,
                fontFamily
              }}
            >
              <span className="live-mini-badge" style={{ color: activeTheme.colors.accent }}>
                ANUBISLAND
              </span>
              <strong
                style={{
                  color: '#FFFFFF',
                  fontSize: `calc(1.08rem * ${headingPreset.cssScale})`
                }}
              >
                {lang === 'ar' ? 'شريحة الغلاف / الترويسة' : 'Cover / Title Slide'}
              </strong>
              <span style={{ color: 'rgba(255,255,255,0.85)', fontSize: `${bodyPreset.cssPx - 3}px` }}>
                {lang === 'ar'
                  ? 'هكذا يظهر غلاف عرضك أو مستندك'
                  : 'How your cover & title page will look'}
              </span>
            </div>

            {/* Content Preview */}
            <div
              className="live-mini-slide content"
              style={{
                backgroundImage: `url("${activePreviewBg}")`,
                fontFamily,
                color: activeTheme.colors.text
              }}
            >
              <div
                className="live-mini-content-head"
                style={{
                  background:
                    activeTheme.frameStyle === 'minimal-top'
                      ? 'transparent'
                      : `${activeTheme.colors.primary}E6`,
                  color:
                    activeTheme.frameStyle === 'minimal-top'
                      ? activeTheme.colors.primary
                      : '#FFFFFF',
                  borderBottomColor: activeTheme.colors.accent,
                  fontSize: `calc(0.9rem * ${headingPreset.cssScale})`
                }}
              >
                {lang === 'ar' ? 'عنوان شريحة المحتوى' : 'Content Slide Heading'}
              </div>
              <div
                className="live-mini-content-body"
                style={{ fontSize: `${bodyPreset.cssPx - 3}px` }}
              >
                <div>◆ {lang === 'ar' ? 'النقطة الأولى مع الخلفية والإطار الفعلي' : 'First key point over real backdrop'}</div>
                <div>◆ {lang === 'ar' ? 'معاينة فورية للخط وحجم النص المختار' : 'Live preview of chosen font & size'}</div>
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

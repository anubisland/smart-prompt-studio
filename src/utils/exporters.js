import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType
} from 'docx';
import PptxGenJS from 'pptxgenjs';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { bidiSafeDocument, bidiSafeSlide, brandFooter, brandKicker, hasArabic, slideFooter } from './bidiText';
import { blockWidthFor, fitFontSize } from './pptxTextFit';
import { officeFontFor } from './officeFonts';
import { paginateTableSlides, splitDenseBulletSlides, splitDenseTwoColSlides } from './pptxTables';
import { parseInlineTokens, stripMarkdown } from './markdownParser';
import { getThemeById, SIZE_PRESETS } from '../skills/themeLibrary';
import { renderBackdropPngDataUrl } from '../skills/backdropRenderer';

function hexNoHash(colorStr, fallback = '0B1B3B') {
  if (!colorStr || typeof colorStr !== 'string') return fallback;
  const trimmed = colorStr.trim();
  // Standard #RRGGBB or RRGGBB
  const hexMatch = trimmed.match(/^#?([0-9A-Fa-f]{6})$/);
  if (hexMatch) return hexMatch[1].toUpperCase();
  // Convert rgb(r, g, b) or rgba(r, g, b, a) to 6-char Hex for PowerPoint & Word
  const rgbMatch = trimmed.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
  if (rgbMatch) {
    const toHex = (n) => Math.max(0, Math.min(255, Number(n))).toString(16).padStart(2, '0');
    return `${toHex(rgbMatch[1])}${toHex(rgbMatch[2])}${toHex(rgbMatch[3])}`.toUpperCase();
  }
  return fallback;
}

function extractTransparency(colorStr, defaultTrans = 0) {
  if (!colorStr || typeof colorStr !== 'string') return defaultTrans;
  const match = colorStr.trim().match(/^rgba\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*,\s*([0-9.]+)\s*\)$/i);
  if (match) {
    const alpha = Math.max(0, Math.min(1, parseFloat(match[1])));
    return Math.round((1 - alpha) * 100);
  }
  return defaultTrans;
}

export function sanitizeFilename(name, fallback = 'smart-prompt-bridge') {
  const cleaned = (name || fallback)
    .replace(/[\\/:*?"<>|\u200e\u200f]/g, '') // direction marks come from bidiText
    .trim()
    .slice(0, 60);
  return cleaned || fallback;
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function makeDocxRuns(text, isArabic, baseOptions = {}) {
  const tokens = parseInlineTokens(text);
  const font = baseOptions.font || officeFontFor(null, isArabic);
  return tokens.map(
    (t) =>
      new TextRun({
        text: t.value,
        bold: t.type === 'bold' || baseOptions.bold,
        italics: t.type === 'italic' || baseOptions.italics,
        font: t.type === 'code' ? 'Consolas' : font,
        size: baseOptions.size || 24,
        color: baseOptions.color || '1E293B',
        rightToLeft: isArabic
      })
  );
}

export async function buildDocxBlob(parsed, { workflowTitle, designConfig }) {
  parsed = bidiSafeDocument(parsed);
  const theme = getThemeById(designConfig?.themeId);
  const c = theme.colors;
  const headingPreset =
    SIZE_PRESETS.heading.find((s) => s.id === designConfig?.headingSize) || SIZE_PRESETS.heading[1];
  const bodyPreset =
    SIZE_PRESETS.body.find((s) => s.id === designConfig?.bodySize) || SIZE_PRESETS.body[1];

  const isArabic = parsed.isArabic;
  const align = isArabic ? AlignmentType.RIGHT : AlignmentType.LEFT;
  const font = officeFontFor(designConfig?.font, isArabic);

  const primaryHex = hexNoHash(c.primary, '0B1B3B');
  const accentHex = hexNoHash(c.accent, 'D4AF37');
  const quoteFill = theme.isDarkSlide ? 'F1F5F9' : hexNoHash(c.accentSoft, 'FDF7E7');
  const textHex = theme.isDarkSlide ? '0F172A' : hexNoHash(c.text, '1E293B');

  const children = [];

  // Themed Header Banner
  children.push(
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      visuallyRightToLeft: isArabic,
      rows: [
        new TableRow({
          children: [
            new TableCell({
              shading: { fill: primaryHex, type: ShadingType.CLEAR, color: 'auto' },
              margins: { top: 240, bottom: 240, left: 300, right: 300 },
              borders: {
                bottom: { style: BorderStyle.SINGLE, size: 18, color: accentHex },
                top: { style: BorderStyle.NONE },
                left: { style: BorderStyle.NONE },
                right: { style: BorderStyle.NONE }
              },
              children: [
                new Paragraph({
                  alignment: align,
                  bidirectional: isArabic,
                  spacing: { after: 80 },
                  children: [
                    new TextRun({
                      text: brandKicker(workflowTitle, isArabic),
                      font,
                      size: 18,
                      bold: true,
                      color: accentHex,
                      rightToLeft: isArabic
                    })
                  ]
                }),
                new Paragraph({
                  alignment: align,
                  bidirectional: isArabic,
                  spacing: { after: parsed.subtitle ? 80 : 0 },
                  children: [
                    new TextRun({
                      text: parsed.title || workflowTitle,
                      font,
                      size: headingPreset.docxHalfPt + 8,
                      bold: true,
                      color: 'FFFFFF',
                      rightToLeft: isArabic
                    })
                  ]
                }),
                ...(parsed.subtitle
                  ? [
                      new Paragraph({
                        alignment: align,
                        bidirectional: isArabic,
                        children: [
                          new TextRun({
                            text: parsed.subtitle,
                            font,
                            size: bodyPreset.docxHalfPt,
                            color: 'DCE7FA',
                            rightToLeft: isArabic
                          })
                        ]
                      })
                    ]
                  : [])
              ]
            })
          ]
        })
      ]
    })
  );

  children.push(new Paragraph({ text: '', spacing: { after: 180 } }));

  for (const block of parsed.blocks) {
    if (block.type === 'heading') {
      children.push(
        new Paragraph({
          alignment: align,
          bidirectional: isArabic,
          heading: block.level <= 2 ? HeadingLevel.HEADING_2 : HeadingLevel.HEADING_3,
          spacing: { before: 260, after: 120 },
          border:
            block.level <= 2
              ? {
                  bottom: { style: BorderStyle.SINGLE, size: 6, color: accentHex }
                }
              : undefined,
          children: [
            new TextRun({
              text: block.text,
              font,
              bold: true,
              size: block.level <= 2 ? headingPreset.docxHalfPt : headingPreset.docxHalfPt - 3,
              color: primaryHex,
              rightToLeft: isArabic
            })
          ]
        })
      );
    } else if (block.type === 'paragraph') {
      children.push(
        new Paragraph({
          alignment: align,
          bidirectional: isArabic,
          spacing: { after: 140, line: 320 },
          children: makeDocxRuns(block.text, isArabic, {
            font,
            size: bodyPreset.docxHalfPt,
            color: textHex
          })
        })
      );
    } else if (block.type === 'ul') {
      for (const item of block.items) {
        children.push(
          new Paragraph({
            alignment: align,
            bidirectional: isArabic,
            spacing: { after: 90, line: 300 },
            indent: isArabic ? { right: 320 } : { left: 320 },
            children: [
              new TextRun({
                text: '◆ ', // one space: Word flags a double space as a grammar error
                font,
                size: bodyPreset.docxHalfPt - 3,
                color: accentHex,
                rightToLeft: isArabic
              }),
              ...makeDocxRuns(item, isArabic, {
                font,
                size: bodyPreset.docxHalfPt,
                color: textHex
              })
            ]
          })
        );
      }
    } else if (block.type === 'ol') {
      block.items.forEach((item, idx) => {
        children.push(
          new Paragraph({
            alignment: align,
            bidirectional: isArabic,
            spacing: { after: 90, line: 300 },
            indent: isArabic ? { right: 320 } : { left: 320 },
            children: [
              new TextRun({
                text: `${(block.start || 1) + idx}. `, // one space, as for bullets above
                font,
                bold: true,
                size: bodyPreset.docxHalfPt,
                color: primaryHex,
                rightToLeft: isArabic
              }),
              ...makeDocxRuns(item, isArabic, {
                font,
                size: bodyPreset.docxHalfPt,
                color: textHex
              })
            ]
          })
        );
      });
    } else if (block.type === 'quote') {
      children.push(
        new Paragraph({
          alignment: align,
          bidirectional: isArabic,
          spacing: { before: 140, after: 160, line: 300 },
          shading: { fill: quoteFill, type: ShadingType.CLEAR, color: 'auto' },
          border: isArabic
            ? { right: { style: BorderStyle.SINGLE, size: 18, color: accentHex } }
            : { left: { style: BorderStyle.SINGLE, size: 18, color: accentHex } },
          indent: { left: 220, right: 220 },
          children: makeDocxRuns(block.text, isArabic, {
            font,
            size: bodyPreset.docxHalfPt,
            color: primaryHex,
            bold: true
          })
        })
      );
    } else if (block.type === 'code') {
      children.push(
        new Paragraph({
          alignment: AlignmentType.LEFT,
          bidirectional: false,
          spacing: { before: 120, after: 140 },
          shading: { fill: 'F1F5F9', type: ShadingType.CLEAR, color: 'auto' },
          indent: { left: 200, right: 200 },
          children: [
            new TextRun({
              text: block.content,
              font: 'Consolas',
              size: 20,
              color: '0F172A'
            })
          ]
        })
      );
    } else if (block.type === 'table') {
      const headerRow = new TableRow({
        tableHeader: true,
        children: block.headers.map(
          (h) =>
            new TableCell({
              shading: { fill: primaryHex, type: ShadingType.CLEAR, color: 'auto' },
              margins: { top: 120, bottom: 120, left: 160, right: 160 },
              children: [
                new Paragraph({
                  alignment: align,
                  bidirectional: isArabic,
                  children: [
                    new TextRun({
                      text: stripMarkdown(h),
                      font,
                      bold: true,
                      size: bodyPreset.docxHalfPt - 2,
                      color: 'FFFFFF',
                      rightToLeft: isArabic
                    })
                  ]
                })
              ]
            })
        )
      });

      const bodyRows = block.rows.map(
        (r, rIdx) =>
          new TableRow({
            children: block.headers.map(
              (_, cIdx) =>
                new TableCell({
                  shading: {
                    fill: rIdx % 2 === 0 ? 'FFFFFF' : 'F8FAFC',
                    type: ShadingType.CLEAR,
                    color: 'auto'
                  },
                  margins: { top: 100, bottom: 100, left: 160, right: 160 },
                  children: [
                    new Paragraph({
                      alignment: align,
                      bidirectional: isArabic,
                      children: makeDocxRuns(r[cIdx] || '', isArabic, {
                        font,
                        size: bodyPreset.docxHalfPt - 2,
                        color: textHex
                      })
                    })
                  ]
                })
            )
          })
      );

      children.push(
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          visuallyRightToLeft: isArabic,
          rows: [headerRow, ...bodyRows]
        })
      );
      children.push(new Paragraph({ text: '', spacing: { after: 140 } }));
    }
  }

  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      bidirectional: isArabic,
      spacing: { before: 320 },
      border: { top: { style: BorderStyle.SINGLE, size: 6, color: 'E2E8F0' } },
      children: [
        new TextRun({
          text: brandFooter(isArabic),
          font,
          size: 18,
          color: '64748B',
          rightToLeft: isArabic
        })
      ]
    })
  );

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: { top: 900, right: 900, bottom: 900, left: 900 }
          }
        },
        children
      }
    ]
  });

  const blob = await Packer.toBlob(doc);
  return { blob, fileName: `${sanitizeFilename(parsed.title)}.docx` };
}

export async function exportToDocx(parsed, options) {
  const { blob, fileName } = await buildDocxBlob(parsed, options);
  triggerDownload(blob, fileName);
  return { blob, fileName };
}

export async function buildPptxBlob(slides, { workflowTitle, designConfig }) {
  slides = slides.map(bidiSafeSlide);
  const theme = getThemeById(designConfig?.themeId);
  const c = theme.colors;
  const headingPreset =
    SIZE_PRESETS.heading.find((s) => s.id === designConfig?.headingSize) || SIZE_PRESETS.heading[1];
  const bodyPreset =
    SIZE_PRESETS.body.find((s) => s.id === designConfig?.bodySize) || SIZE_PRESETS.body[1];
  const tableFontPt = Math.max(11, bodyPreset.pptxPt - 3);
  const continuedLabel = (slides[0]?.isArabic ?? true) ? '(تابع)' : '(cont.)';
  slides = splitDenseTwoColSlides(slides);
  slides = splitDenseBulletSlides(slides, continuedLabel);
  slides = paginateTableSlides(
    slides,
    { widthIn: 8.3, maxHeightIn: 3.4, fontPt: tableFontPt },
    continuedLabel
  );

  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_16x9';
  pptx.author = 'Anubisland — Smart Prompt Bridge';
  pptx.title = slides[0]?.title || workflowTitle;

  const isArabic = slides[0]?.isArabic ?? true;
  // PowerPoint places neutral marks (colons, brackets, dots) by the run's
  // language, not only the paragraph direction: Arabic text tagged en-US
  // showed "الشافعي :قرأ" and "12)دقيقة(".
  const pptxLang = isArabic ? 'ar-SA' : 'en-US';
  const fontFace = officeFontFor(designConfig?.font, isArabic);

  const primaryHex = hexNoHash(c.primary, '0B1B3B');
  const accentHex = hexNoHash(c.accent, 'D4AF37');
  const bgHex = hexNoHash(c.bg, 'FFFFFF');
  const surfaceHex = hexNoHash(c.surface, 'FFFFFF');
  const surfaceTrans = extractTransparency(c.surface, 12);
  const textHex = hexNoHash(c.text, '1E293B');
  const mutedHex = hexNoHash(c.muted, '64748B');
  const borderHex = hexNoHash(c.border, 'CBD5E1');
  const accentSoftHex = hexNoHash(c.accentSoft, 'FDF7E7');
  const accentSoftTrans = extractTransparency(c.accentSoft, 10);

  // Load real high-res artistic JPEG backdrop if available
  const artworkBgDataUrl = await renderBackdropPngDataUrl(theme);
  const hasArtwork = Boolean(artworkBgDataUrl);
  const useLightCoverText = theme.isDarkSlide || !hasArtwork;

  slides.forEach((slideData, idx) => {
    const slide = pptx.addSlide();
    const layout = slideData.layout || (idx === 0 ? 'COVER' : 'BULLETS');

    if (layout === 'COVER' || (idx === 0 && slideData.isCover)) {
      slide.background = artworkBgDataUrl ? { data: artworkBgDataUrl } : { color: primaryHex };

      if (!hasArtwork) {
        slide.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 10, h: 0.14, fill: { color: accentHex } });
        slide.addShape(pptx.ShapeType.rect, { x: 0.6, y: 4.92, w: 8.8, h: 0.03, fill: { color: accentHex } });
      }

      slide.addText(brandKicker(workflowTitle, isArabic), {
        x: 0.9,
        y: 1.05,
        w: 8.2,
        h: 0.45,
        fontFace,
        fontSize: 13,
        bold: true,
        color: useLightCoverText ? accentHex : hexNoHash(c.secondary, '17356E'),
        align: 'center',
        rtlMode: isArabic,
        lang: pptxLang
      });

      slide.addText(slideData.title, {
        x: 0.9,
        y: 1.65,
        w: 8.2,
        h: 1.65,
        fontFace,
        fontSize: fitFontSize([slideData.title], {
          widthIn: 8.2,
          heightIn: 1.5,
          maxPt: headingPreset.pptxPt + 8,
          minPt: 18,
          insetIn: 0.25
        }),
        bold: true,
        color: useLightCoverText ? 'FFFFFF' : primaryHex,
        align: 'center',
        valign: 'middle',
        fit: 'shrink',
        rtlMode: isArabic,
        lang: pptxLang
      });

      if (slideData.subtitle || slideData.bullets[0]) {
        slide.addText(slideData.subtitle || slideData.bullets[0], {
          x: 0.9,
          y: 3.35,
          w: 8.2,
          h: 0.95,
          fontFace,
          fontSize: fitFontSize([slideData.subtitle || slideData.bullets[0]], { widthIn: 8.2, heightIn: 0.85, maxPt: bodyPreset.pptxPt + 1, minPt: 11, insetIn: 0.2, paraSpacePt: 0 }),
          color: useLightCoverText ? 'E2E8F0' : mutedHex,
          align: 'center',
          valign: 'middle',
          fit: 'shrink',
          rtlMode: isArabic,
          lang: pptxLang
        });
      }

      slide.addText(brandFooter(isArabic), {
        x: 0.9,
        y: 4.55,
        w: 8.2,
        h: 0.35,
        fontFace,
        fontSize: 11,
        color: useLightCoverText ? 'CBD5E1' : mutedHex,
        align: 'center',
        rtlMode: isArabic,
        lang: pptxLang
      });
    } else if (layout === 'CLOSING') {
      slide.background = artworkBgDataUrl ? { data: artworkBgDataUrl } : { color: primaryHex };
      if (!hasArtwork) {
        slide.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 10, h: 0.12, fill: { color: accentHex } });
      }

      slide.addText(slideData.title, {
        x: 0.9,
        y: 0.8,
        w: 8.2,
        h: 0.8,
        // Long titles shrink to fit the box instead of wrapping out of it.
        fontFace,
        fontSize: fitFontSize([slideData.title], { widthIn: 8.2, heightIn: 0.7, maxPt: headingPreset.pptxPt + 3, minPt: 13, insetIn: 0.2, paraSpacePt: 0 }),
        bold: true,
        color: useLightCoverText ? accentHex : primaryHex,
        align: isArabic ? 'right' : 'left',
        rtlMode: isArabic,
        lang: pptxLang
      });

      const closingTexts = slideData.bullets.length ? slideData.bullets : [slideData.subtitle || ''];
      const closingPt = fitFontSize(closingTexts, { widthIn: 8.2, heightIn: 2.75, maxPt: bodyPreset.pptxPt + 1 });
      const items = closingTexts.map(
        (b) => ({
          text: b,
          options: {
            bullet: { code: '25C6', color: accentHex },
            fontFace,
            fontSize: closingPt,
            color: useLightCoverText ? 'FFFFFF' : textHex,
            breakLine: true,
            paraSpaceAfter: 12,
            align: isArabic ? 'right' : 'left',
            rtlMode: isArabic,
            lang: pptxLang
          }
        })
      );

      slide.addText(items, { x: 0.9, y: 1.75, w: 8.2, h: 2.9, valign: 'top', rtlMode: isArabic, lang: pptxLang });
    } else {
      slide.background = artworkBgDataUrl ? { data: artworkBgDataUrl } : { color: bgHex };

      if (!hasArtwork) {
        slide.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 10, h: 0.92, fill: { color: primaryHex } });
      }
      slide.addShape(pptx.ShapeType.rect, {
        x: hasArtwork ? 1.05 : 0,
        y: hasArtwork ? 1.52 : 0.92,
        w: hasArtwork ? 7.9 : 10,
        h: 0.04,
        fill: { color: accentHex }
      });

      slide.addText(slideData.title, {
        x: 1.05,
        y: hasArtwork ? 0.88 : 0.14,
        w: 7.9,
        h: 0.6,
        // Long titles ("… (MVP مقابل المرحلة الثانية) (تابع)") wrapped to two
        // lines in a one-line band; size them to the band instead.
        fontFace,
        fontSize: fitFontSize([slideData.title], { widthIn: 7.9, heightIn: 0.5, maxPt: headingPreset.pptxPt, minPt: 11, insetIn: 0.2, paraSpacePt: 0 }),
        bold: true,
        color: hasArtwork ? (theme.isDarkSlide ? 'FFFFFF' : primaryHex) : 'FFFFFF',
        align: 'center',
        valign: 'middle',
        fit: 'shrink',
        rtlMode: isArabic,
        lang: pptxLang
      });

      if (layout === 'KPI' && slideData.kpis?.length > 0) {
        const count = Math.min(3, slideData.kpis.length);
        const gap = 0.28;
        const totalW = 8.3;
        const cardW = (totalW - gap * (count - 1)) / count;
        slideData.kpis.slice(0, 3).forEach((kpi, kIdx) => {
          const x = 0.85 + kIdx * (cardW + gap);
          slide.addShape(pptx.ShapeType.roundRect, {
            x,
            y: 1.55,
            w: cardW,
            h: 3.1,
            fill: { color: surfaceHex, transparency: surfaceTrans },
            line: { color: borderHex, pt: 1.2 }
          });
          slide.addShape(pptx.ShapeType.rect, { x, y: 1.55, w: cardW, h: 0.09, fill: { color: accentHex } });
          slide.addText(kpi.metric, {
            x: x + 0.14,
            y: 1.82,
            w: cardW - 0.28,
            h: 0.95,
            fontFace,
            fontSize: 28,
            bold: true,
            color: theme.isDarkSlide ? accentHex : primaryHex,
            align: 'center',
            valign: 'middle',
            fit: 'shrink',
            rtlMode: isArabic,
            lang: pptxLang
          });
          slide.addText(kpi.label, {
            x: x + 0.16,
            y: 2.88,
            w: cardW - 0.32,
            h: 1.6,
            fontFace,
            fontSize: fitFontSize([kpi.label], {
              widthIn: cardW - 0.32,
              heightIn: 1.45,
              maxPt: bodyPreset.pptxPt - 2,
              insetIn: 0.25
            }),
            color: mutedHex,
            align: 'center',
            valign: 'top',
            fit: 'shrink',
            rtlMode: isArabic,
            lang: pptxLang
          });
        });
      } else if (layout === 'TWO_COL' && slideData.columns?.length >= 2) {
        slideData.columns.slice(0, 2).forEach((col, cIdx) => {
          const x = cIdx === 0 ? (isArabic ? 5.12 : 0.85) : (isArabic ? 0.85 : 5.12);
          slide.addShape(pptx.ShapeType.roundRect, {
            x,
            y: 1.48,
            w: 4.03,
            h: 3.4,
            fill: { color: surfaceHex, transparency: surfaceTrans },
            line: { color: borderHex, pt: 1 }
          });
          slide.addText(col.heading, {
            x: x + 0.2,
            y: 1.62,
            w: 3.63,
            h: 0.48,
            fontFace,
            fontSize: bodyPreset.pptxPt + 1,
            bold: true,
            color: theme.isDarkSlide ? accentHex : primaryHex,
            align: isArabic ? 'right' : 'left',
            fit: 'shrink',
            rtlMode: isArabic,
            lang: pptxLang
          });
          const colPt = fitFontSize(col.items, {
            widthIn: 3.63,
            heightIn: 2.45,
            maxPt: Math.max(12, bodyPreset.pptxPt - 2),
            paraSpacePt: 6,
            insetIn: 0.6
          });
          const colBullets = col.items.map((item) => ({
            text: item,
            options: {
              bullet: { code: '25C6', color: accentHex },
              fontFace,
              fontSize: colPt,
              color: textHex,
              breakLine: true,
              paraSpaceAfter: 6,
              align: isArabic ? 'right' : 'left',
              rtlMode: isArabic,
              lang: pptxLang
            }
          }));
          slide.addText(colBullets, {
            x: x + 0.2,
            y: 2.16,
            w: 3.63,
            h: 2.6,
            valign: 'top',
            fit: 'shrink',
            margin: [4, 6, 4, 6],
            rtlMode: isArabic,
            lang: pptxLang
          });
        });
      } else if (layout === 'TIMELINE' && slideData.bullets?.length > 0) {
        const steps = slideData.bullets.slice(0, 4);
        const gap = 0.2;
        const totalW = 8.3;
        const cardW = (totalW - gap * (steps.length - 1)) / steps.length;
        // One size for every card, small enough for the longest step.
        const stepPt = Math.min(
          ...steps.map((t) =>
            fitFontSize([t], { widthIn: cardW - 0.28, heightIn: 1.85, maxPt: Math.max(12, bodyPreset.pptxPt - 2), insetIn: 0.3 })
          )
        );
        steps.forEach((stepText, sIdx) => {
          const posIdx = isArabic ? steps.length - 1 - sIdx : sIdx;
          const x = 0.85 + posIdx * (cardW + gap);
          slide.addShape(pptx.ShapeType.roundRect, {
            x,
            y: 1.78,
            w: cardW,
            h: 2.9,
            fill: { color: surfaceHex, transparency: surfaceTrans },
            line: { color: borderHex, pt: 1 }
          });
          slide.addShape(pptx.ShapeType.ellipse, {
            x: x + cardW / 2 - 0.24,
            y: 1.94,
            w: 0.48,
            h: 0.48,
            fill: { color: accentHex }
          });
          slide.addText(String(sIdx + 1), {
            x: x + cardW / 2 - 0.24,
            y: 1.94,
            w: 0.48,
            h: 0.48,
            fontFace,
            fontSize: 14,
            bold: true,
            color: '0B1B3B',
            align: 'center',
            valign: 'middle'
          });
          slide.addText(stepText, {
            x: x + 0.14,
            y: 2.52,
            w: cardW - 0.28,
            h: 2.02,
            fontFace,
            fontSize: stepPt,
            color: textHex,
            align: 'center',
            valign: 'middle',
            fit: 'shrink',
            margin: [4, 6, 4, 6],
            rtlMode: isArabic,
            lang: pptxLang
          });
        });
      } else if (layout === 'TABLE' && slideData.table) {
        const tableRows = [
          slideData.table.headers.map((h) => ({
            text: h,
            options: {
              bold: true,
              color: 'FFFFFF',
              fill: { color: primaryHex },
              fontFace,
              fontSize: tableFontPt,
              align: isArabic ? 'right' : 'left',
              rtlMode: isArabic,
              lang: pptxLang
            }
          })),
          ...slideData.table.rows.map((r, rIdx) =>
            slideData.table.headers.map((_, cIdx) => ({
              text: r[cIdx] || '',
              options: {
                color: textHex,
                fill: { color: rIdx % 2 === 0 ? bgHex : surfaceHex },
                fontFace,
                fontSize: tableFontPt,
                align: isArabic ? 'right' : 'left',
                rtlMode: isArabic,
                lang: pptxLang
              }
            }))
          )
        ];
        slide.addTable(tableRows, {
          x: 0.85,
          y: 1.5,
          w: 8.3,
          border: { pt: 0.75, color: borderHex }
        });
      } else if (layout === 'QUOTE') {
        slide.addShape(pptx.ShapeType.roundRect, {
          x: 0.95,
          y: 1.75,
          w: 8.1,
          h: 2.75,
          fill: { color: accentSoftHex, transparency: accentSoftTrans },
          line: { color: accentHex, pt: 1.8 }
        });
        const quoteText = slideData.subtitle || slideData.bullets[0] || slideData.title;
        // Verses (﴿ ﴾) and hadith/quotes already in « » or “ ” carry their own
        // marks; wrapping them again read “ «…» ”.
        const hasOwnMarks = /^[﴿«“"]/.test(quoteText.trim());
        slide.addText(hasOwnMarks ? quoteText : `“ ${quoteText} ”`, {
          x: 1.25,
          y: 1.98,
          w: 7.5,
          h: 2.3,
          fontFace,
          fontSize: headingPreset.pptxPt - 2,
          bold: true,
          color: textHex,
          align: 'center',
          valign: 'middle',
          fit: 'shrink',
          rtlMode: isArabic,
          lang: pptxLang
        });
      } else {
        const itemsList = slideData.bullets.length ? slideData.bullets : [slideData.subtitle || ''];
        const autoBoost = itemsList.length <= 3 ? 3 : itemsList.length === 4 ? 1 : 0;
        slide.addShape(pptx.ShapeType.roundRect, {
          x: 1.05,
          y: 1.72,
          w: 7.9,
          h: 3.0,
          fill: { color: surfaceHex, transparency: surfaceTrans },
          line: { color: borderHex, pt: 1 }
        });

        // Lines always align at the start so bullets stack neatly. "Centered"
        // narrows the box to the longest line and centers the box instead.
        const bulletAlign = isArabic ? 'right' : 'left';
        const isCenteredBlock = (designConfig?.slideAlign || 'center') === 'center';
        // Geometry of the bullet box as written below: margins 6/10pt and the
        // 0.375in bullet indent leave 7.4 − 0.6in of text width.
        const bulletFontSize = fitFontSize(itemsList, {
          widthIn: 7.4,
          insetIn: 0.6,
          heightIn: 2.5, // 2.75 box less its top and bottom margins
          maxPt: Math.max(14, bodyPreset.pptxPt + autoBoost)
        });
        const bulletBoxW = isCenteredBlock ? blockWidthFor(itemsList, bulletFontSize, 7.4) : 7.4;
        const bulletBoxX = 1.3 + (7.4 - bulletBoxW) / 2;
        // An all-English paragraph (an image prompt in an Arabic deck) is laid
        // out left-to-right, or its punctuation and numbers get scrambled.
        const bulletObjects = itemsList.map((b) => {
          const rtl = isArabic && hasArabic(b);
          return {
            text: b,
            options: {
              bullet: { code: '25C6', color: accentHex },
              fontFace,
              fontSize: bulletFontSize,
              color: textHex,
              breakLine: true,
              paraSpaceAfter: 12,
              align: rtl ? bulletAlign : 'left',
              rtlMode: rtl,
              lang: rtl ? pptxLang : 'en-US'
            }
          };
        });

        slide.addText(bulletObjects, {
          x: bulletBoxX,
          y: 1.85,
          w: bulletBoxW,
          h: 2.75,
          valign: 'middle',
          fit: 'shrink',
          margin: [6, 10, 6, 10],
          rtlMode: isArabic,
          lang: pptxLang
        });
      }

      slide.addText(slideFooter(idx + 1, slides.length, isArabic), {
        x: 0.6,
        y: 5.18,
        w: 8.8,
        h: 0.3,
        fontFace,
        fontSize: 10,
        color: mutedHex,
        align: isArabic ? 'left' : 'right',
        rtlMode: isArabic,
        lang: pptxLang
      });
    }

    if (slideData.notes) {
      slide.addNotes(slideData.notes);
    }
  });

  const fileName = `${sanitizeFilename(slides[0]?.title)}.pptx`;
  const blob = await pptx.write({ outputType: 'blob' });
  return { blob, fileName };
}

export async function exportToPptx(slides, options) {
  const { blob, fileName } = await buildPptxBlob(slides, options);
  triggerDownload(blob, fileName);
  return { blob, fileName };
}

// One landscape page per slide, each page sized to the slide's own aspect so
// nothing is cropped or stretched. The viewer returns to the slide it was on.
export async function exportSlidesToPdf({ control, getElement, title }) {
  const startIdx = control.current;
  let pdf = null;
  try {
    for (let i = 0; i < control.count; i++) {
      await control.show(i);
      const canvas = await html2canvas(getElement(), {
        scale: 2,
        useCORS: true,
        backgroundColor: '#FFFFFF',
        logging: false
      });
      const pageW = 297; // A4 landscape width in mm
      const pageH = (canvas.height * pageW) / canvas.width;
      if (!pdf) {
        pdf = new jsPDF({ orientation: 'l', unit: 'mm', format: [pageW, pageH] });
      } else {
        pdf.addPage([pageW, pageH], 'l');
      }
      pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, pageW, pageH, undefined, 'FAST');
    }
  } finally {
    await control.show(startIdx);
  }
  if (pdf) pdf.save(`${sanitizeFilename(title)}.pdf`);
}

export async function exportToPdf(element, title) {
  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    backgroundColor: '#FFFFFF',
    logging: false
  });

  const imgData = canvas.toDataURL('image/png');
  const pdf = new jsPDF('p', 'mm', 'a4');
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 8;
  const printableWidth = pageWidth - margin * 2;
  const imgHeight = (canvas.height * printableWidth) / canvas.width;

  let heightLeft = imgHeight;
  let position = margin;

  pdf.addImage(imgData, 'PNG', margin, position, printableWidth, imgHeight, undefined, 'FAST');
  heightLeft -= pageHeight - margin * 2;

  while (heightLeft > 5) {
    position = heightLeft - imgHeight + margin;
    pdf.addPage();
    pdf.addImage(imgData, 'PNG', margin, position, printableWidth, imgHeight, undefined, 'FAST');
    heightLeft -= pageHeight - margin * 2;
  }

  pdf.save(`${sanitizeFilename(title)}.pdf`);
}

export async function exportToPng(element, title) {
  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    backgroundColor: '#FFFFFF',
    logging: false
  });

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error('Failed to render PNG'));
        return;
      }
      triggerDownload(blob, `${sanitizeFilename(title)}.png`);
      resolve();
    }, 'image/png');
  });
}

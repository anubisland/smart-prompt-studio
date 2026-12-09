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
import { parseInlineTokens, stripMarkdown } from './markdownParser';
import { getThemeById, SIZE_PRESETS } from '../skills/themeLibrary';
import { renderBackdropPngDataUrl } from '../skills/backdropRenderer';

function hexNoHash(hex, fallback = '0B1B3B') {
  return (hex || fallback).replace('#', '').toUpperCase();
}

function sanitizeFilename(name, fallback = 'smart-prompt-bridge') {
  const cleaned = (name || fallback)
    .replace(/[\\/:*?"<>|]/g, '')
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
  const font = baseOptions.font || (isArabic ? 'Cairo' : 'Calibri');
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

export async function exportToDocx(parsed, { workflowTitle, designConfig }) {
  const theme = getThemeById(designConfig?.themeId);
  const c = theme.colors;
  const headingPreset =
    SIZE_PRESETS.heading.find((s) => s.id === designConfig?.headingSize) || SIZE_PRESETS.heading[1];
  const bodyPreset =
    SIZE_PRESETS.body.find((s) => s.id === designConfig?.bodySize) || SIZE_PRESETS.body[1];

  const isArabic = parsed.isArabic;
  const align = isArabic ? AlignmentType.RIGHT : AlignmentType.LEFT;
  const font = designConfig?.font || (isArabic ? 'Cairo' : 'Calibri');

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
                      text: `ANUBISLAND • ${workflowTitle}`,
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
                text: '◆  ',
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
                text: `${idx + 1}.  `,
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
          text: 'Anubisland • جسر البرومبت الذكي | Smart Prompt Bridge',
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
  triggerDownload(blob, `${sanitizeFilename(parsed.title)}.docx`);
}

export async function exportToPptx(slides, { workflowTitle, designConfig }) {
  const theme = getThemeById(designConfig?.themeId);
  const c = theme.colors;
  const headingPreset =
    SIZE_PRESETS.heading.find((s) => s.id === designConfig?.headingSize) || SIZE_PRESETS.heading[1];
  const bodyPreset =
    SIZE_PRESETS.body.find((s) => s.id === designConfig?.bodySize) || SIZE_PRESETS.body[1];

  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_16x9';
  pptx.author = 'Anubisland — Smart Prompt Bridge';
  pptx.title = slides[0]?.title || workflowTitle;

  const isArabic = slides[0]?.isArabic ?? true;
  const fontFace = designConfig?.font || (isArabic ? 'Cairo' : 'Calibri');

  const primaryHex = hexNoHash(c.primary, '0B1B3B');
  const accentHex = hexNoHash(c.accent, 'D4AF37');
  const bgHex = hexNoHash(c.bg, 'FFFFFF');
  const surfaceHex = hexNoHash(c.surface, 'F8FAFC');
  const textHex = hexNoHash(c.text, '1E293B');
  const mutedHex = hexNoHash(c.muted, '64748B');
  const borderHex = hexNoHash(c.border, 'CBD5E1');
  const accentSoftHex = hexNoHash(c.accentSoft, 'FDF7E7');

  // Pre-render high-res scenic/heritage PNG backdrops (Islamic 8-point star, Pharaonic Pyramids, Pitch Glow, Blueprint...)
  const [coverBgPng, contentBgPng] = await Promise.all([
    renderBackdropPngDataUrl(theme, { isCover: true }),
    renderBackdropPngDataUrl(theme, { isCover: false })
  ]);

  slides.forEach((slideData, idx) => {
    const slide = pptx.addSlide();
    const layout = slideData.layout || (idx === 0 ? 'COVER' : 'BULLETS');

    if (layout === 'COVER' || (idx === 0 && slideData.isCover)) {
      slide.background = coverBgPng ? { data: coverBgPng } : { color: primaryHex };

      slide.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 10, h: 0.14, fill: { color: accentHex } });
      slide.addShape(pptx.ShapeType.rect, { x: 0.6, y: 4.92, w: 8.8, h: 0.03, fill: { color: accentHex } });

      slide.addText(`ANUBISLAND • ${workflowTitle}`, {
        x: 0.7,
        y: 0.75,
        w: 8.6,
        h: 0.45,
        fontFace,
        fontSize: 13,
        bold: true,
        color: accentHex,
        align: isArabic ? 'right' : 'left',
        rtlMode: isArabic
      });

      slide.addText(slideData.title, {
        x: 0.7,
        y: 1.5,
        w: 8.6,
        h: 1.75,
        fontFace,
        fontSize: headingPreset.pptxPt + 9,
        bold: true,
        color: 'FFFFFF',
        align: isArabic ? 'right' : 'left',
        valign: 'middle',
        rtlMode: isArabic
      });

      if (slideData.subtitle || slideData.bullets[0]) {
        slide.addText(slideData.subtitle || slideData.bullets[0], {
          x: 0.7,
          y: 3.35,
          w: 8.6,
          h: 1.0,
          fontFace,
          fontSize: bodyPreset.pptxPt + 2,
          color: 'E2E8F0',
          align: isArabic ? 'right' : 'left',
          rtlMode: isArabic
        });
      }

      slide.addText('Smart Prompt Bridge | جسر البرومبت الذكي', {
        x: 0.7,
        y: 5.05,
        w: 8.6,
        h: 0.35,
        fontFace,
        fontSize: 11,
        color: 'CBD5E1',
        align: isArabic ? 'right' : 'left',
        rtlMode: isArabic
      });
    } else if (layout === 'CLOSING') {
      slide.background = coverBgPng ? { data: coverBgPng } : { color: primaryHex };
      slide.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 10, h: 0.12, fill: { color: accentHex } });

      slide.addText(slideData.title, {
        x: 0.7,
        y: 0.6,
        w: 8.6,
        h: 0.9,
        fontFace,
        fontSize: headingPreset.pptxPt + 4,
        bold: true,
        color: accentHex,
        align: isArabic ? 'right' : 'left',
        rtlMode: isArabic
      });

      const items = (slideData.bullets.length ? slideData.bullets : [slideData.subtitle || '']).map(
        (b) => ({
          text: b,
          options: {
            bullet: { code: '25C6', color: accentHex },
            fontFace,
            fontSize: bodyPreset.pptxPt + 1,
            color: 'FFFFFF',
            breakLine: true,
            paraSpaceAfter: 12,
            align: isArabic ? 'right' : 'left',
            rtlMode: isArabic
          }
        })
      );

      slide.addText(items, { x: 0.7, y: 1.75, w: 8.6, h: 3.0, valign: 'top', rtlMode: isArabic });
    } else {
      slide.background = contentBgPng ? { data: contentBgPng } : { color: bgHex };

      // Header band (subtle semi-transparent or inset so full heritage frame stays visible!)
      const isHeritage =
        theme.frameStyle === 'islamic-star' ||
        theme.frameStyle === 'islamic-arabesque' ||
        theme.frameStyle === 'pharaonic-papyrus' ||
        theme.frameStyle === 'pharaonic-temple';
      const isMinimal = theme.frameStyle === 'minimal-top';

      if (!isMinimal) {
        slide.addShape(pptx.ShapeType.rect, {
          x: isHeritage ? 0.45 : 0,
          y: isHeritage ? 0.36 : 0,
          w: isHeritage ? 9.1 : 10,
          h: 0.92,
          fill: { color: primaryHex, transparency: isHeritage ? 8 : 0 }
        });
      }
      slide.addShape(pptx.ShapeType.rect, {
        x: isHeritage ? 0.45 : 0,
        y: isHeritage ? 1.28 : 0.92,
        w: isHeritage ? 9.1 : 10,
        h: 0.05,
        fill: { color: accentHex }
      });

      slide.addText(slideData.title, {
        x: 0.65,
        y: isHeritage ? 0.42 : 0.14,
        w: 8.7,
        h: 0.72,
        fontFace,
        fontSize: headingPreset.pptxPt,
        bold: true,
        color: isMinimal ? primaryHex : 'FFFFFF',
        align: isArabic ? 'right' : 'left',
        valign: 'middle',
        rtlMode: isArabic
      });

      if (layout === 'KPI' && slideData.kpis?.length > 0) {
        const count = Math.min(3, slideData.kpis.length);
        const gap = 0.3;
        const totalW = 8.8;
        const cardW = (totalW - gap * (count - 1)) / count;
        slideData.kpis.slice(0, 3).forEach((kpi, kIdx) => {
          const x = 0.6 + kIdx * (cardW + gap);
          slide.addShape(pptx.ShapeType.roundRect, {
            x,
            y: 1.65,
            w: cardW,
            h: 2.95,
            fill: { color: surfaceHex },
            line: { color: borderHex, pt: 1.2 }
          });
          slide.addShape(pptx.ShapeType.rect, { x, y: 1.65, w: cardW, h: 0.1, fill: { color: accentHex } });
          slide.addText(kpi.metric, {
            x: x + 0.15,
            y: 2.0,
            w: cardW - 0.3,
            h: 1.0,
            fontFace,
            fontSize: 30,
            bold: true,
            color: theme.isDarkSlide ? accentHex : primaryHex,
            align: 'center',
            valign: 'middle',
            rtlMode: isArabic
          });
          slide.addText(kpi.label, {
            x: x + 0.18,
            y: 3.1,
            w: cardW - 0.36,
            h: 1.25,
            fontFace,
            fontSize: bodyPreset.pptxPt - 1,
            color: mutedHex,
            align: 'center',
            valign: 'top',
            rtlMode: isArabic
          });
        });
      } else if (layout === 'TWO_COL' && slideData.columns?.length >= 2) {
        slideData.columns.slice(0, 2).forEach((col, cIdx) => {
          const x = cIdx === 0 ? (isArabic ? 5.15 : 0.55) : (isArabic ? 0.55 : 5.15);
          slide.addShape(pptx.ShapeType.roundRect, {
            x,
            y: 1.5,
            w: 4.3,
            h: 3.45,
            fill: { color: surfaceHex },
            line: { color: borderHex, pt: 1 }
          });
          slide.addText(col.heading, {
            x: x + 0.25,
            y: 1.68,
            w: 3.8,
            h: 0.5,
            fontFace,
            fontSize: bodyPreset.pptxPt + 2,
            bold: true,
            color: theme.isDarkSlide ? accentHex : primaryHex,
            align: isArabic ? 'right' : 'left',
            rtlMode: isArabic
          });
          const colBullets = col.items.map((item) => ({
            text: item,
            options: {
              bullet: { code: '25C6', color: accentHex },
              fontFace,
              fontSize: bodyPreset.pptxPt - 1,
              color: textHex,
              breakLine: true,
              paraSpaceAfter: 8,
              align: isArabic ? 'right' : 'left',
              rtlMode: isArabic
            }
          }));
          slide.addText(colBullets, {
            x: x + 0.25,
            y: 2.28,
            w: 3.8,
            h: 2.5,
            valign: 'top',
            rtlMode: isArabic
          });
        });
      } else if (layout === 'TIMELINE' && slideData.bullets?.length > 0) {
        const steps = slideData.bullets.slice(0, 4);
        const gap = 0.22;
        const totalW = 8.9;
        const cardW = (totalW - gap * (steps.length - 1)) / steps.length;
        steps.forEach((stepText, sIdx) => {
          const posIdx = isArabic ? steps.length - 1 - sIdx : sIdx;
          const x = 0.55 + posIdx * (cardW + gap);
          slide.addShape(pptx.ShapeType.roundRect, {
            x,
            y: 1.75,
            w: cardW,
            h: 3.05,
            fill: { color: surfaceHex },
            line: { color: borderHex, pt: 1 }
          });
          slide.addShape(pptx.ShapeType.ellipse, {
            x: x + cardW / 2 - 0.28,
            y: 1.48,
            w: 0.56,
            h: 0.56,
            fill: { color: accentHex }
          });
          slide.addText(String(sIdx + 1), {
            x: x + cardW / 2 - 0.28,
            y: 1.48,
            w: 0.56,
            h: 0.56,
            fontFace,
            fontSize: 15,
            bold: true,
            color: '0B1B3B',
            align: 'center',
            valign: 'middle'
          });
          slide.addText(stepText, {
            x: x + 0.16,
            y: 2.2,
            w: cardW - 0.32,
            h: 2.4,
            fontFace,
            fontSize: bodyPreset.pptxPt - 2,
            color: textHex,
            align: isArabic ? 'right' : 'left',
            valign: 'top',
            rtlMode: isArabic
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
              fontSize: bodyPreset.pptxPt - 2,
              align: isArabic ? 'right' : 'left'
            }
          })),
          ...slideData.table.rows.map((r, rIdx) =>
            slideData.table.headers.map((_, cIdx) => ({
              text: r[cIdx] || '',
              options: {
                color: textHex,
                fill: { color: rIdx % 2 === 0 ? bgHex : surfaceHex },
                fontFace,
                fontSize: bodyPreset.pptxPt - 2,
                align: isArabic ? 'right' : 'left'
              }
            }))
          )
        ];
        slide.addTable(tableRows, {
          x: 0.55,
          y: 1.55,
          w: 8.9,
          border: { pt: 0.75, color: borderHex }
        });
      } else if (layout === 'QUOTE') {
        slide.addShape(pptx.ShapeType.roundRect, {
          x: 0.85,
          y: 1.85,
          w: 8.3,
          h: 2.6,
          fill: { color: accentSoftHex },
          line: { color: accentHex, pt: 1.8 }
        });
        slide.addText(`“ ${slideData.subtitle || slideData.bullets[0] || slideData.title} ”`, {
          x: 1.2,
          y: 2.1,
          w: 7.6,
          h: 2.1,
          fontFace,
          fontSize: headingPreset.pptxPt - 1,
          bold: true,
          color: textHex,
          align: 'center',
          valign: 'middle',
          rtlMode: isArabic
        });
      } else {
        slide.addShape(pptx.ShapeType.roundRect, {
          x: 0.55,
          y: 1.48,
          w: 8.9,
          h: 3.52,
          fill: { color: surfaceHex, transparency: 18 },
          line: { color: borderHex, pt: 1 }
        });

        const bulletObjects = (
          slideData.bullets.length ? slideData.bullets : [slideData.subtitle || '']
        ).map((b) => ({
          text: b,
          options: {
            bullet: { code: '25C6', color: accentHex },
            fontFace,
            fontSize: bodyPreset.pptxPt,
            color: textHex,
            breakLine: true,
            paraSpaceAfter: 10,
            align: isArabic ? 'right' : 'left',
            rtlMode: isArabic
          }
        }));

        slide.addText(bulletObjects, {
          x: 0.85,
          y: 1.7,
          w: 8.3,
          h: 3.1,
          valign: 'top',
          rtlMode: isArabic
        });
      }

      slide.addText(`${idx + 1} / ${slides.length}  •  Anubisland Smart Prompt Bridge`, {
        x: 0.6,
        y: 5.18,
        w: 8.8,
        h: 0.3,
        fontFace,
        fontSize: 10,
        color: mutedHex,
        align: isArabic ? 'left' : 'right'
      });
    }

    if (slideData.notes) {
      slide.addNotes(slideData.notes);
    }
  });

  await pptx.writeFile({ fileName: `${sanitizeFilename(slides[0]?.title)}.pptx` });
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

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

function sanitizeFilename(name, fallback = 'smart-prompt-studio') {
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
  const font = isArabic ? 'Cairo' : 'Calibri';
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

export async function exportToDocx(parsed, { workflowTitle }) {
  const isArabic = parsed.isArabic;
  const align = isArabic ? AlignmentType.RIGHT : AlignmentType.LEFT;
  const font = isArabic ? 'Cairo' : 'Calibri';

  const children = [];

  // Luxury Navy & Gold Header Banner
  children.push(
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      visuallyRightToLeft: isArabic,
      rows: [
        new TableRow({
          children: [
            new TableCell({
              shading: { fill: '0B1B3B', type: ShadingType.CLEAR, color: 'auto' },
              margins: { top: 240, bottom: 240, left: 300, right: 300 },
              borders: {
                bottom: { style: BorderStyle.SINGLE, size: 18, color: 'D4AF37' },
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
                      color: 'E8C96B',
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
                      size: 36,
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
                            size: 22,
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
                  bottom: { style: BorderStyle.SINGLE, size: 6, color: 'E8C96B' }
                }
              : undefined,
          children: [
            new TextRun({
              text: block.text,
              font,
              bold: true,
              size: block.level <= 2 ? 28 : 25,
              color: '0B1B3B',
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
          children: makeDocxRuns(block.text, isArabic)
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
                size: 20,
                color: 'C99A2E',
                rightToLeft: isArabic
              }),
              ...makeDocxRuns(item, isArabic)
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
                size: 24,
                color: '0B1B3B',
                rightToLeft: isArabic
              }),
              ...makeDocxRuns(item, isArabic)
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
          shading: { fill: 'FDF7E7', type: ShadingType.CLEAR, color: 'auto' },
          border: isArabic
            ? { right: { style: BorderStyle.SINGLE, size: 18, color: 'D4AF37' } }
            : { left: { style: BorderStyle.SINGLE, size: 18, color: 'D4AF37' } },
          indent: { left: 220, right: 220 },
          children: makeDocxRuns(block.text, isArabic, { color: '0B1B3B', bold: true })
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
              shading: { fill: '0B1B3B', type: ShadingType.CLEAR, color: 'auto' },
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
                      size: 22,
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
                      children: makeDocxRuns(r[cIdx] || '', isArabic, { size: 22 })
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

  // Footer signature
  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      bidirectional: isArabic,
      spacing: { before: 320 },
      border: { top: { style: BorderStyle.SINGLE, size: 6, color: 'E2E8F0' } },
      children: [
        new TextRun({
          text: 'Anubisland • جسر البرومبت الذكي | Smart Prompt Studio',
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

export async function exportToPptx(slides, { workflowTitle }) {
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_16x9';
  pptx.author = 'Anubisland — Smart Prompt Studio';
  pptx.title = slides[0]?.title || workflowTitle;

  const isArabic = slides[0]?.isArabic ?? true;
  const fontFace = isArabic ? 'Cairo' : 'Calibri';

  slides.forEach((slideData, idx) => {
    const slide = pptx.addSlide();

    if (idx === 0) {
      // Luxury Royal Navy Cover Slide
      slide.background = { color: '0B1B3B' };

      // Gold top & bottom accent strips
      slide.addShape(pptx.ShapeType.rect, {
        x: 0,
        y: 0,
        w: 10,
        h: 0.12,
        fill: { color: 'D4AF37' }
      });
      slide.addShape(pptx.ShapeType.rect, {
        x: 0.6,
        y: 4.95,
        w: 8.8,
        h: 0.03,
        fill: { color: 'D4AF37' }
      });

      slide.addText(`ANUBISLAND • ${workflowTitle}`, {
        x: 0.7,
        y: 0.75,
        w: 8.6,
        h: 0.45,
        fontFace,
        fontSize: 13,
        bold: true,
        color: 'E8C96B',
        align: isArabic ? 'right' : 'left',
        rtlMode: isArabic
      });

      slide.addText(slideData.title, {
        x: 0.7,
        y: 1.55,
        w: 8.6,
        h: 1.7,
        fontFace,
        fontSize: 34,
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
          fontSize: 18,
          color: 'D6E4FF',
          align: isArabic ? 'right' : 'left',
          rtlMode: isArabic
        });
      }

      slide.addText('Smart Prompt Studio | جسر البرومبت الذكي', {
        x: 0.7,
        y: 5.08,
        w: 8.6,
        h: 0.35,
        fontFace,
        fontSize: 11,
        color: '94A3B8',
        align: isArabic ? 'right' : 'left',
        rtlMode: isArabic
      });
    } else {
      // Clean Executive Content Slide
      slide.background = { color: 'F8FAFC' };

      // Navy Header Band
      slide.addShape(pptx.ShapeType.rect, {
        x: 0,
        y: 0,
        w: 10,
        h: 1.15,
        fill: { color: '0B1B3B' }
      });
      // Gold Accent Line
      slide.addShape(pptx.ShapeType.rect, {
        x: 0,
        y: 1.15,
        w: 10,
        h: 0.06,
        fill: { color: 'D4AF37' }
      });

      slide.addText(slideData.title, {
        x: 0.65,
        y: 0.22,
        w: 8.7,
        h: 0.75,
        fontFace,
        fontSize: 24,
        bold: true,
        color: 'FFFFFF',
        align: isArabic ? 'right' : 'left',
        valign: 'middle',
        rtlMode: isArabic
      });

      // Content card background
      slide.addShape(pptx.ShapeType.roundRect, {
        x: 0.55,
        y: 1.5,
        w: 8.9,
        h: 3.55,
        fill: { color: 'FFFFFF' },
        line: { color: 'E2E8F0', pt: 1 }
      });

      const bulletObjects = (slideData.bullets.length ? slideData.bullets : [slideData.subtitle || '']).map(
        (b) => ({
          text: b,
          options: {
            bullet: { code: '25C6', color: 'D4AF37' },
            fontFace,
            fontSize: 16,
            color: '1E293B',
            breakLine: true,
            paraSpaceAfter: 10,
            align: isArabic ? 'right' : 'left',
            rtlMode: isArabic
          }
        })
      );

      slide.addText(bulletObjects, {
        x: 0.85,
        y: 1.72,
        w: 8.3,
        h: 3.1,
        valign: 'top',
        rtlMode: isArabic
      });

      // Footer
      slide.addText(`${idx + 1} / ${slides.length}  •  Anubisland Smart Prompt Studio`, {
        x: 0.6,
        y: 5.2,
        w: 8.8,
        h: 0.3,
        fontFace,
        fontSize: 10,
        color: '64748B',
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

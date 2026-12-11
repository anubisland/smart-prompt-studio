// Tables in AI replies (financial estimates, SWOT, timetables) often have 8–12
// rows; on one slide they ran past the bottom into the footer. A long table is
// split across continuation slides, and columns empty in every row (left by
// ragged Markdown) are dropped.
import { textHeightPt } from './pptxTextFit';

// Calibrated against tables rendered in PowerPoint (Arial, Arabic and Latin):
// a cell line holds more characters than a bullet line at the same size.
const TABLE_CHAR_EM = 0.42;
const LINE_HEIGHT = 1.2;
const CELL_PAD_PT = 7; // cell margins top + bottom

function cellHeightPt(text, fontPt, widthIn) {
  const perLine = Math.max(6, Math.floor((widthIn * 72) / (fontPt * TABLE_CHAR_EM)));
  const lines = String(text || ' ')
    .split('\n')
    .reduce((n, part) => n + Math.max(1, Math.ceil(part.length / perLine)), 0);
  return lines * fontPt * LINE_HEIGHT;
}

export function trimEmptyColumns(table) {
  const keep = table.headers.map((h, c) => Boolean(h) || table.rows.some((r) => r[c]));
  if (keep.every(Boolean)) return table;
  return {
    headers: table.headers.filter((_, c) => keep[c]),
    rows: table.rows.map((r) => r.filter((_, c) => keep[c]))
  };
}

function rowHeightPt(cells, fontPt, colWidthIn) {
  const tallest = Math.max(1, ...cells.map((t) => cellHeightPt(t, fontPt, colWidthIn - 0.15)));
  return tallest + CELL_PAD_PT;
}

// Splits rows into pages that each fit maxHeightIn (header repeated per page).
export function paginateTable(table, { widthIn, maxHeightIn, fontPt }) {
  const colW = widthIn / Math.max(1, table.headers.length);
  const budget = maxHeightIn * 72 - rowHeightPt(table.headers, fontPt, colW);
  const pages = [];
  let current = [];
  let used = 0;
  for (const row of table.rows) {
    const h = rowHeightPt(row, fontPt, colW);
    if (current.length && used + h > budget) {
      pages.push(current);
      current = [];
      used = 0;
    }
    current.push(row);
    used += h;
  }
  if (current.length || !pages.length) pages.push(current);
  return pages.map((rows) => ({ headers: table.headers, rows }));
}

// Expands TABLE slides into as many slides as their tables and rows need;
// each separate table under one heading gets its own slide(s).
export function paginateTableSlides(slides, geometry, continuedLabel) {
  return slides.flatMap((s) => {
    if (s.layout !== 'TABLE' || !s.table) return [s];
    const tables = [s.table, ...(s.extraTables || [])];
    const pages = tables.flatMap((t) => paginateTable(trimEmptyColumns(t), geometry));
    return pages.map((table, i) => ({
      ...s,
      table,
      title: i ? `${s.title} ${continuedLabel}` : s.title,
      notes: i ? '' : s.notes
    }));
  });
}

// A two-column slide whose columns cannot fit even at the smallest readable
// size (seven long points per column in a book summary) becomes one bullet
// slide per column, instead of overflowing the frame.
const COL_BOX = { widthIn: 3.63 - 0.45, heightIn: 2.45, minPt: 11, paraSpacePt: 8 };

function columnFits(items) {
  return textHeightPt(items, COL_BOX.minPt, COL_BOX.widthIn, COL_BOX.paraSpacePt) <= COL_BOX.heightIn * 72;
}

export function splitDenseTwoColSlides(slides) {
  return slides.flatMap((s) => {
    if (s.layout !== 'TWO_COL' || (s.columns || []).length < 2) return [s];
    if (s.columns.every((c) => columnFits(c.items || []))) return [s];
    return s.columns.map((col, i) => ({
      ...s,
      layout: 'BULLETS',
      title: col.heading ? `${s.title}: ${col.heading}` : s.title,
      bullets: col.items || [],
      columns: [],
      notes: i ? '' : s.notes
    }));
  });
}

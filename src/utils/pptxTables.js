// Tables in AI replies (financial estimates, SWOT, timetables) often have 8–12
// rows; on one slide they ran past the bottom into the footer. A long table is
// split across continuation slides, and columns empty in every row (left by
// ragged Markdown) are dropped.
import { textHeightPt, visibleLength } from './pptxTextFit';

// Calibrated against tables rendered in PowerPoint (Arial, Arabic and Latin):
// a cell line holds more characters than a bullet line at the same size.
const TABLE_CHAR_EM = 0.42;
const LINE_HEIGHT = 1.2;
const CELL_PAD_PT = 7; // cell margins top + bottom

function cellHeightPt(text, fontPt, widthIn) {
  const perLine = Math.max(6, Math.floor((widthIn * 72) / (fontPt * TABLE_CHAR_EM)));
  const lines = String(text || ' ')
    .split('\n')
    .reduce((n, part) => n + Math.max(1, Math.ceil(visibleLength(part) / perLine)), 0);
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

// "Title (تابع)" never becomes "Title (تابع) (تابع)".
const withContinued = (title, label) => (title.endsWith(label) ? title : `${title} ${label}`);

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
      title: i ? withContinued(s.title, continuedLabel) : s.title,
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
      // A long slide title plus the column heading did not fit the title
      // band; keep the shorter, more specific one in that case.
      title: !col.heading ? s.title : s.title.length > 28 ? col.heading : `${s.title}: ${col.heading}`,
      bullets: col.items || [],
      columns: [],
      notes: i ? '' : s.notes
    }));
  });
}

// Bullet slides whose text cannot fit the bullet box even at the smallest
// readable size (a document's long paragraphs exported as slides) continue
// on "(تابع)" slides instead of overflowing.
// Measured a little tighter than the real box so the exporter's own sizing
// (which can still shrink to 11pt) always has room.
const BULLET_BOX = { widthIn: 7.4 - 0.6, heightIn: 2.25, minPt: 12, paraSpacePt: 12 };
const bulletsFit = (items) =>
  textHeightPt(items, BULLET_BOX.minPt, BULLET_BOX.widthIn, BULLET_BOX.paraSpacePt) <= BULLET_BOX.heightIn * 72;

// One bullet longer than a whole slide (a long paragraph or an English
// image prompt) is cut at sentence ends so it can continue on the next slide.
function splitLongBullet(text) {
  if (bulletsFit([text])) return [text];
  // Sentence ends first; an image prompt is often one comma-separated
  // sentence, so fall back to commas.
  let sentences = text.split(/(?<=[.!?؟؛])\s+/);
  if (sentences.some((t) => !bulletsFit([t]))) sentences = sentences.flatMap((t) => (bulletsFit([t]) ? [t] : t.split(/(?<=[,،])\s+/)));
  const parts = [];
  let current = '';
  for (const sentence of sentences) {
    const next = current ? `${current} ${sentence}` : sentence;
    if (current && !bulletsFit([next])) {
      parts.push(current);
      current = sentence;
    } else {
      current = next;
    }
  }
  if (current) parts.push(current);
  return parts;
}

// Groups that must stay together: a line ending with ":" or "?" (a question
// or a lead-in such as «الخطوات:») belongs with the lines after it, and
// answer options «أ) ب) ج)» / "a) b) c)" stay with their question.
const OPTION = /^\s*(?:[أابجدهـوزحطي]|[a-hA-H])\s*[)\-.]\s/;

function bulletGroups(bullets) {
  const groups = [];
  for (const b of bullets) {
    const last = groups[groups.length - 1];
    const prev = last && last[last.length - 1];
    if (last && (/[:：?؟]\s*$/.test(prev) || (OPTION.test(b) && OPTION.test(prev)))) last.push(b);
    else groups.push([b]);
  }
  // A group too big for one slide is broken up (its lead-in stays first),
  // otherwise keeping it whole overflowed the slide.
  return groups.flatMap((g) => {
    if (bulletsFit(g)) return [g];
    const parts = [];
    let current = [];
    for (const b of g) {
      if (current.length && !bulletsFit([...current, b])) {
        parts.push(current);
        current = [];
      }
      current.push(b);
    }
    if (current.length) parts.push(current);
    return parts;
  });
}

// Fill pages greedily to learn how many are needed, then spread the groups
// evenly over that many pages: no page ends up as a one-line orphan.
function balancedPages(groups) {
  let needed = 1;
  let used = [];
  for (const g of groups) {
    if (used.length && !bulletsFit([...used, ...g])) {
      needed++;
      used = [];
    }
    used.push(...g);
  }
  const weight = (g) => g.reduce((n, b) => n + visibleLength(b), 0);
  const target = groups.reduce((n, g) => n + weight(g), 0) / needed;
  const pages = [];
  let current = [];
  let currentWeight = 0;
  for (const g of groups) {
    const overTarget = pages.length < needed - 1 && current.length && currentWeight + weight(g) / 2 > target;
    if (current.length && (overTarget || !bulletsFit([...current, ...g]))) {
      pages.push(current);
      current = [];
      currentWeight = 0;
    }
    current.push(...g);
    currentWeight += weight(g);
  }
  if (current.length) pages.push(current);
  // A last page holding a single line joins the page before when that still
  // fits the real box (2.5in at 11pt) — no one-line orphans.
  const last = pages[pages.length - 1];
  const prev = pages[pages.length - 2];
  if (prev && last.length === 1 && textHeightPt([...prev, ...last], 11, 7.4 - 0.6, 12) <= 2.5 * 72) {
    pages.splice(-2, 2, [...prev, ...last]);
  }
  return pages;
}

export function splitDenseBulletSlides(slides, continuedLabel) {
  return slides.flatMap((s) => {
    if (s.layout !== 'BULLETS' || s.isCover || bulletsFit(s.bullets || [])) return [s];
    const pages = balancedPages(bulletGroups(s.bullets.flatMap(splitLongBullet)));
    return pages.map((bullets, i) => ({
      ...s,
      bullets,
      title: i ? withContinued(s.title, continuedLabel) : s.title,
      notes: i ? '' : s.notes
    }));
  });
}

export function detectIsArabic(text = '') {
  // Fenced code (e.g. English image-generation prompts inside an Arabic brief)
  // says nothing about the document's reading direction, so leave it out.
  text = text.replace(/```[\s\S]*?(```|$)/g, '');
  const arabicChars = (text.match(/[\u0600-\u06FF]/g) || []).length;
  const latinChars = (text.match(/[A-Za-z]/g) || []).length;
  return arabicChars >= latinChars;
}

export function extractHexColors(text = '') {
  const matches = text.match(/#[0-9A-Fa-f]{6}\b/g) || [];
  const seen = new Set();
  const colors = [];
  for (const hex of matches) {
    const upper = hex.toUpperCase();
    if (!seen.has(upper)) {
      seen.add(upper);
      colors.push(upper);
    }
  }
  return colors.slice(0, 8);
}

export function parseInlineTokens(text = '') {
  const tokens = [];
  const regex = /(﴿[^﴾]+﴾(?:\s*\[[^\]\n]{1,40}\])?|\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g;
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: 'text', value: text.slice(lastIndex, match.index) });
    }
    const raw = match[0];
    if (raw.startsWith('﴿')) {
      // A verse and its reference ([هود: 7]) stay together as one token.
      tokens.push({ type: 'quran', value: raw });
    } else if (raw.startsWith('**') && raw.endsWith('**')) {
      tokens.push({ type: 'bold', value: raw.slice(2, -2) });
    } else if (raw.startsWith('`') && raw.endsWith('`')) {
      tokens.push({ type: 'code', value: raw.slice(1, -1) });
    } else if (raw.startsWith('*') && raw.endsWith('*')) {
      tokens.push({ type: 'italic', value: raw.slice(1, -1) });
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    tokens.push({ type: 'text', value: text.slice(lastIndex) });
  }

  return tokens.length ? tokens : [{ type: 'text', value: text }];
}

export function stripMarkdown(text = '') {
  return text
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .trim();
}

// KPI bullets ("- 38% | label") are written for slides; in a document the raw
// pipe reads as a typo, so show them as "**38%** — label". Only a short value
// that starts with a digit or sign qualifies, so ordinary text with a | stays.
export function formatMetricItem(item) {
  const m = item.match(/^([<>~+\-$€£]?\d[^|]{0,18}?)\s*\|\s*(.+)$/);
  return m ? `**${m[1].trim()}** — ${m[2].trim()}` : item;
}

// Splits "| a | b |" lines into rows, dropping the |---| separator. Models
// send ragged tables (a missing closing pipe, a row with an extra cell), so
// the header is padded to the widest row and no cell is dropped on export.
export function parseTableLines(tableLines, cleanCell = (c) => c) {
  const rows = tableLines
    .map((r) =>
      r
        .replace(/^\|/, '')
        .replace(/\|\s*$/, '')
        .split('|')
        .map((c) => cleanCell(c.trim()))
    )
    .filter((cells) => !cells.every((c) => /^:?-+:?$/.test(c)));
  if (!rows.length) return null;
  const width = Math.max(...rows.map((r) => r.length));
  const pad = (r) => [...r, ...Array(width - r.length).fill('')];
  return { headers: pad(rows[0]), rows: rows.slice(1).map(pad) };
}

export function parseMarkdownDocument(rawText = '') {
  // Strip [LAYOUT: ...] tags cleanly when rendering as a document
  const cleanedRaw = rawText
    .replace(/\r\n/g, '\n')
    .replace(/^\s*\[LAYOUT:\s*[A-Z_]+\]\s*$/gm, '');
  const lines = cleanedRaw.split('\n');
  const blocks = [];
  let title = '';
  let subtitle = '';
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Code block
    if (trimmed.startsWith('```')) {
      const lang = trimmed.slice(3).trim();
      const codeLines = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++;
      blocks.push({ type: 'code', lang, content: codeLines.join('\n').trim() });
      continue;
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      blocks.push({ type: 'hr' });
      i++;
      continue;
    }

    // Headings
    const hMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (hMatch) {
      const level = hMatch[1].length;
      const text = stripMarkdown(hMatch[2]);
      if (level === 1 && !title) {
        title = text;
        const nextLine = (lines[i + 1] || '').trim();
        if (
          nextLine &&
          !/^(#{1,4}|[-*•>]|\d+\.|\||```|---)/.test(nextLine) &&
          nextLine.length < 140 &&
          !nextLine.startsWith('**')
        ) {
          subtitle = stripMarkdown(nextLine);
          i += 2;
          continue;
        }
      } else {
        blocks.push({ type: 'heading', level, text });
      }
      i++;
      continue;
    }

    // Table (models often drop the closing pipe on some rows)
    if (trimmed.startsWith('|')) {
      const tableLines = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        tableLines.push(lines[i].trim());
        i++;
      }
      const table = parseTableLines(tableLines);
      if (table) blocks.push({ type: 'table', ...table });
      continue;
    }

    // Blockquote / Callout
    if (trimmed.startsWith('>')) {
      const quoteLines = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i++;
      }
      blocks.push({ type: 'quote', text: quoteLines.join(' ') });
      continue;
    }

    // Unordered list
    if (/^[-*•]\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^[-*•]\s+/.test(lines[i].trim())) {
        items.push(formatMetricItem(lines[i].trim().replace(/^[-*•]\s+/, '')));
        i++;
      }
      blocks.push({ type: 'ul', items });
      continue;
    }

    // Ordered list
    if (/^\d+[.)]\s+/.test(trimmed)) {
      // Keep the author's numbering: a list interrupted by a verse or a
      // paragraph continues at 3, not back at 1.
      const start = parseInt(trimmed, 10) || 1;
      const items = [];
      while (i < lines.length && /^\d+[.)]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+[.)]\s+/, ''));
        i++;
      }
      blocks.push({ type: 'ol', items, start });
      continue;
    }

    // Paragraph
    // The first line is always consumed, so a line that looks like the start
    // of a block but did not parse as one (e.g. "---text") cannot stall here.
    const paraLines = [trimmed];
    i++;
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^(#{1,4}\s|[-*•]\s|\d+[.)]\s|>|\||```|---)/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }
    blocks.push({ type: 'paragraph', text: paraLines.join(' ') });
  }

  if (!title) {
    const firstHeading = blocks.find((b) => b.type === 'heading');
    title = firstHeading ? firstHeading.text : '';
  }

  return {
    title,
    subtitle,
    blocks,
    colors: extractHexColors(rawText),
    isArabic: detectIsArabic(rawText)
  };
}

// Splits a reply into one raw chunk per slide. Shared with the slide editor so
// an edit is written back into the same chunk the slide was parsed from.
export function splitSlideChunks(text) {
  const clean = (text || '').replace(/\r\n/g, '\n').trim();
  if (!clean) return [];
  const hasLayoutTags = /^\[LAYOUT:\s*[A-Z_]+\]/im.test(clean);
  // Without layout tags, --- counts as a slide break only when it divides the
  // reply like a deck (3+ pieces), not a single rule above a signature.
  const ruleCount = (clean.match(/\n\s*---\s*\n/g) || []).length;
  const hasExplicitSeparators = hasLayoutTags ? ruleCount > 0 : ruleCount >= 2;

  let rawChunks = [];
  if (hasExplicitSeparators) {
    rawChunks = clean.split(/\n\s*---\s*\n/).map((c) => c.trim()).filter(Boolean);
  } else {
    // A real deck uses layout tags (a tag and its ## title are one slide).
    // Anything else — a lecture, letter or plan exported as slides — is split
    // on ## headings; a stray --- rule (e.g. above a signature) is not a slide
    // break, otherwise a whole letter collapsed into two slides.
    const boundary = hasLayoutTags ? /(?=^\[LAYOUT:\s*[A-Z_]+\])/im : /(?=^##\s+)/m;
    const body = hasLayoutTags ? clean : clean.replace(/^\s*---\s*$/gm, '');
    const parts = body.split(boundary).map((c) => c.trim()).filter(Boolean);
    rawChunks = parts.length ? parts : [clean];
  }

  return rawChunks;
}

// A layout shows only part of a slide's content: a TABLE slide drew the table
// and dropped its explanatory bullets, a COVER kept one subtitle line, a KPI
// slide only the metric lines, a QUOTE only its first line. Whatever the
// layout cannot show moves to a BULLETS slide beside it instead of vanishing.
function separateMixedContent(slide) {
  const asBullets = (bullets, extra = {}) => ({
    ...slide, layout: 'BULLETS', isCover: false, subtitle: '', kpis: [], columns: [], table: null,
    bullets, notes: '', isContinuation: true, ...extra
  });
  // ### sub-sections only render as columns on a TWO_COL slide; anywhere else
  // they were dropped. Fold them into the bullets as a lead-in line + items.
  if (slide.layout !== 'TWO_COL' && slide.columns.length) {
    const folded = slide.columns.flatMap((c) => [`${c.heading}:`, ...c.items]);
    slide = { ...slide, bullets: [...slide.bullets, ...folded], columns: [] };
  }
  // A third column (or more) has no place on a two-column slide: pair them.
  if (slide.layout === 'TWO_COL' && slide.columns.length > 2) {
    const pairs = [];
    for (let i = 0; i < slide.columns.length; i += 2) pairs.push(slide.columns.slice(i, i + 2));
    return pairs.flatMap((cols, i) =>
      separateMixedContent({ ...slide, columns: cols, bullets: i ? [] : slide.bullets, notes: i ? '' : slide.notes, isContinuation: i > 0 })
    );
  }
  const { layout, bullets } = slide;
  // A cover shows title + subtitle only: a table under the main title (report
  // metadata) gets its own slide.
  if (layout === 'COVER' && slide.table) {
    const tableSlide = { ...slide, layout: 'TABLE', isCover: false, subtitle: '', bullets: [], kpis: [], notes: '', isContinuation: true };
    return [...separateMixedContent({ ...slide, table: null }), tableSlide];
  }
  if (layout === 'TABLE' && slide.table && bullets.length) {
    return [asBullets(bullets, { notes: slide.notes, isContinuation: false }), { ...slide, bullets: [], notes: '', isContinuation: true }];
  }
  if (layout === 'COVER' && bullets.length > (slide.subtitle ? 0 : 1)) {
    const rest = slide.subtitle ? bullets : bullets.slice(1);
    return [{ ...slide, bullets: slide.subtitle ? [] : bullets.slice(0, 1) }, asBullets(rest)];
  }
  if (layout === 'KPI') {
    const shown = new Set(slide.kpis.map((k) => `${k.metric}|${k.label}`));
    const rest = bullets.filter((b) => {
      const [m, ...l] = b.split('|');
      return !shown.has(`${m.trim()}|${l.join('|').trim()}`);
    });
    if (rest.length) return [{ ...slide, bullets: bullets.filter((b) => !rest.includes(b)) }, asBullets(rest)];
  }
  if (layout === 'QUOTE' && bullets.length > (slide.subtitle ? 0 : 1)) {
    const rest = slide.subtitle ? bullets : bullets.slice(1);
    return [{ ...slide, bullets: slide.subtitle ? [] : bullets.slice(0, 1) }, asBullets(rest)];
  }
  if (layout === 'TWO_COL' && slide.columns.length >= 2 && bullets.length) {
    return [asBullets(bullets, { notes: slide.notes, isContinuation: false }), { ...slide, bullets: [], notes: '', isContinuation: true }];
  }
  return [slide];
}

export function parseSlidesFromMarkdown(rawText = '') {
  const clean = rawText.replace(/\r\n/g, '\n').trim();
  if (!clean) return [];

  const isArabic = detectIsArabic(clean);
  const rawChunks = splitSlideChunks(clean);

  const parsed = rawChunks.map((chunk, idx) => {
    // Blank lines are kept only to separate tables: two tables one after the
    // other (a lecture card, then its timed agenda) are two tables, not one.
    const lines = chunk.split('\n').map((l) => l.trim()).filter((l, i, all) => l || (all[i - 1] || '').startsWith('|'));
    let layout = idx === 0 ? 'COVER' : 'BULLETS';
    let title = '';
    let subtitle = '';
    const bullets = [];
    const notes = [];
    const columns = [];
    const tableLines = [];
    let currentCol = null;

    for (const line of lines) {
      // A non-table line between table rows ends that table: replies often put
      // several separate tables (costs, revenue, expenses) under one heading.
      if (!line.startsWith('|') && tableLines.length && tableLines[tableLines.length - 1] !== null) {
        tableLines.push(null);
      }
      if (!line) continue;
      const layoutMatch = line.match(/^\[LAYOUT:\s*([A-Z_]+)\]$/i);
      if (layoutMatch) {
        layout = layoutMatch[1].toUpperCase();
        continue;
      }
      if (line.startsWith('# ')) {
        title = stripMarkdown(line.slice(2));
        continue;
      }
      if (line.startsWith('## ')) {
        title = stripMarkdown(line.slice(3));
        continue;
      }
      if (line.startsWith('### ')) {
        currentCol = { heading: stripMarkdown(line.slice(4)), items: [] };
        columns.push(currentCol);
        continue;
      }
      if (line.startsWith('|')) {
        tableLines.push(line);
        continue;
      }
      if (line.startsWith('>')) {
        const noteText = stripMarkdown(
          line
            .replace(/^>\s*/, '')
            .replace(/^(ملاحظات المتحدث|Speaker Notes)\s*:?\s*/i, '')
        );
        if (noteText) notes.push(noteText);
        continue;
      }
      if (/^[-*•]\s+/.test(line)) {
        const item = stripMarkdown(line.replace(/^[-*•]\s+/, ''));
        if (currentCol) {
          currentCol.items.push(item);
        } else {
          bullets.push(item);
        }
        continue;
      }
      if (/^\d+[.)]\s+/.test(line)) {
        const item = stripMarkdown(line.replace(/^\d+[.)]\s+/, ''));
        if (currentCol) {
          currentCol.items.push(item);
        } else {
          bullets.push(item);
        }
        continue;
      }
      if (!line.startsWith('```')) {
        if ((idx === 0 || layout === 'COVER' || layout === 'QUOTE') && !subtitle && bullets.length === 0) {
          subtitle = stripMarkdown(line);
        } else if (currentCol) {
          currentCol.items.push(stripMarkdown(line));
        } else {
          bullets.push(stripMarkdown(line));
        }
      }
    }

    // Parse table if present
    const tables = [];
    let group = [];
    for (const l of [...tableLines, null]) {
      if (l !== null) {
        group.push(l);
        continue;
      }
      const parsed = group.length ? parseTableLines(group, stripMarkdown) : null;
      if (parsed) tables.push(parsed);
      group = [];
    }
    const table = tables[0] || null;
    const extraTables = tables.slice(1);
    if (table && layout === 'BULLETS') layout = 'TABLE';

    // Parse KPI cards if KPI layout or `value | label` pattern
    let kpis = [];
    // Auto-detect KPI cards only for short numeric values ("38% | label");
    // "Project Manager — [Company] | [20XX]" in a CV is a job, not a metric.
    const isMetricLine = (b) => /^\s*[<>~+\-$€£]?[\d٠-٩][^|]{0,11}\|/.test(b);
    if (layout === 'KPI' || bullets.filter(isMetricLine).length >= 2) {
      kpis = bullets
        .filter((b) => (layout === 'KPI' ? b.includes('|') : isMetricLine(b)))
        .map((b) => {
          const [metric, ...rest] = b.split('|');
          return { metric: metric.trim(), label: rest.join('|').trim() };
        })
        .slice(0, 4);
      if (kpis.length >= 2) layout = 'KPI';
    }

    // Auto-detect TWO_COL if 2 ### columns exist
    if (columns.length >= 2 && layout === 'BULLETS') {
      layout = 'TWO_COL';
    }

    const isCover = layout === 'COVER' || (idx === 0 && bullets.length <= 1 && !table && kpis.length === 0);

    return {
      index: idx + 1,
      chunkIndex: idx,
      isContinuation: false,
      layout: isCover ? 'COVER' : layout,
      isCover,
      title: title || (isArabic ? `شريحة ${idx + 1}` : `Slide ${idx + 1}`),
      subtitle,
      // No cap: a limit of 7 silently dropped content (quiz options went
      // missing). Dense slides are split into continuation slides on export.
      bullets,
      kpis,
      columns: columns.slice(0, 2),
      table,
      extraTables,
      notes: notes.join(' '),
      isArabic
    };
  });

  // Separate tables under one heading become their own slides here, so the
  // preview, PDF and PowerPoint all show every table (not just the first).
  const continued = isArabic ? '(تابع)' : '(cont.)';
  return parsed
    .flatMap((slide) => [
      ...separateMixedContent({ ...slide, extraTables: [] }),
      ...slide.extraTables.map((t) => ({
        ...slide,
        layout: 'TABLE',
        isCover: false,
        title: `${slide.title} ${continued}`,
        subtitle: '',
        bullets: [],
        kpis: [],
        columns: [],
        table: t,
        extraTables: [],
        notes: '',
        isContinuation: true
      }))
    ])
    .map((slide, i) => ({ ...slide, index: i + 1 }));
}

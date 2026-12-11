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
  const regex = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g;
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: 'text', value: text.slice(lastIndex, match.index) });
    }
    const raw = match[0];
    if (raw.startsWith('**') && raw.endsWith('**')) {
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
      const items = [];
      while (i < lines.length && /^\d+[.)]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+[.)]\s+/, ''));
        i++;
      }
      blocks.push({ type: 'ol', items });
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

export function parseSlidesFromMarkdown(rawText = '') {
  const clean = rawText.replace(/\r\n/g, '\n').trim();
  if (!clean) return [];

  const isArabic = detectIsArabic(clean);
  const hasExplicitSeparators = /\n\s*---\s*\n/.test(clean);

  let rawChunks = [];
  if (hasExplicitSeparators) {
    rawChunks = clean.split(/\n\s*---\s*\n/).map((c) => c.trim()).filter(Boolean);
  } else {
    // Without --- separators, split on layout tags when the model used them
    // (a tag and its ## title belong to one slide); otherwise on ## headings.
    const boundary = /^\[LAYOUT:\s*[A-Z_]+\]/im.test(clean)
      ? /(?=^\[LAYOUT:\s*[A-Z_]+\])/im
      : /(?=^##\s+)/m;
    const parts = clean.split(boundary).map((c) => c.trim()).filter(Boolean);
    rawChunks = parts.length ? parts : [clean];
  }

  return rawChunks.map((chunk, idx) => {
    const lines = chunk.split('\n').map((l) => l.trim()).filter(Boolean);
    let layout = idx === 0 ? 'COVER' : 'BULLETS';
    let title = '';
    let subtitle = '';
    const bullets = [];
    const notes = [];
    const columns = [];
    const tableLines = [];
    let currentCol = null;

    for (const line of lines) {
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
    let table = null;
    if (tableLines.length > 0) {
      table = parseTableLines(tableLines, stripMarkdown);
      if (table && layout === 'BULLETS') layout = 'TABLE';
    }

    // Parse KPI cards if KPI layout or `value | label` pattern
    let kpis = [];
    if (layout === 'KPI' || bullets.filter((b) => b.includes('|')).length >= 2) {
      kpis = bullets
        .filter((b) => b.includes('|'))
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
      layout: isCover ? 'COVER' : layout,
      isCover,
      title: title || (isArabic ? `شريحة ${idx + 1}` : `Slide ${idx + 1}`),
      subtitle,
      bullets: bullets.slice(0, 7),
      kpis,
      columns: columns.slice(0, 2),
      table,
      notes: notes.join(' '),
      isArabic
    };
  });
}

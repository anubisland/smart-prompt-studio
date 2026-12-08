export function detectIsArabic(text = '') {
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

export function parseMarkdownDocument(rawText = '') {
  const lines = rawText.replace(/\r\n/g, '\n').split('\n');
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
        // Check if next non-empty line is a plain short subtitle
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

    // Table
    if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
      const tableLines = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        tableLines.push(lines[i].trim());
        i++;
      }
      const rows = tableLines
        .map((r) =>
          r
            .replace(/^\|/, '')
            .replace(/\|$/, '')
            .split('|')
            .map((c) => c.trim())
        )
        .filter((cells) => !cells.every((c) => /^:?-+:?$/.test(c)));

      if (rows.length > 0) {
        blocks.push({
          type: 'table',
          headers: rows[0],
          rows: rows.slice(1)
        });
      }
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
        items.push(lines[i].trim().replace(/^[-*•]\s+/, ''));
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
    const paraLines = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^(#{1,4}\s|[-*•]\s|\d+[.)]\s|>|\||```|---)/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }
    if (paraLines.length) {
      blocks.push({ type: 'paragraph', text: paraLines.join(' ') });
    }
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
    // Split by ## headings
    const parts = clean.split(/(?=^##\s+)/m).map((c) => c.trim()).filter(Boolean);
    rawChunks = parts.length ? parts : [clean];
  }

  return rawChunks.map((chunk, idx) => {
    const lines = chunk.split('\n').map((l) => l.trim()).filter(Boolean);
    let title = '';
    let subtitle = '';
    const bullets = [];
    const notes = [];

    for (const line of lines) {
      if (line.startsWith('# ')) {
        title = stripMarkdown(line.slice(2));
      } else if (line.startsWith('## ')) {
        title = stripMarkdown(line.slice(3));
      } else if (line.startsWith('### ')) {
        bullets.push(stripMarkdown(line.slice(4)));
      } else if (line.startsWith('>')) {
        const noteText = stripMarkdown(
          line
            .replace(/^>\s*/, '')
            .replace(/^(ملاحظات المتحدث|Speaker Notes)\s*:?\s*/i, '')
        );
        if (noteText) notes.push(noteText);
      } else if (/^[-*•]\s+/.test(line)) {
        bullets.push(stripMarkdown(line.replace(/^[-*•]\s+/, '')));
      } else if (/^\d+[.)]\s+/.test(line)) {
        bullets.push(stripMarkdown(line.replace(/^\d+[.)]\s+/, '')));
      } else if (!line.startsWith('|') && !line.startsWith('```')) {
        if (idx === 0 && !subtitle && bullets.length === 0) {
          subtitle = stripMarkdown(line);
        } else {
          bullets.push(stripMarkdown(line));
        }
      }
    }

    return {
      index: idx + 1,
      isCover: idx === 0 && bullets.length <= 1,
      title: title || (isArabic ? `شريحة ${idx + 1}` : `Slide ${idx + 1}`),
      subtitle,
      bullets: bullets.slice(0, 7),
      notes: notes.join(' '),
      isArabic
    };
  });
}

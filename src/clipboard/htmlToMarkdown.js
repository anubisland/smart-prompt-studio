// Chat apps' copy buttons (ChatGPT, Gemini, Claude) put the formatted reply on
// the clipboard as HTML, and the text/plain flavour is often the rendered text
// with every #, - and ``` stripped. The studio then saw "no title, no
// sections, no code blocks" however many times the AI fixed its reply.
// This rebuilds the Markdown the studio expects from that HTML.

const STRUCTURE = /<(h[1-6]|li|pre|table|blockquote)\b/i;

export function hasStructuredHtml(html) {
  return Boolean(html) && STRUCTURE.test(html);
}

function inline(node) {
  let out = '';
  for (const child of node.childNodes) {
    if (child.nodeType === 3) {
      out += child.nodeValue.replace(/\s+/g, ' ');
      continue;
    }
    if (child.nodeType !== 1) continue;
    const tag = child.tagName.toLowerCase();
    const text = inline(child);
    if (tag === 'strong' || tag === 'b') out += text.trim() ? `**${text.trim()}**` : '';
    else if (tag === 'em' || tag === 'i') out += text.trim() ? `*${text.trim()}*` : '';
    else if (tag === 'code') out += `\`${child.textContent}\``;
    else if (tag === 'br') out += '\n';
    else if (tag === 'img' || tag === 'button' || tag === 'svg') out += '';
    else out += text;
  }
  return out;
}

function codeLanguage(pre) {
  const code = pre.querySelector('code');
  const cls = (code?.className || '') + ' ' + (pre.className || '');
  const m = cls.match(/language-([\w-]+)/);
  return m ? m[1] : '';
}

function table(node) {
  const rows = [...node.querySelectorAll('tr')].map((tr) =>
    [...tr.children].map((cell) => inline(cell).trim().replace(/\|/g, '\\|'))
  );
  if (!rows.length) return '';
  const width = Math.max(...rows.map((r) => r.length));
  const line = (r) => `| ${Array.from({ length: width }, (_, i) => r[i] || '').join(' | ')} |`;
  return [line(rows[0]), `| ${Array(width).fill('---').join(' | ')} |`, ...rows.slice(1).map(line)].join('\n');
}

function list(node, ordered, depth) {
  const pad = '  '.repeat(depth);
  return [...node.children]
    .filter((li) => li.tagName.toLowerCase() === 'li')
    .map((li, i) => {
      const nested = [...li.children].filter((c) => /^(ul|ol)$/i.test(c.tagName));
      const clone = li.cloneNode(true);
      clone.querySelectorAll('ul,ol').forEach((n) => n.remove());
      const head = `${pad}${ordered ? `${i + 1}.` : '-'} ${inline(clone).trim()}`;
      const sub = nested.map((n) => list(n, n.tagName.toLowerCase() === 'ol', depth + 1));
      return [head, ...sub].join('\n');
    })
    .join('\n');
}

function blocks(node, depth = 0) {
  const out = [];
  for (const child of node.childNodes) {
    if (child.nodeType === 3) {
      const t = child.nodeValue.trim();
      if (t) out.push(t);
      continue;
    }
    if (child.nodeType !== 1) continue;
    const tag = child.tagName.toLowerCase();
    if (/^h[1-6]$/.test(tag)) out.push(`${'#'.repeat(Number(tag[1]))} ${inline(child).trim()}`);
    else if (tag === 'p') out.push(inline(child).trim());
    else if (tag === 'ul' || tag === 'ol') out.push(list(child, tag === 'ol', depth));
    else if (tag === 'pre') {
      // ChatGPT puts a toolbar (language label, Copy button) inside <pre>;
      // the code itself is in <code>.
      const code = (child.querySelector('code') || child).textContent.replace(/\n+$/, '');
      out.push(`\`\`\`${codeLanguage(child)}\n${code}\n\`\`\``);
    }
    else if (tag === 'table') out.push(table(child));
    else if (tag === 'blockquote') out.push(blocks(child).split('\n').map((l) => `> ${l}`).join('\n'));
    else if (tag === 'hr') out.push('---');
    else if (/^(img|button|svg|style|script)$/.test(tag)) continue;
    else out.push(blocks(child, depth));
  }
  return out.filter((b) => b && b.trim()).join('\n\n');
}

export function htmlToMarkdown(html) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  return blocks(doc.body).replace(/\n{3,}/g, '\n\n').trim();
}

// Prefer the HTML flavour when it carries structure the plain text lost.
export function pickPastedText({ html, plain }) {
  if (hasStructuredHtml(html)) {
    const md = htmlToMarkdown(html);
    if (md) return md;
  }
  return plain || '';
}

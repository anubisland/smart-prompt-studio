// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { htmlToMarkdown, pickPastedText } from '../clipboard/htmlToMarkdown';
import { checkResponse } from '../quality/responseCheck';

// Shape of a ChatGPT copy: headings, lists, a code block with a language,
// a palette table, and UI chrome (buttons, images) mixed in.
const CHATGPT_HTML = `
<h1>التوجيه الفني: أيقونة متجر عطور شرقية</h1>
<p>فخامة <strong>ملكية</strong> شرقية.</p>
<h2>لوحة الألوان المقترحة</h2>
<ul><li>Royal Navy <code>#0B1B3B</code></li><li>Gold <code>#D4AF37</code></li><li>Ivory <code>#F8F4E3</code></li><li>Oud <code>#6B4E2E</code></li></ul>
<h2>البرومبت الموصى به</h2>
<pre><div><button>Copy</button></div><code class="language-prompt">Luxury 3D app icon
Avoid: text, watermark</code></pre>
<img src="x.png">
<h2>المقاس وطريقة الاستخدام</h2>
<table><tr><th>البند</th><th>القيمة</th></tr><tr><td>المقاس</td><td>1024×1024</td></tr></table>`;

describe('htmlToMarkdown', () => {
  const md = htmlToMarkdown(CHATGPT_HTML);

  it('rebuilds headings, bold, lists and inline code', () => {
    expect(md).toContain('# التوجيه الفني: أيقونة متجر عطور شرقية');
    expect(md).toContain('فخامة **ملكية** شرقية.');
    expect(md).toContain('- Royal Navy `#0B1B3B`');
  });

  it('keeps fenced code with its language and drops button text', () => {
    expect(md).toContain('```prompt\nLuxury 3D app icon\nAvoid: text, watermark\n```');
    expect(md).not.toContain('Copy');
  });

  it('rebuilds tables and ignores images', () => {
    expect(md).toContain('| البند | القيمة |\n| --- | --- |\n| المقاس | 1024×1024 |');
    expect(md).not.toContain('x.png');
  });

  it('the rebuilt design reply passes the studio check (the bug from the screenshot)', () => {
    expect(checkResponse(md, 'design').issues.map((i) => i.code)).not.toEqual(
      expect.arrayContaining(['missingTitle', 'missingImagePrompts'])
    );
  });
});

describe('pickPastedText', () => {
  it('prefers structured HTML over flattened plain text', () => {
    expect(pickPastedText({ html: CHATGPT_HTML, plain: 'التوجيه الفني بلا تنسيق' })).toMatch(/^# /);
  });
  it('keeps plain text when the HTML has no structure', () => {
    expect(pickPastedText({ html: '<span>hi</span>', plain: '# Real markdown' })).toBe('# Real markdown');
  });
  it('keeps plain text when there is no HTML', () => {
    expect(pickPastedText({ html: '', plain: 'x' })).toBe('x');
  });
});

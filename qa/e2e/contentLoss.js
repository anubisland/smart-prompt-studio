// Every piece of slide content the parser read must reach the PowerPoint file.
// A hard cap (7 bullets per slide) once dropped quiz options silently; this
// rule makes any such loss visible by name.
import { pptxSlides } from '../../src/__tests__/fixtures/officeXml';

const norm = (t) => String(t || '').replace(/[\u200E\u200F\u202A-\u202E*_`]/g, '').replace(/\s+/g, ' ').trim();

function slideItems(s) {
  return [
    ...(s.bullets || []),
    ...(s.columns || []).flatMap((c) => [c.heading, ...(c.items || [])]),
    ...(s.kpis || []).flatMap((k) => [k.metric, k.label]),
    ...(s.table ? [...s.table.headers, ...s.table.rows.flat()] : [])
  ].filter((t) => norm(t).length > 3);
}

export async function contentLoss(slides, blob) {
  const xml = (await pptxSlides(blob)).join('\n');
  const text = norm([...xml.matchAll(/<a:t>([\s\S]*?)<\/a:t>/g)].map((m) => m[1]).join(' ')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&'));
  return slides.flatMap((s) =>
    slideItems(s)
      // "38% | label" is exported as two boxes (metric, label); check each part.
      // Compare a distinctive slice: exporters may re-wrap or split long text.
      .flatMap((item) => norm(item).split(/\s*\|\s*/).filter((part) => part.length > 3))
      .filter((part) => !text.includes(part.slice(0, 24)))
      .map((item) => ({ rule: 'content-lost', severity: 'fail', where: `slide "${s.title.slice(0, 30)}"`, message: 'Content in the reply is missing from the PowerPoint file.', sample: norm(item).slice(0, 70) }))
  );
}

// Flattens parsed output back to one string so tests can assert that no
// content was lost between the pasted reply and what the studio shows.

export function slidesText(slides) {
  return slides
    .map((s) =>
      [
        s.title,
        s.subtitle,
        ...s.bullets,
        ...s.kpis.map((k) => `${k.metric} | ${k.label}`),
        ...s.columns.flatMap((c) => [c.heading, ...c.items]),
        ...(s.table ? [s.table.headers, ...s.table.rows].flat() : []),
        s.notes
      ].join('\n')
    )
    .join('\n');
}

export function documentText(parsed) {
  const parts = [parsed.title, parsed.subtitle];
  for (const b of parsed.blocks) {
    if (b.text) parts.push(b.text);
    if (b.items) parts.push(...b.items);
    if (b.content) parts.push(b.content);
    if (b.headers) parts.push(...b.headers, ...b.rows.flat());
  }
  return parts.join('\n');
}

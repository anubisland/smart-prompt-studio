// Reads the minutes a lecture reply planned. Real replies write the agenda in
// two ways: a table with a "minutes" column holding bare numbers, or rows and
// bullets with the unit inline ("10 دقائق", "(5 min)"). Total rows are skipped.
import { toLatinDigits } from './textChecks';

const MINUTES = /(\d+)\s*(?:-|–)?\s*(دقيقة|دقائق|دقيقتان|دقيقتين|د(?=[\s|).,]|$)|min\b|mins|minutes)/gi;
const TOTAL_LINE = /المدة|الإجمالي|المجموع|مدة المحاضرة|\btotal\b|duration/i;
const MINUTE_HEADER = /الدقائق|دقائق|بالدقيقة|الزمن|الوقت|minutes|\bmin\b|time/i;

const cells = (row) => row.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.replace(/\*\*/g, '').trim());

// Tables as arrays of rows (separator row dropped).
function tablesOf(lines) {
  const tables = [];
  let cur = [];
  for (const l of [...lines, '']) {
    if (l.trim().startsWith('|')) {
      if (!/^\|[\s:|-]+\|?$/.test(l.trim())) cur.push(cells(l));
    } else if (cur.length) {
      tables.push(cur);
      cur = [];
    }
  }
  return tables;
}

// Sum of a table's minutes column when its header names one.
function tableColumnSum(table) {
  const col = table[0].findIndex((h, i) => i > 0 && MINUTE_HEADER.test(h));
  if (col < 0) return 0;
  return table.slice(1)
    // A total row is labelled by a short cell («المجموع»); a topic that merely
    // mentions «المدة» is a real row.
    .filter((r) => !r.some((c, i) => i !== col && c.length <= 20 && TOTAL_LINE.test(c)))
    .reduce((sum, r) => sum + (Number((r[col] || '').match(/^\d+/)?.[0]) || 0), 0);
}

function inlineSum(lines) {
  const rows = lines.filter((l) => !TOTAL_LINE.test(l));
  const timed = (re) => rows.filter((l) => re.test(l) && l.match(MINUTES));
  // A timing table wins over bullets, so a summary bullet is not counted twice.
  const tableRows = timed(/^\s*\|/);
  const picked = tableRows.length ? tableRows : timed(/^\s*([-*•]|\d+[.)])/);
  let sum = 0;
  for (const row of picked) {
    for (const m of row.matchAll(MINUTES)) if (!/[-–]\s*$/.test(row.slice(0, m.index))) sum += Number(m[1]);
  }
  return sum;
}

export function agendaMinutes(text) {
  const lines = toLatinDigits(text).split('\n');
  for (const table of tablesOf(lines)) {
    const sum = tableColumnSum(table);
    if (sum > 0) return sum;
  }
  return inlineSum(lines);
}

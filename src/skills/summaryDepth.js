// How long a book summary / research reply should be: scales with the chosen
// detail level and, when a source is attached, with the source's length.
// The owner found summaries "too brief" when only the level was considered.

const LEVELS = [
  { re: /ملخص تنفيذي|executive/i, ratio: 0.06, min: 500, max: 900 },
  { re: /متوسط|balanced/i, ratio: 0.15, min: 1200, max: 2500 },
  { re: /شامل|عميق|comprehensive|deep/i, ratio: 0.25, min: 2000, max: 4500 }
];

export function summaryTarget(depthAnswer = '', sourceWords = 0) {
  const level = LEVELS.find((l) => l.re.test(depthAnswer)) || LEVELS[1];
  const scaled = sourceWords > 0 ? Math.round((sourceWords * level.ratio) / 100) * 100 : Math.round((level.min + level.max) / 200) * 100;
  const words = Math.min(level.max, Math.max(level.min, scaled));
  // A source too big for one reply is answered in parts (StepStudio merges them).
  return { words, multiPart: sourceWords * level.ratio > level.max * 1.3 };
}

// Council end-to-end. Two modes, chosen by COUNCIL_STAGE:
//  - "merge": for each <name>.reply1.md + reply2.md in COUNCIL_DIR, compare them
//    with the app's council logic and write <name>.merge.prompt.txt + compare.json
//  - "judge": compare reply1, reply2 and the merged reply (<name>.merged.md) and
//    write judge.json — the merged reply must pass at least as many expert
//    criteria as the best input and keep its format clean.
import { it } from 'vitest';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { WORKFLOWS } from '../../src/data/workflows';
import { compareReplies, buildMergePrompt } from '../../src/expert/council';
import { buildExpertPlan } from '../../src/expert/expertPlan';
import { extractExpertNote } from '../../src/expert/expertReview';
import { answersFor, TOPICS } from './matrix';

const read = (f) => readFileSync(f, 'utf8');

it('council', () => {
  const dir = process.env.COUNCIL_DIR;
  if (!dir) throw new Error('COUNCIL_DIR is not set');
  const stage = process.env.COUNCIL_STAGE || 'merge';
  const names = readdirSync(dir).filter((f) => f.endsWith('.reply1.md')).map((f) => f.replace('.reply1.md', ''));
  if (!names.length) throw new Error('no <name>.reply1.md files');
  const out = {};
  for (const name of names) {
    const [topic, ...rest] = name.split('-');
    const wf = WORKFLOWS.find((w) => w.id === rest.join('-'));
    const plan = buildExpertPlan(wf.id, { idea: TOPICS[topic][wf.id], answers: answersFor(wf), lang: 'ar' });
    const texts = [read(`${dir}/${name}.reply1.md`), read(`${dir}/${name}.reply2.md`)];
    if (stage === 'judge') texts.push(read(`${dir}/${name}.merged.md`));
    const cmp = compareReplies(texts, wf.id, plan);
    out[name] = cmp.replies.map((r, i) => ({ reply: i + 1, passed: r.passed, of: r.review.length, issues: r.issueCount, note: Boolean(extractExpertNote(texts[i])), failed: r.review.filter((c) => !c.pass).map((c) => c.id) }));
    out[name].best = cmp.bestIndex + 1;
    if (stage === 'judge') {
      // Verses in the merged reply must be copied verbatim from the inputs.
      const verses = (t) => new Set(t.match(/﴿[^﴾]+﴾/g) || []);
      const source = new Set([...verses(texts[0]), ...verses(texts[1])]);
      const altered = [...verses(texts[2])].filter((v) => !source.has(v));
      out[name].alteredVerses = altered;
      if (altered.length) throw new Error(`${name}: merged reply altered or invented ${altered.length} verse(s)`);
    }
    if (stage === 'merge') {
      writeFileSync(`${dir}/${name}.merge.prompt.txt`, buildMergePrompt({ replies: texts, comparisons: cmp, workflow: wf, lang: 'ar' }));
    }
  }
  writeFileSync(`${dir}/${stage}.json`, JSON.stringify(out, null, 1));
  if (!existsSync(`${dir}/${stage}.json`)) throw new Error('not written');
});

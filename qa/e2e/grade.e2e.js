// Step 2: for every QA_DIR/*.reply.md run the app pipeline, export PPTX and
// DOCX to QA_DIR/out, check them, and write QA_DIR/report.json.
import { it, vi } from 'vitest';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { WORKFLOWS } from '../../src/data/workflows';
import { checkResponse } from '../../src/quality/responseCheck';
import { buildExpertPlan } from '../../src/expert/expertPlan';
import { extractExpertNote, reviewContent } from '../../src/expert/expertReview';
import { parseMarkdownDocument, parseSlidesFromMarkdown } from '../../src/utils/markdownParser';
import { checkText } from './contentRules';
import { checkDocx, checkPptx } from './officeChecks';
import { answersFor, TOPICS } from './matrix';
import { contentLoss } from './contentLoss';

vi.mock('../../src/skills/backdropRenderer', () => ({ renderBackdropPngDataUrl: async () => null }));
const { buildDocxBlob, buildPptxBlob } = await import('../../src/utils/exporters');

it('grades replies', async () => {
  const dir = process.env.QA_DIR;
  if (!dir) throw new Error('QA_DIR is not set');
  mkdirSync(`${dir}/out`, { recursive: true });
  const report = [];
  for (const file of readdirSync(dir).filter((f) => f.endsWith('.reply.md')).sort()) {
    const name = file.replace('.reply.md', '');
    const wfId = name.split('-').slice(1).join('-');
    const wf = WORKFLOWS.find((w) => w.id === wfId);
    if (!wf) throw new Error(`${file}: no card "${wfId}" (expected <topic>-<card>.reply.md)`);
    const raw = readFileSync(`${dir}/${file}`, 'utf8');
    const check = checkResponse(raw, wf.id);
    const opts = { workflowTitle: wf.title.ar, designConfig: {} };
    const pptx = await buildPptxBlob(parseSlidesFromMarkdown(check.text), opts);
    const docx = await buildDocxBlob(parseMarkdownDocument(check.text), opts);
    writeFileSync(`${dir}/out/${name}.pptx`, Buffer.from(await pptx.blob.arrayBuffer()));
    writeFileSync(`${dir}/out/${name}.docx`, Buffer.from(await docx.blob.arrayBuffer()));
    const p = await checkPptx(pptx.blob);
    p.findings.push(...(await contentLoss(parseSlidesFromMarkdown(check.text), pptx.blob)));
    const d = await checkDocx(docx.blob);
    const panel = ['needsAi', 'unformatted'].includes(check.status)
      ? [{ rule: 'panel-' + check.status, severity: 'fail', where: 'studio', message: `Quality panel: ${check.status}`, sample: check.issues.map((i) => i.code).join(',') }]
      : [];
    const findings = [...panel, ...p.findings.map((f) => ({ ...f, file: 'pptx' })), ...d.findings.map((f) => ({ ...f, file: 'docx' }))];
    const expert = expertReviewOf(name, wf, check.text);
    report.push({ name, status: check.status, slides: p.count, expertFails: expert.items.filter((i) => !i.pass).length, expert, fails: findings.filter((f) => f.severity === 'fail').length, warns: findings.filter((f) => f.severity === 'warn').length, findings });
  }
  if (!report.length) throw new Error(`no *.reply.md files in ${dir}`);
  writeFileSync(`${dir}/report.json`, JSON.stringify(report, null, 1));
  if (!existsSync(`${dir}/report.json`)) throw new Error('no report');
});

// Content review by the expert rubric, against the same plan the prompt sent.
// Reported separately from format findings: an expert miss is a prompt or
// rubric question for the owner, not an export bug.
function expertReviewOf(name, wf, text) {
  const topic = name.split('-')[0];
  const plan = buildExpertPlan(wf.id, { idea: TOPICS[topic]?.[wf.id] || '', answers: answersFor(wf), lang: 'ar' });
  const items = reviewContent(wf.id, text, plan).map((r) => ({ id: r.id, pass: r.pass, detail: r.detail.ar }));
  return { note: extractExpertNote(text), items };
}

// Before the AI: the studio's own expert plan for the work, computed locally
// from the user's answers. It is shown live in step 2 and sent with the prompt
// so the AI reviews and improves a plan instead of starting from nothing.
import { buildAppsPlan } from './plans/apps';
import { buildBusinessPlan } from './plans/business';
import { buildContentPlan } from './plans/content';
import { buildDesignPlan } from './plans/design';
import { buildDocumentsPlan } from './plans/documents';
import { buildLecturesPlan } from './plans/lectures';
import { buildPresentationsPlan } from './plans/presentations';
import { buildResearchPlan } from './plans/research';

const PLANNERS = {
  lectures: buildLecturesPlan,
  presentations: buildPresentationsPlan,
  research: buildResearchPlan,
  business: buildBusinessPlan,
  documents: buildDocumentsPlan,
  apps: buildAppsPlan,
  design: buildDesignPlan,
  content: buildContentPlan
};

export function buildExpertPlan(workflowId, { idea = '', answers = {}, extraValues = {}, sourceAnalysis = null, lang = 'ar' } = {}) {
  const plan = PLANNERS[workflowId];
  if (!plan) return null;
  return { workflowId, ...plan({ idea: idea.replace(/\s+/g, ' ').trim().slice(0, 120), answers, extraValues, sourceAnalysis, lang }) };
}

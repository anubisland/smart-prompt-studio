// Step 1: write the real prompt for every card × topic to QA_DIR/<topic>-<card>.prompt.txt
import { it } from 'vitest';
import { mkdirSync, writeFileSync } from 'node:fs';
import { WORKFLOWS } from '../../src/data/workflows';
import { compileSkillPrompt } from '../../src/skills/skillRegistry';
import { getDefaultThemeForWorkflow } from '../../src/skills/themeLibrary';
import { answersFor, TOPICS } from './matrix';

it('writes prompts', () => {
  const dir = process.env.QA_DIR;
  mkdirSync(dir, { recursive: true });
  for (const [topic, ideas] of Object.entries(TOPICS)) {
    for (const wf of WORKFLOWS) {
      const answers = answersFor(wf);
      const prompt = compileSkillPrompt({
        workflow: wf, idea: ideas[wf.id], sourceContent: '', answers, extraValues: {},
        theme: getDefaultThemeForWorkflow(wf.id), outputLang: 'ar', uiLang: 'ar', modelId: 'chatgpt', lectureMode: 'new'
      });
      writeFileSync(`${dir}/${topic}-${wf.id}.prompt.txt`, prompt);
    }
  }
});

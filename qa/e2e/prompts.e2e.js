// Step 1: write the real prompt for every card × topic to QA_DIR/<topic>-<card>.prompt.txt
import { it } from 'vitest';
import { mkdirSync, writeFileSync } from 'node:fs';
import { WORKFLOWS } from '../../src/data/workflows';
import { compileSkillPrompt } from '../../src/skills/skillRegistry';
import { getDefaultThemeForWorkflow } from '../../src/skills/themeLibrary';
import { TOPICS } from './matrix';

it('writes prompts', () => {
  const dir = process.env.QA_DIR;
  mkdirSync(dir, { recursive: true });
  for (const [topic, ideas] of Object.entries(TOPICS)) {
    for (const wf of WORKFLOWS) {
      // A real user picks options that fit the idea; the second option is a
      // neutral, common choice for every card.
      const answers = Object.fromEntries(wf.questions.map((q) => [q.id, (q.options[1] || q.options[0]).ar]));
      const prompt = compileSkillPrompt({
        workflow: wf, idea: ideas[wf.id], sourceContent: '', answers, extraValues: {},
        theme: getDefaultThemeForWorkflow(wf.id), outputLang: 'ar', uiLang: 'ar', modelId: 'chatgpt', lectureMode: 'new'
      });
      writeFileSync(`${dir}/${topic}-${wf.id}.prompt.txt`, prompt);
    }
  }
});

// Design rubric: the brief must hand over a usable palette and exactly one
// prompt the user can paste, with its exclusions.
import { item } from './textChecks';

const L = (ar, en) => ({ ar, en });

export function designRubric(text) {
  const hexes = new Set((text.match(/#[0-9a-f]{6}\b/gi) || []).map((h) => h.toLowerCase()));
  const blocks = [...text.matchAll(/```[^\n]*\n([\s\S]*?)```/g)].map((m) => m[1]);
  const avoid = blocks.length === 1 && /avoid\s*:|negative prompt|--no\b|تجنّب|تجنب/i.test(blocks[0]);
  return [
    item('fiveHex', L('5 ألوان بأكواد Hex', '5 Hex colours'), hexes.size >= 5, L(`ألوان Hex مختلفة: ${hexes.size}.`, `Distinct Hex colours: ${hexes.size}.`)),
    item('onePrompt', L('برومبت واحد فقط', 'Exactly one prompt block'), blocks.length === 1, L(`كتل البرومبت: ${blocks.length}.`, `Prompt blocks: ${blocks.length}.`)),
    item('avoidLine', L('سطر Avoid داخل البرومبت', 'Avoid line inside the prompt'), avoid, L('الممنوعات في سطر يبدأ بـ Avoid:.', 'Exclusions on a line starting with Avoid:.'))
  ];
}

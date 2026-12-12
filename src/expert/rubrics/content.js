// Content rubric: a post without a hook is not read, without a CTA it does
// nothing, without hashtags it is not found.
import { has, item } from './textChecks';

const L = (ar, en) => ({ ar, en });

export function contentRubric(text) {
  const tags = text.match(/(^|[\s(])#[^\s#.,،!?؟)]+/gm) || [];
  return [
    item('hook', L('خطاف افتتاحي', 'Opening hook'), has(text, /خطاف|الخطاف|الافتتاحية|جملة افتتاحية|hook|opener/i), L('جملة أولى تشد الانتباه.', 'A first line that grabs attention.')),
    item('cta', L('دعوة لاتخاذ إجراء', 'Call to action'), has(text, /CTA|دعوة|اضغط|شارك|علّق|علق|احفظ|تابع|جرّب|جرب|سجّل|سجل|الرابط|comment|share|save|follow|try|click|sign up|link/i), L('إجراء واحد واضح.', 'One clear action.')),
    item('hashtags', L('وسوم', 'Hashtags'), tags.length >= 3, L(`وسوم وجدتها: ${tags.length}.`, `Hashtags found: ${tags.length}.`))
  ];
}

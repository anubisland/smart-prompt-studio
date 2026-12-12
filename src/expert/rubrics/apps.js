// App rubric: the three parts a developer needs to start — scope, stack, plan.
import { has, item, listItems, sectionBody, tableRows } from './textChecks';

const L = (ar, en) => ({ ar, en });
const STACK = /stack|التقنيات|التقنية|التكنولوجيا|frontend|backend|الواجهة الأمامية|قاعدة البيانات|database/i;

export function appsRubric(text) {
  // Features come as a list or as a priority table; either counts.
  const body = sectionBody(text, /mvp|النسخة الأولى|المزايا|الميزات|features|must/i);
  const mvp = [...listItems(body), ...tableRows(body).slice(1)];
  const stackTable = tableRows(text).some((r) => STACK.test(r)) || tableRows(sectionBody(text, STACK)).length >= 2;
  return [
    item('mvpList', L('قائمة مزايا MVP', 'MVP feature list'), mvp.length >= 3, L(`مزايا مدرجة: ${mvp.length}.`, `Features listed: ${mvp.length}.`)),
    item('stackTable', L('جدول التقنيات', 'Tech stack table'), stackTable, L('جدول: الطبقة | التقنية | السبب.', 'A table: layer | technology | why.')),
    item('roadmap', L('خارطة طريق زمنية', 'Time-based roadmap'), has(text, /خارطة الطريق|خريطة الطريق|المراحل|مرحلة \d|المرحلة|الأسبوع|roadmap|phase|milestone|sprint|week \d/i), L('مراحل بأسابيع أو تواريخ.', 'Phases with weeks or dates.'))
  ];
}

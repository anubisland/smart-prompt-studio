// The expert block appended to every prompt: the studio's plan, the user's own
// vision, and the instruction to review and improve the plan before writing —
// ending with one "Expert note" blockquote line the studio can show.
import { tr } from './answers';

export const EXPERT_NOTE_LABEL = { ar: 'ملاحظة الخبير', en: 'Expert note' };

function planLines(plan, t) {
  const rows = plan.sections.map((s, i) => {
    const extra = [s.purpose, s.budget].filter(Boolean).join(' — ');
    return `${i + 1}. ${s.heading}${extra ? `: ${extra}` : ''}`;
  });
  const principles = plan.principles.map((p) => `- ${p}`);
  return [plan.title, ...rows, '', t('مبادئ الخبرة:', 'Expert principles:'), ...principles];
}

export function buildExpertBlock({ plan, vision = '', lang = 'ar' }) {
  if (!plan) return '';
  const t = tr(lang);
  const label = EXPERT_NOTE_LABEL[lang];
  const visionText = vision.trim();
  return [
    t('### خطة الخبير (أعدّها التطبيق قبلك)', '### Expert plan (prepared by the app before you)'),
    ...planLines(plan, t),
    ...(visionText ? ['', t('رؤية المستخدم للعمل (التزم بروحها):', "The user's vision for the work (honour its spirit):"), visionText] : []),
    '',
    t(
      'راجع هذه الخطة بخبرتك أولاً: حسّنها حيث تضعف أو تخالف رؤية المستخدم، ثم أنتج العمل كاملاً وفق الصيغة المطلوبة أعلاه (الصيغة أهم من الخطة عند التعارض).',
      'First review this plan with your own expertise: improve it where it is weak or conflicts with the user\'s vision, then produce the full work in the format required above (the format wins over the plan if they conflict).'
    ),
    t(
      `اختم ردك بسطر واحد فقط بهذا الشكل: \`> ${label}: …\` تلخّص فيه ما غيّرته في الخطة ولماذا.`,
      `End your reply with exactly one line in this form: \`> ${label}: …\` summarising what you changed in the plan and why.`
    )
  ].join('\n');
}

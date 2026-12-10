// Branding lines that mix Arabic and Latin text. In a right-to-left paragraph,
// neutral characters (spaces, •, |, /) between the two scripts get reordered,
// which scrambled the PowerPoint cover ("ANUBISLANDصانع…") and flipped slide
// numbers ("6 / 1"). Arabic goes first, and each separator is pinned to the
// right-to-left direction with a Right-to-Left Mark.

const RLM = '\u200F';
const SEP = (s, isArabic) => (isArabic ? ` ${RLM}${s}${RLM} ` : ` ${s} `);

export function brandKicker(workflowTitle, isArabic) {
  return isArabic ? `${workflowTitle}${SEP('•', true)}ANUBISLAND` : `ANUBISLAND${SEP('•', false)}${workflowTitle}`;
}

export function brandFooter(isArabic) {
  return isArabic
    ? `جسر البرومبت الذكي${SEP('|', true)}Smart Prompt Bridge`
    : `Smart Prompt Bridge${SEP('|', false)}جسر البرومبت الذكي`;
}

export function slideFooter(index, total, isArabic) {
  return isArabic
    ? `الشريحة ${index} من ${total}${SEP('•', true)}جسر البرومبت الذكي`
    : `${index} / ${total}${SEP('•', false)}Smart Prompt Bridge`;
}

import { describe, expect, it } from 'vitest';
import { placeholderHeadings, validateResponse } from '../quality/responseValidator';
import { describeIssue } from '../quality/issueMessages';

describe('template placeholders copied verbatim', () => {
  it('finds «عنوان الشريحة», «<…>» and «المحور الأول: ...» headings', () => {
    const text = '# عرض\n## عنوان الشريحة\n### **عنوان العمود الأول**\n## <عنوان الفكرة>\n## المحور الأول: ...\n## Slide Title\n## أثر التحول';
    expect(placeholderHeadings(text)).toEqual(['عنوان الشريحة', 'عنوان العمود الأول', '<عنوان الفكرة>', 'المحور الأول: ...', 'Slide Title']);
  });

  it('leaves real titles alone', () => {
    expect(placeholderHeadings('# أسماء الله الحسنى\n## المحور الأول: معنى الاسم\n## Title of Nobility in History')).toEqual([]);
  });

  it('reports the issue to the user with a fix hint', () => {
    const deck = '[LAYOUT: COVER]\n# عرض\n---\n[LAYOUT: BULLETS]\n## عنوان الشريحة\n- نقطة';
    const found = validateResponse(deck, 'presentations').find((i) => i.code === 'placeholderTitle');
    expect(found).toBeTruthy();
    expect(describeIssue(found, 'ar')).toMatch(/عنوان الشريحة.*محرر الشريحة/);
  });
});

import { describe, expect, it } from 'vitest';
import { buildPartPrompt, buildSynthesisPrompt } from '../books/bookPrompts';
import { assembleBook, buildDigest, isUsablePartReply } from '../books/bookAssembly';
import { parseMarkdownDocument } from '../utils/markdownParser';

const book = { title: 'البرهان', meta: 'الكرماني', focus: '' };
const part = { index: 2, titles: ['الباب الثاني'], words: 4000, text: 'نص الباب' };

const reply = (title) => `بالتأكيد! إليك:\n\n## ${title}\n### الفكرة المحورية\nفكرة ${title} ${'شرح '.repeat(30)}\n### القواعد والنقاط الأساسية\n- قاعدة ${title}\n### الشواهد والأمثلة\n- شاهد\n### المصطلحات والمفاهيم\n- **م**: ت`;

describe('buildPartPrompt', () => {
  const p = buildPartPrompt({ book, part, totalParts: 5, lang: 'ar' });
  it('states which part this is and embeds only that text', () => {
    expect(p).toContain('الجزء 2 من 5');
    expect(p).toContain('<<<PART_2\nنص الباب\nPART_2>>>');
  });
  it('asks for a length proportional to the part', () => {
    expect(p).toContain('720 كلمة');
  });
  it('has no empty book-detail lines when focus is missing', () => {
    expect(p).not.toContain('محور التركيز');
  });
  it('works in English', () => {
    expect(buildPartPrompt({ book, part, totalParts: 5, lang: 'en' })).toContain('part 2 of 5');
  });
});

describe('digest and assembly', () => {
  const parts = [{ titles: ['الباب الأول'] }, { titles: ['الباب الثاني'] }];
  const replies = [reply('الباب الأول'), reply('الباب الثاني')];

  it('digest keeps only core idea and points, labelled per part', () => {
    const d = buildDigest(replies, parts, 'ar');
    expect(d).toContain('[1] الباب الأول');
    expect(d).toContain('قاعدة الباب الثاني');
    expect(d).not.toContain('شاهد');
  });

  it('synthesis prompt carries the digest', () => {
    const d = buildDigest(replies, parts, 'ar');
    expect(buildSynthesisPrompt({ book, digest: d, totalParts: 2, lang: 'ar' })).toContain(d);
  });

  it('assembles overview + cleaned parts into one parsable document', () => {
    const doc = assembleBook({ overview: '# البرهان\nتعريف\n## الفكرة المحورية\nx', partReplies: replies, book, lang: 'ar' });
    expect(doc).not.toContain('بالتأكيد');
    expect(doc.indexOf('## الباب الأول')).toBeLessThan(doc.indexOf('## الباب الثاني'));
    expect(parseMarkdownDocument(doc).title).toBe('البرهان');
  });

  it('assembles without an overview using the book title', () => {
    expect(assembleBook({ overview: '', partReplies: replies, book, lang: 'ar' }).startsWith('# البرهان')).toBe(true);
  });

  it('rejects an empty or cut-off part reply', () => {
    expect(isUsablePartReply('قصير')).toBe(false);
    expect(isUsablePartReply(`${reply('x')}\n\`\`\`\nhalf`)).toBe(false);
    expect(isUsablePartReply(reply('x'))).toBe(true);
  });
});

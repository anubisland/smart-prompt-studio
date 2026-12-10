// Prompts for the book pipeline: one per part (map) and one final overview
// (reduce). Every part prompt is self-contained so each can go to a fresh chat
// and never overflows a free model's context window.

// Fixed headings let the app pull each part's core points back out for the
// final overview without asking the AI to re-read the whole book.
export const PART_HEADINGS = {
  ar: { core: 'الفكرة المحورية', points: 'القواعد والنقاط الأساسية', evidence: 'الشواهد والأمثلة', terms: 'المصطلحات والمفاهيم' },
  en: { core: 'Core Idea', points: 'Key Points & Principles', evidence: 'Evidence & Examples', terms: 'Terms & Concepts' }
};

const targetWords = (partWords) => Math.min(1200, Math.max(300, Math.round(partWords * 0.18)));

function describeBook(book, isAr) {
  const lines = [];
  if (book.title) lines.push(`${isAr ? 'الكتاب' : 'Book'}: ${book.title}`);
  if (book.meta) lines.push(`${isAr ? 'بيانات إضافية' : 'Details'}: ${book.meta}`);
  if (book.focus) lines.push(`${isAr ? 'محور التركيز المطلوب' : 'Requested focus'}: ${book.focus}`);
  return lines.join('\n');
}

export function buildPartPrompt({ book, part, totalParts, lang }) {
  const isAr = lang === 'ar';
  const h = PART_HEADINGS[isAr ? 'ar' : 'en'];
  const heading = part.titles.length ? part.titles.join(' — ') : isAr ? `الجزء ${part.index}` : `Part ${part.index}`;
  const words = targetWords(part.words);

  if (isAr) {
    return `أنت باحث علمي متمرّس تلخّص كتاباً على أجزاء. هذا **الجزء ${part.index} من ${totalParts}**، وستصلك الأجزاء الأخرى في محادثات منفصلة.
${describeBook(book, true)}

المطلوب: لخّص هذا الجزء وحده بأمانة كاملة، في حدود ${words} كلمة تقريباً.
- لا تكتب مقدمة عن الكتاب ولا خاتمة عامة؛ ستُجمع الأجزاء لاحقاً.
- انقل الآيات القرآنية والأحاديث والاقتباسات بنصّها الحرفي مع مصدرها (السورة ورقم الآية)، ولا تعِد صياغتها.
- لا تُضف معلومات من خارج النص.

التزم بهذا الهيكل حرفياً:
## ${heading}
### ${h.core}
(فقرة واحدة)
### ${h.points}
- (نقاط)
### ${h.evidence}
- (الشواهد والأمثلة النصية)
### ${h.terms}
- **المصطلح**: تعريفه

النص:
<<<PART_${part.index}
${part.text}
PART_${part.index}>>>

ابدأ مباشرة بالسطر «## ${heading}».`;
  }

  return `You are a senior researcher summarizing a book in parts. This is **part ${part.index} of ${totalParts}**; the other parts arrive in separate chats.
${describeBook(book, false)}

Task: summarize this part only, faithfully, in about ${words} words.
- No book introduction or general conclusion; the parts are merged later.
- Quote scripture, hadith and other quotations verbatim with their source; never paraphrase them.
- Add nothing that is not in the text.

Follow this structure exactly:
## ${heading}
### ${h.core}
(one paragraph)
### ${h.points}
- (bullets)
### ${h.evidence}
- (textual evidence and examples)
### ${h.terms}
- **Term**: definition

Text:
<<<PART_${part.index}
${part.text}
PART_${part.index}>>>

Start directly with the line "## ${heading}".`;
}

export function buildSynthesisPrompt({ book, digest, totalParts, lang }) {
  const isAr = lang === 'ar';
  if (isAr) {
    return `أنت باحث علمي متمرّس. لخّصنا كتاباً على ${totalParts} أجزاء، وهذه خلاصة الأفكار المحورية والنقاط الأساسية لكل جزء:
${describeBook(book, true)}

<<<DIGEST
${digest}
DIGEST>>>

اكتب **المقدمة التحليلية الشاملة** للكتاب فقط (سيضيف التطبيق تلخيص الأجزاء التفصيلي بعدها تلقائياً)، بهذا الهيكل حرفياً:
# ${book.title || 'عنوان الكتاب'}
سطر واحد يعرّف بالكتاب.
## الفكرة المحورية
> الفكرة الذهبية: جملة واحدة تلخّص رسالة الكتاب.
(فقرة)
## منهج الكتاب وبنيته
## جدول المحاور
| الجزء | المحور | أهم فكرة |
| --- | --- | --- |
## أهم الدروس والنتائج المستخلصة
## خطة تطبيق أو توصيات عملية

اعتمد على الخلاصة أعلاه فقط، وابدأ مباشرة بسطر العنوان.`;
  }
  return `You are a senior researcher. We summarized a book in ${totalParts} parts; here are the core ideas and key points of each part:
${describeBook(book, false)}

<<<DIGEST
${digest}
DIGEST>>>

Write only the **overview** of the book (the app appends the detailed part summaries after it automatically), in exactly this structure:
# ${book.title || 'Book Title'}
One line introducing the book.
## Core Thesis
> Key Insight: one sentence capturing the book's message.
(paragraph)
## Method & Structure
## Map of the Book
| Part | Theme | Key Idea |
| --- | --- | --- |
## Key Takeaways
## Action Playbook / Recommendations

Use only the digest above and start directly with the title line.`;
}

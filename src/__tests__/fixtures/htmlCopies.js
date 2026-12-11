// HTML as the chat apps' copy buttons put it on the clipboard, with the
// text/plain flavour that lost every #, - and ``` marker.

export const HTML_COPY_FIXTURES = [
  {
    name: 'chatgpt-ar-business-html',
    workflowId: 'business',
    html: `<div class="markdown prose"><p>بالتأكيد! إليك الخطة:</p>
<h1>خطة عمل: تطبيق توصيل وجبات صحية</h1>
<p>نموذج اشتراك شهري للموظفين</p>
<h2>الملخص</h2><p>تطبيق يربط المطابخ الصحية بالموظفين في المكاتب، ويقدم اشتراكاً شهرياً مرناً بأسعار تنافسية مع توصيل يومي في موعد ثابت.</p>
<h2>المؤشرات</h2><ul><li>38% | هامش الربح</li><li>1,200+ | مشترك في السنة الأولى</li><li>&lt;4 hrs | زمن تجهيز الطلبات اليومية</li></ul>
<h2>التكاليف</h2><table><thead><tr><th>البند</th><th>التكلفة</th></tr></thead><tbody><tr><td>التطوير (Development)</td><td>120,000</td></tr><tr><td>التسويق</td><td>60,000</td></tr></tbody></table>
<h2>التوصية</h2><p>نبدأ بحي تجاري واحد ونقيس معدل الاحتفاظ قبل التوسع.</p>
<p>هل تريد أن أضيف تحليل المنافسين؟</p></div>`,
    plain: 'خطة عمل: تطبيق توصيل وجبات صحية\nالملخص\nتطبيق يربط المطابخ الصحية',
    expect: { title: 'خطة عمل: تطبيق توصيل وجبات صحية', sections: 4, contains: ['1,200+', '<4 hrs', 'Development', '120,000'] }
  },
  {
    name: 'claude-en-design-html',
    workflowId: 'design',
    html: `<div><h1>Art Direction: Coffee Brand Mascot</h1>
<h2>Palette</h2><ul><li>Espresso <code>#3B2416</code></li><li>Crema <code>#E8C9A0</code></li><li>Mint <code>#9ED8C3</code></li><li>Paper <code>#FAF6EF</code></li></ul>
<h2>Recommended Prompt</h2><pre><div><span>prompt</span><button>Copy code</button></div><code class="language-prompt">Friendly coffee bean mascot, flat vector, espresso and crema palette, white background</code></pre>
<h2>How to Use</h2><p>Paste the prompt into your image tool and ask for one 1024×1024 image. Keep the palette when you make variations.</p>
<h2>Notes</h2><p>The mascot should read well at small sizes, so avoid thin lines and keep the face simple and expressive.</p></div>`,
    plain: 'Art Direction: Coffee Brand Mascot\nPalette\nEspresso #3B2416',
    expect: { title: 'Art Direction: Coffee Brand Mascot', sections: 4, contains: ['#9ED8C3', 'Friendly coffee bean mascot'] }
  }
];

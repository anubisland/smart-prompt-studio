# جسر البرومبت الذكي | Smart Prompt Studio — Anubisland

تطبيق ويب تقدمي (PWA) مجاني بالكامل (بدون أي تكلفة API) وثنائي اللغة (**العربية RTL افتراضياً** + **الإنجليزية LTR**) من تطوير **Anubisland**.

## الرابط المباشر
https://prompt.elwazir.org/ (mirror: https://anubisland.github.io/smart-prompt-studio/)

## كيف يعمل أسلوب «جسر البرومبت الذكي»؟
1. **اختر مسار العمل** من بين 7 مسارات احترافية (إعداد محاضرات ودروس، صانع عروض تقديمية، مصمم أيقونات وصور، مخطط برامج وتطبيقات، خطابات وتقارير وسيرة ذاتية، صناعة محتوى، بحث علمي وتلخيص كتب).
2. **اكتب فكرتك وأجب على 3-4 أسئلة ذكية سريعة** لتحديد الجمهور والنبرة والعمق ولغة المخرج.
3. **اختر نموذج الذكاء الاصطناعي المفضل لديك** (ChatGPT، Google Gemini، Claude، DeepSeek، Perplexity، Microsoft Copilot) واضغط **«نسخ البرومبت وفتح النموذج»**.
4. **عُد والصق رد الذكاء الاصطناعي** داخل الاستوديو ليحوّله فوراً إلى مستند منسّق أو عرض شرائح أو بطاقة بصرية جاهزة للتصدير المباشر كـ:
   - **Word (`.docx`)** بدعم كامل للغة العربية RTL
   - **PowerPoint (`.pptx`)** بتصميم كحلي وذهبي فاخر مع ملاحظات المتحدث
   - **PDF (`.pdf`)** عالي الدقة
   - **صورة (`.png`)** عالية الجودة

## التشغيل المحلي
```bash
npm install
npm run dev
```

## البناء للإنتاج والاختبارات
```bash
npm ci
npm test
npm run build
```

## Hosting

Served at https://prompt.elwazir.org (self-hosted). Deploy with `scripts/deploy_elwazir.sh` (builds with `npm ci && npm run build`, then rsyncs `dist/` over the Cloudflare Access SSH tunnel). The GitHub Pages workflow is unchanged; the Vite `base` is relative (`./`), so the same build works at both paths.

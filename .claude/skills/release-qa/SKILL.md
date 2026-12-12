---
name: release-qa
description: Mandatory end-to-end check before any change to Smart Prompt Bridge (جسر البرومبت الذكي) is reported as done, opened as a PR, or merged. Use whenever prompts (src/skills), reply handling (src/quality, src/clipboard, src/books), parsing (src/utils/markdownParser.js), the studio preview, or exports (src/utils/exporters.js and friends) change, and whenever the owner reports a visual or content problem.
---

# Release QA — no "please try it" before this passes

The owner tests the app by picking a card, running the prompt in a real AI
chat, pasting the reply back and opening the exports. Every bug they found
came from that loop, not from unit tests with our own clean demo replies.
So no change is "done" until **we** have run that loop ourselves.

## Steps (all required)

1. **Unit tests and build** — `npm test` and `npx vite build` pass.
2. **Prompts** — generate the real prompt for every card × topic:
   `QA_DIR=<scratch>/qaN npm run qa:prompts` (matrix in `qa/e2e/matrix.js`:
   general, Islamic/heritage, technical-mixed topics for all 8 cards).
   Add a topic to the matrix whenever a user report shows a new kind of content.
3. **Real replies** — each prompt is answered by an independent agent that
   has only the prompt (it acts as ChatGPT would). Never hand-write replies.
   Write them as `<topic>-<card>.reply.md` in QA_DIR.
4. **Grade** — `QA_DIR=... npm run qa:grade` runs every reply through the
   app pipeline, exports PPTX and DOCX, and checks them against
   `qa/e2e/contentRules.js` and `qa/e2e/officeChecks.js`. Target:
   **0 `fail` findings**. Each `warn` is looked at and either fixed or
   listed in the report to the owner as a known limit.
5. **Look at the files as the owner would** —
   `powershell -File qa/e2e/render-office.ps1 -QaDir <QA_DIR>` renders every
   deck in PowerPoint and every document in Word. Open every contact sheet
   and the first pages of every document. Anything a reader would notice
   (overflow, reversed text, verse formatting, empty or redundant slides,
   tiny text) is a bug even if no rule caught it — fix it and **add a rule**
   to `contentRules.js` / `officeChecks.js` so it is caught next time.
5b. **Expert review and council** — the grader writes each reply's expert
   checklist (`expert.items`) and note into report.json: target 0 expert
   fails and a note on every reply; a fail is either a real content gap (the
   rubric is right) or a rubric false negative (fix the rubric + add the
   reply shape as a test). For the council, put `<name>.reply1.md` /
   `reply2.md` (two different models) in a folder, run
   `COUNCIL_DIR=... COUNCIL_STAGE=merge npm run qa:council`, have an agent
   answer each `<name>.merge.prompt.txt` into `<name>.merged.md`, then
   `COUNCIL_STAGE=judge`: the merge must pass at least as many criteria as
   the best input and keep every verse verbatim (the run fails otherwise).
6. **Preview** — check at least one Arabic deck and one document in the
   browser preview (slides view, document view, slide editor tabs).
7. **Independent review** — a separate reviewer agent reviews the diff
   (org Rule 2 whenever pasted text is parsed differently).
8. **Report** — tell the owner what was checked (cards × topics, files opened),
   what was found and fixed, and any known limit. Never ask the owner to
   "try it" to find bugs; their test is the acceptance, not the QA.

## Rules that already exist (do not regress)
- Verses: ﴿ ﴾ with full diacritics + [سورة: آية]; only real surah names
  are auto-converted (`src/quality/surahNames.js`); hadith in « » with source.
- Arabic runs tagged `ar-SA`; Office-safe fonts (`officeFonts.js`).
- Tables paginate; separate tables stay separate; dense two-column slides split.
- A stray `---` in a non-deck reply is not a slide break.
- Known PowerPoint limits (warn, not fixable from the file): "3D" or hex
  codes inside an Arabic line, brackets that start in Latin then Arabic.

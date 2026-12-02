# Maintenance log

## 2026-11-30 — role-based onboarding and homepage demo

- Added public onboarding with student/parent and educator entry cards, role-sensitive navigation, personalized student settings, and teacher/student quick links.
- Student mode uses a single self-profile, independent browser storage, and a separate authenticated workspace row. Legacy teacher state and the owner-only prepared lessons remain accessible only in teacher mode of the owning account. Explicit role selection is not teacher verification or teacher/student account linking.
- Homepage includes a 40-second captioned illustrated walkthrough (MP4 with byte-range support and poster); no private records appear in the video.
- Verified account and role state separation, poster and range requests, and all previous regressions. Managed preview did not support this pre-existing Worker-only project; browser QA to be performed against deployed site where available.

## 2026-11-30 — Groups 32–46

- Added all 15 topic checklists, totaling 778 entries and 2,334 original questions. Combined topic collection: 45 groups, 2,730 entries and 8,190 questions; Group 18 remains unavailable.
- Added independent contextual cloze tasks with contrast options for key exam vocabulary, plus guided cloze, English meanings and reverse definitions. Textbook typo calender corrected to calendar.
- Latest-group browsing now defaults to Groups 32–46; Groups 1–10, 11–31 and the complete collection remain accessible. Existing word/question IDs and learner records remain unchanged.
- Verified all printed group counts, unique question IDs, four choices per question, integration, previous bank preservation, build, and existing regression suite.

## 2026-11-30 — high school topic expansion

- Added all 20 uploaded textbook checklists (Groups 11–17 and 19–31, with Group 18 not supplied): 1,350 entries, 4,050 original questions. Totals: 30 topics, 1,952 entries, 5,856 questions.
- Original English definitions, Chinese meanings, example sentences, guided cloze and English definition lookup; 51 priority words receive an independently written clue-rich passage. British/American variants are linked where provided. Existing context-lab progress IDs and student storage are unchanged.
- Topic browsing now opens on the latest groups, with switches to earlier groups and the full collection.
- Verified the source counts, distinct vocabulary and question IDs, four unique choices per question, aliases, old topic preservation, build, and existing authorization/persistence/lookup regression suite. Browser interaction QA not yet performed.

## 2026-11-29 (v25 baseline; next release)

- Baseline source: `0cdf559cb9b028dcc729180190f7ce60afcc7b38` (published v25).
- Context Lab session completion now identifies missed or assisted items and offers a single targeted practice round. Question rotation uses the existing attempt counter; imported single-question items may repeat. Immediate success does not replace the scheduled spaced review.
- Scope: client-side session UI and regression tests only. Existing storage keys, server, access policy, migrations and course content unchanged. No production student records used for testing.
- Verified: build, JS syntax, isolated regression suite including recap selection, one-round limit, topic bank, authorization, persistence and lookup behavior. Browser interaction QA not performed.
- Design inspiration: Quizlet's recall-based spaced review and Anki's relearning steps; implementation is original and uses the existing Pathless scheduler.
- Next: browser QA of recap on mobile, then consider a small beginner diagnostic with non-punitive mistake classification. No unfinished migration or authorization changes.
- Production: https://pathless-english-demo.kyleforarsenal.chatgpt.site/

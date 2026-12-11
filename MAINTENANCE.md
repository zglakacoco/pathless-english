# Maintenance log

## 2026-12-12 — Economics gap-word backfill merged + CPI name normalised (branch muse/gap-backfill-merge)

- The five economics gap words that passed Grok QA (batch 1: entrepreneur, tariff, quota, substitute; batch 2: merger) are integrated. `backfill-bank.json` gains the 5 rows in WORDS format + POS `n`: bank 2,090 → 2,095 words (8,360 → 8,380 backfill questions; site total 9,278 → 9,298). The other batch-1 candidates stay out per Grok rulings (inflation/deflation/productivity/depreciation/labour withdrawn; subsidy already in bank; immigration synonym ruled non-substitutable).
- Lexicon: none of the five had entries; minimal teaching entries (definition/Chinese/example from the textbook glossary, IPA, empty reference fields — no licensedGuide/licensedSenses, since the content is not Vocabulary.com's) added to lexicon-e/t/q/s/m shards; `lexicon-index.json` 3,058 → 3,063.
- Pack practice landings in `pack-lessons.json`: entrepreneur → L2, substitute → L6, tariff + quota → L34 (all moved out of pendingPractice, count 2, source backfill); merger → L18 (it was a key term there but had no pendingPractice entry). All five lessons were at the 6-word/12-question cap, so one word was displaced in each: L2 profit (practised in L7/L12/L20 as well), L6 fashion (subset of taste, the demand determinant), L34 currency (core of L35/L36) and competition (practised in six lessons), L18 expand (generic verb, not a key term). Remaining pendingPractice words stay as self-check cards.
- CPI naming normalised to the standard term: "consumer prices index" → "consumer price index" (4 places in pack-lessons.json: L28 text ×2, term card, concept check; verified the site copy otherwise matched the local source exactly).
- No test assertions hard-lock these counts, so `scripts/test.mjs` is unchanged. Verified: `node scripts/build.mjs` and full `node scripts/test.mjs` pass. Merging does not deploy; GPT publishes via Sites as usual.

## 2026-12-10 — IGCSE Economics course pack frontend (branch muse/econ-pack-frontend)

- New student feature 「经济学课包 · 章节精读」 implementing pack spec v1.2 (data produced by muse, student-perspective QA by Grok; all 36 lessons finalized in the room). Entry card on the 学科能力 (subjects) page after #subjectChoices; opens a new `#econ-pack` page (added to roles.js studentPages with parent subjects, and to ui-refresh.js parentOf).
- New files: `site-assets/pack-reader.js` + `pack-reader.css` (browse 6 units / 36 lessons with per-lesson completion state; lesson view with tap-any-word lookup, term highlights + term cards, figure rendering, vocab practice, concept checks, cross-lesson chips), `site-assets/pack-lessons.json` (the 36-lesson pack data, verbatim copy of the finalized delivery), and the 9 lesson figure SVGs (ppc / demand / supply / equilibrium / price-change / ped / pes / ac-curve / er diagrams).
- Lesson interactions reuse the shared ledgers: word lookups and vocab-practice answers record into PathlessMastery with source `econ-pack` (same Leitner profile as 我的精读）; practice questions pair exactly like my-reading (topic-group questions first, else PathlessBackfill.reading(word), kinds definition/synonym/fill, 2 per word); words without questions (incl. all pendingPractice gap words) get a term/guide self-check card. Concept checks are authored per lesson and never touch Mastery. Pack progress is one new PathlessStorage key `pathless-manual-<learner>-pack-v1` ({lessons:{id:{done,conceptRight,conceptTotal,at}}}), so it syncs with the account like other `pathless-manual-` keys.
- `scripts/build.mjs`: added `svg: 'image/svg+xml'` to the asset types map (SVGs were previously skipped silently); the worker now serves the 9 figures at `/<name>.svg`.
- No existing data/bank files changed. Verified: `node --check` on the new/edited JS, `node scripts/build.mjs`, full `node scripts/test.mjs` pass (same result on a pristine origin/main checkout), plus a worker smoke test: /pack-lessons.json (36 lessons, 6 units), all 9 SVGs as image/svg+xml, pack-reader.js/css, and the roles/ui-refresh `econ-pack` wiring all serve correctly. Not yet published — merging does not deploy; GPT publishes via Sites as usual.
## 2026-12-10 — Backfill bank: abortion / gay rows restored (by muse)

- The user ruled (2026-12-10) that the two Phase 1 rows held out of PR #18 pending a decision — `abortion` and `gay` — stay in the bank exactly as generated. `backfill-bank.json` is regenerated from the verified `rows-all.json` order with the two rows back at their original positions (POS fields from `backfill-pos.json`: abortion n, gay adj). Bank grows 2,088 → 2,090 words (8,352 → 8,360 servable backfill questions); no other row changed.
- Verified: `scripts/build.mjs` and the full `scripts/test.mjs` suite pass. A GitHub push does not deploy; publishing is via the current Sites route.

## 2026-12-08 — Seven-ability question bank, rebased onto main 716762a (by muse)

- Rebased the seven-ability self-test bank (176 → 336 core questions; all 40 core words covered by 词义识别、语境理解、近义替换、搭配辨析、拼写、听音辨词、知识迁移) onto main 716762a (PRs #16/#17/#18 merged). The v4 patch was based on d64392d and no longer applied; the rebase keeps PR #17's dictation rule (listening items are typed dictation, not multiple choice) and PR #18's backfill bank untouched.
- Core 语境填空/语境多义 fold into 语境理解; the skill-bank expansions keep their own types, so the type filter still lists all nine. Vocabulary camp gains a 近义替换 (synonym) mode alongside the existing six.
- Note: if merged, the in-site self-test total rises by 160 in a browser (336 core − 176 existing: 40 collocation + 40 transfer + 40 spelling + 40 listening; the listening items are generated only where speechSynthesis exists, as before); Grok would need to re-lock its evaluation after this lands. Merging is still awaiting the user's decision.
- Verified on 716762a: `node --check` on both files, `scripts/build.mjs`, and the full `scripts/test.mjs` regression suite pass. Browser interaction QA not yet performed. A GitHub push does not deploy; merging is via PR, publishing via the current route.

## 2026-12-06 — Licensed examples integration (branch muse/licensed-examples)

- Added `licensedExamples` (Vocabulary.com "Examples from books and articles", fetched from the corpus.vocabulary.com examples feed; source data `licensed-examples.jsonl`, 5,496 words scraped) to 3,057 of the 3,058 lexicon entries across all shards, 5 examples per word (15,274 items total); each item is {text, title, author, date, url} with date as a 4-digit year and url the article source link where available (Gutenberg items link to gutenberg.org/ebooks/<id>). Items with a book/article title were preferred when choosing the 5.
- The one entry without examples is `id number`: Vocabulary.com returns no examples for it. The other two words with no examples (oceania, ottawa) are not shard entries. 2,436 further scraped words are not shard entries; their examples stay in the data file only, for future entry-building / 精读 use.
- No other field of any entry changed (verified by deep-equality against the pre-patch shards after stripping the added key, on all 26 shards, including byte-level re-serialization).
- Verified: `node scripts/build.mjs`, full `node scripts/test.mjs` pass. Frontend rendering is on Claude's branch `feature/licensed-examples` (5 examples per word, target word bolded, attribution line under each).

## 2026-12-06 · Reading warmup (v54, based on v53)

Student entry → 我的精读 → 先练三题. Three original passages test meaning and textual evidence separately. Results stay in the open exercise. The return action restores the passage draft. Build, full regression suite and two-step interaction test passed with synthetic inputs. Site: https://pathless-english-demo.kyleforarsenal.chatgpt.site/. Follow-up: observe which clue choices confuse beginners before expanding the set.
## 2026-12-06 — Licensed senses integration + 120 new shard entries (branch muse/licensed-senses)

- Added `licensedSenses` (Vocabulary.com senses: pos / definition / examples / synonyms, from the full structured re-scrape `full-defs2.jsonl`, 5,351 words with senses) to 2,793 existing lexicon entries across all shards; no other field of existing entries changed (verified by deep-equality against the pre-patch shards after stripping the added keys), except the two items below.
- `charge` (lexicon-c): removed "bill" from the synonym list of the WordNet reference sense "demand payment" in `s`, so bill no longer appears anywhere on the charge entry page (Grok audit finding). All other reference senses untouched.
- `issue` and `program` already had shard entries but no guide; Vocabulary.com does have guides for both (checked live: short + long blurbs present), so `licensedGuide` was added to both from the live pages.
- Added 120 new full shard entries for high-frequency words that were only in the offline dictionary (or missing entirely): selected from `word-levels.json` by COCA frequency (frq ≤ 3,000 or Gaokao syllabus), excluding the closed-class function-word list from the key-word spec, lowest frequency rank first, capped at 120. Teaching rows come from the words' existing `dictionary-core.js` entries; 110 of the 120 also carry `licensedGuide` from the scraped corpora, all 120 carry `licensedSenses`, 117 carry IPA and 75 carry ECDICT word forms. All 120 were added to `lexicon-index.json` (now 3,058 words), so they are searchable through the normal shard lookup.
- Grok's named words: **important** — full entry (teaching row, guide, 5 senses). **however** — was missing from both the shards and the offline dictionary; full entry built from a fresh Vocabulary.com scrape (guide + 4 senses) with an original teaching row. **although** — full entry with senses, but no `licensedGuide`: Vocabulary.com has no guide blurb for it (corpus status "unblurbed"). **because** — full entry with senses, but no `licensedGuide`: the corpus record is "not_found" (Vocabulary.com publishes no guide for it). **therefore** — full entry (teaching row, guide, 2 senses).
- New words: say, take, come, want, give, tell, good, ask, really, put, let, seem, help, start, again, hold, bring, mother, area, young, four, side, far, important, father, away, political, among, bad, almost, continue, five, learn, real, social, together, guy, remember, maybe, toward, able, love, including, appear, actually, probably, wait, serve, send, death, yeah, perhaps, economic, leader, whole, finally, free, hope, drive, true, federal, receive, building, player, especially, event, eat, street, quite, piece, news, certain, simply, catch, attention, republican, nearly, hundred, likely, congress, medical, wrong, officer, performance, fill, blood, upon, movement, enter, common, natural, response, dead, tv, stock, despite, treatment, happy, occur, media, ready, simple, pressure, meeting, determine, whatever, cup, particularly, indicate, growth, everybody, election, analysis, environmental, ok, strategy, however, although, because, therefore.
- Verified: shard deep-equality check (above), `node scripts/build.mjs`, full `node scripts/test.mjs` pass.

## 2026-12-06 — Synonym restore after full-definitions recheck (muse)

- Re-scraped the full (untruncated) vocabulary.com definitions for the 8 words whose `definitions` synonyms were validated earlier (charge, consider, close, maintain, responsibility, capital, interest, require) and re-checked every cleared synonym at sense level.
- Restored 4 synonyms that vocabulary.com lists for the matching sense and part of speech: consider → regard (opinion sense); close → near (space/time), tight (small margin), shut (verb).
- Kept cleared: charge → bill (listed by vocabulary.com for "demand payment", but bill's teaching entry has no verb sense and the user rejected it), fee (not listed as a charge synonym), recharge (only a subtype under "load"), rush (listed only for the noun "thrill" sense, not the verb sense shown); consider → examine, maintain → service / insist, responsibility → accountability (none listed by vocabulary.com for the matching senses).
- Verified: `scripts/build.mjs` and full `scripts/test.mjs` pass.

## 2026-12-04 — Reading-case stem fixes (infer / concede)

- `reading-cases.js`, infer （知识迁移）: the old stem asked students to spot "an inference from indirect evidence" without ever showing the word. Rewritten so the passage first uses inferred in a warm-engine scene, then asks which other sentence shows someone working something out from a clue; options and per-option feedback rewritten to match (observation / hearsay / instruction as distractors).
- `reading-cases.js`, concede （近义替换）: question "Which verb preserves her position?" replaced with "Which word is closest in meaning to [conceded] here?"; options and feedback unchanged. The word stays at band 3 (senior level).
- `skill-bank.js`: the infer evidence prompt "What indirect evidence supports the conclusion?" replaced with "Which clue helps you work out what happened?" — same fix direction, avoids the inference/indirect-evidence terminology for junior students.
- Source: Grok's student-perspective walkthrough of the published preview (2026-12-04). Verified: `node --check`, `scripts/build.mjs`, full `scripts/test.mjs` pass.

## 2026-12-04 — Offline dictionary expansion (+2,557 entries, on 7f11e6c)

- Expanded `site-assets/dictionary-core.js` from 166 to 2,723 entries. All 2,557 additions are headwords verified absent from both the merged word-tools lexicon and the learner-lexicon index (2,938 entries) on main 7f11e6c, so every addition is newly searchable.
- Composition: Gaokao syllabus gap words (Chinese meanings and parts of speech aligned to the syllabus wordlist) plus extension words frequent in Gaokao reading and cloze passages, selected from CET-4/CET-6 tagged ECDICT entries by corpus frequency; spelling variants of existing entries were excluded and do not count.
- English definitions are original editorial explanations in the existing dictionary style; no scraped dictionary text is used.
- Verified: count and uniqueness, zero overlap with the main searchable inventory, `node --check`, `scripts/build.mjs`, and the full `scripts/test.mjs` regression suite pass. Browser interaction QA not yet performed.
## 2026-12-04 — UI refresh and new homepage walkthrough (branch claude/ui-refresh)

- New layer `site-assets/ui-refresh.css` + `ui-refresh.js`, loaded last; no question-bank scripts or dictionary data changed. Existing buttons are moved rather than recreated, so their handlers and routes are unchanged.
- Global: anchored pages stop below the pinned header (sign-in bar and the subjects scenario notice were hidden under it); one palette (teal for actions, amber reserved for rewards); serif only for English words, examples and reading text; English-only eyebrow labels hidden, mixed labels keep the Chinese part; styled selects; compact header on phones.
- Homepage: four sections — hero with the two entrances, walkthrough video (video first on phones), "怎么学" three steps (replaces methodology, comparison and programs blocks), educator.
- English learning: search box with lexicon-index suggestions at the top (Enter opens the best match), daily word as a slim line, training camp folded into the shortcut tiles, duplicate dark banner removed, all-zero stats hidden until there is activity, answer targets ≥ 48px, explanation scrolled into view after an answer, small motion on feedback and rank changes (respects reduced motion).
- Subjects: single dark title banner (Economics Studio entry is a light card), scenario-practice notice moved under the course entries, stats in one row on phones.
- `pathless-demo.mp4` / `demo-poster.jpg` replaced: 52 s, 1280×720, recorded from the refreshed interface with demo data only, burned-in Chinese subtitles, no audio yet. **Update (Dec 4):** now English voiceover (TTS by muse, one file per line) with burned-in bilingual subtitles (English over Chinese); Kyle approved the voice. English lines at the same start times: 3.4 Separate entrances for students, parents, and teachers. · 7.1 A word goes from new to known in three steps. · 10.8 New word? Look it up at the top. · 15.8 Guide, meanings, examples — one page per word. · 20.8 Then test it in new question types, with instant explanations. · 25.2 Get one wrong, and it returns in a different form. · 29.6 On mobile too: search, challenge, review. · 37.2 Teachers get profiles, a skill matrix, and next-lesson picks. · 44.8 Plus English for economics, politics, history, and math. Each voice line starts 0.15 s after its subtitle; all fit their windows. Audio: AAC mono 96 kb/s, mean −24 dB. **Update (Dec 4, later):** promo remade as motion design (Kyle's feedback: low quality, choppy, no motion). Source is `tools/promo-video/film.html` (one HTML page, `seek(t)` draws any moment); `render.py` screenshots 30 fps at 1920×1080, then `ffmpeg -framerate 30 -i frames/f%05d.jpg -i vo.wav -c:v libx264 -crf 20 -tune animation`. 48 s; same English voice files, now starting at 3.4 / 7.2 / 10.9 / 14.3 / 19.3 / 24.3 / 28.6 / 33.1 / 38.6 s; bilingual subtitles are drawn inside the page. On-screen content is real site data (consider entry, credit … to question, seven-skill matrix). Subtitle / voiceover script (start time · line): 3.4 学生和家长、老师，各有自己的入口。 · 7.1 一个词，从遇见到会用，分三步。 · 10.8 遇到生词，在顶部直接查。 · 15.8 导读、义项、例句，一页看懂一个词。 · 20.8 再换着题型验证：答完马上看解析。 · 25.2 答错的词，会换一种题型再测一次。 · 29.6 手机上也一样：查词、挑战、复习。 · 37.2 老师这边：学生档案、能力矩阵、下一课推荐。 · 44.8 还有经济、政治、历史、数学的学科英语。
- Verified: build and full regression suite; browser QA at 1440×900 and 390×844 with a local server that injects the same boot state as the Worker (home, learning, dictionary search, self-test answer flow, subjects, About, teacher workspace; homepage buttons route as before). Not yet checked on the deployed Sites preview.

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

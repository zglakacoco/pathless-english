# Pathless English · 无径英语

## Pathless 6 · 每日一词与语境复习

[每日一词](https://pathless-english-demo.kyleforarsenal.chatgpt.site/?role=student) · [分层训练](https://pathless-english-demo.kyleforarsenal.chatgpt.site/?role=student&studio=path) · [熟词僻义](https://pathless-english-demo.kyleforarsenal.chatgpt.site/?role=student&studio=focus) · [数据与验收说明](docs/word-workbench.md)

8,159 个词头中已有 **1,002 个深度多义词**，覆盖 4,005 个义项与 16,020 条原创语境。初中、高中和托福 / 雅思分别编写例句。熟词僻义专项精选 621 词、960 个重点用法。90 篇每日一词提供英文简释、短文、义项对照与单题练习。

答后保留语境和选项，复习栏展示对应义项、英美音标及设备朗读、掌握证据、优先级和下次复习。读音播放取决于设备。点开词条或刚看过释义后的练习按辅助作答记录。参见[个人间隔模型与上版验收记录](docs/learning-paths.md)。

## Pathless 4 · 词汇进阶

[开始词汇进阶](https://pathless-english-demo.kyleforarsenal.chatgpt.site/?role=student&studio=atlas) · [练习机制、内容口径和验证方法](docs/atlas-v4.md)

进阶库包含 **8,159 个英文词头**。每词有两条原创语境，第一条支持辨义、选词和拼写，第二条留给间隔复习。另有 160 道搭配题和 112 个线索精讲。可自行选择每轮词数和新词难度。学习面板分别显示独立作答、辅助、订正及延迟表现。初始难度和复习间隔使用可检查的规则，尚未根据真实学生数据校准。

## 语境学习工作台

[体验智能词汇练习](https://pathless-english-demo.kyleforarsenal.chatgpt.site/?role=student&studio=words) · [我的词表](https://pathless-english-demo.kyleforarsenal.chatgpt.site/?role=student&studio=lists) · [双篇精读](https://pathless-english-demo.kyleforarsenal.chatgpt.site/?role=student&studio=read) · [教师课堂](https://pathless-english-demo.kyleforarsenal.chatgpt.site/classroom?role=teacher)

[学习证据、教学设计、功能边界和测试](docs/learning-studio.md)

## 本机课堂试用

在已安装 Node.js 24 的环境下，解压后在本目录执行 `bash Start-Pathless.command`，打开 [本机演示](http://127.0.0.1:4173/demo)。本机试用仅使用虚构账号，与正式站分开。无需安装依赖。按 Control+C 停止。

- [试用步骤、验证记录、迁移与回退](docs/classroom.md)
- [四行示例词表](examples/classroom.csv)

## Original project

Source of https://pathless-english-demo.kyleforarsenal.chatgpt.site/

## Development

Requires Node.js. No package installation is required for the included build and tests.

```sh
node scripts/build.mjs
node scripts/test.mjs
```

- `site-assets/`: frontend HTML, CSS, JavaScript and images.
- `worker/`: server code and lesson content.
- `drizzle/`: database migration definitions; no live records included.
- `.openai/hosting.json`: existing Sites project and storage binding configuration.
- `MAINTENANCE.md`: implementation and validation notes.

## Collaboration

Use a separate branch for each change and submit a pull request or patch. Keep secrets, local environment files and learner records out of Git. Codex integrates reviewed changes and publishes through the existing Sites project. A GitHub push alone does not deploy this site.

Current public source baseline: Sites v69, commit `06da61a756114204d43c919891cb4e7b41ccd988`. The public build uses demo profiles, an empty private lesson archive and an optional deployment-only OWNER_EMAIL. Vocabulary.com guides are included under separate authorization.


### Sites v69 release notes

Public implementation `ecbc125a5b5b05fd88f51ba4ed8aa26bc4d2aa1e`. Students can revise the meaning and supporting phrase before submitting a reading warmup answer. The summary distinguishes first judgments from revisions, and a corrected first mistake still receives fresh-context practice.

### Sites v68 release notes

Public implementation `d7a92f4e9cf6ae0127bb03ddb669c20082a81631`. Keeps the word and date in view when speech buttons receive focus, provides a second regional voice when available, and uses independent study examples for the featured meaning in dictionary lookup. See [coverage and live checks](docs/word-workbench.md).

### Sites v67 release notes

Public implementation `e356926d33d718a4db90143c4a1dc1a1c34cd718`. Pathless 6 introduces 1,002 polysemous headwords with 16,020 graded contexts, a focused track for 960 meanings, 90 original daily features, and a two-panel review with evidence and study priority controls. Deployed source `dca065a9fc27407d69dae8cc7138c176aaa09e39`.

### Sites v66 release notes

Public implementation `7c77daa7c3027c2c1361ca67f0b5db28c62daf2e`. Three selectable reading paths share persistent per-meaning progress. A learner can mark a contextual cue, compare the exact two meanings they confused, and check the pair later. The scheduler updates learner and skill estimates from independent delayed reviews. See [coverage, calibration assumptions and live checks](docs/learning-paths.md). Existing student profiles, classroom content and account storage remain separate from the public demo.

### Sites v65 release notes

Public implementation `40360c6c1267142e405d67992ee75f4048bc6593`. Pathless 4 adds 8,159 headwords, 16,318 authored contexts, 160 usage questions and 112 evidence notes. Students can adjust their round size and starting difficulty, see separate skill results, retry errors and defer questionable prompts. The previous practice history and classroom workflows are retained. See [counts, scoring rules and acceptance tests](docs/atlas-v4.md).

### Sites v64 release notes

Public implementation `ff8358ec40dd6657e0e0aa9d6dcf52ec07f5c5c6`. The home page includes an unscored three-context challenge for *draw*. The teacher, student and public home screens share the same entry points. The original dictionary review queue is labeled separately. See [browser acceptance cases and evaluation design](docs/learning-studio.md) for what has and has not been verified.

### Sites v63 release notes

Public implementation `903f196499299500a45d3fd0645e0f75373cf9aa`. Reopen the last round or review recent incorrect and assisted attempts from the student dashboard. The summary now shows the actual reference answer and correction. New regression checks verify the displayed answer text and persistence after reload. No database migration.

### Sites v62 release notes

Public implementation `0abd9e7dcbb3422609fc53d461135f498fecc149`. Personal lists now support paste or UTF-8 text, CSV and TSV files with manual sense confirmation. Reading recaps link to vocabulary practice. The library has 2,733 practice entries, including 36 selected senses with 144 authored questions. Two distinct transfer scenes allow another unseen check after an unsuccessful first attempt. Existing progress and classroom records are preserved. No new database migration.

### Sites v61 release notes

Public implementation `96294df150938c7243a01a99e61b587687d7eb7b`. Adds adaptive practice by sense with guided feedback, unseen-context checks, evidence-based reading, a private-text workspace and teacher plans based on assignment evidence. No additional database migration. Run `npm test` with Node.js 24 to exercise the full suite.

### Sites v60 release notes

The classroom workspace is now available to signed-in teachers and students. It uses an incremental migration with three separate tables for links, assignments and events. Classroom activity does not overwrite existing personal records. This version also integrates the paginated economics lessons and mobile answer bar from main. Public implementation commit `fe3b1d7fbf5aa9e481bdbc89a4be15badbfde304`.

### Sites v59 release notes

Published from GitHub `0119b6c34e3c3bef72b937f104d853c253abd169`. All 36 economics lessons now have four in-lesson checks and two optional challenges. **Existing conceptual review items keyed by `lessonId#index` become invalid. Students will see those old pending concept questions disappear once after the update.** Vocabulary self-tests now remember the learner's choice of 初中基础, 初中提高 or 高中 and allow switching at the top of the page.

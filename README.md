# Pathless English · 无径英语

## Pathless 5 · 分层训练

[进入分层训练](https://pathless-english-demo.kyleforarsenal.chatgpt.site/?role=student&studio=path) · [题库、个人间隔模型和线上验收](docs/learning-paths.md)

可选初中、高中或托福 / 雅思。8,159 个词头中已有 **192 个多义词** 提供四义对比，共 768 个义项和 3,072 个原创语境。可标记句中依据，针对实际误选的意思做对照练习。延迟独答会逐步调整个人复习间隔。初始分层和系数仍需真实学习数据验证。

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

Current public source baseline: Sites v66, commit `4acec5f415b3af708063ffee20d0f345c1a4d646`. The public build uses demo profiles, an empty private lesson archive and an optional deployment-only OWNER_EMAIL. Vocabulary.com guides are included under separate authorization.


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

# 重点词选取规则（篇章精读）

数据文件：`word-levels.json`（每词 `{frq, gaokao, band}`）、`question-index.json`（每词可出题数 + gap 清单）。

## 输入

- 篇章全文（老师/学生粘贴或上传的文本）。
- 学生自报词汇量 `V`（站内「我的学习设置」里的词汇量字段；未填时按年级给默认值：初一 1200、初二 1800、初三 2500、高一 3000、高二 3800、高三 4500）。

## 判定规则

把篇章切词并归一化（小写；用站内不规则词形表还原屈折形式）后，一个词成为**重点词**，须同时满足：

1. **在词库里**：该词存在于 `word-levels.json`（即站内词典能查到，点开有导读和释义）。
2. **超出学生当前水平**（满足其一）：
   - `frq` 不为空且 `frq > V`（词频排名在学生词汇量之外，大概率不认识）；或
   - `frq` 为空且 `gaokao = true`（无词频数据，但属于高考大纲词，按超纲处理）。
3. **不是功能词**：冠词、代词、介词、助动词、连词等封闭类词不选（见下方清单）。这类词靠语法学，不靠词条学。

## 排序与上限

- 每篇最多 **12 个**重点词。
- 按 **`(frq − V)` 从小到大**排序：离学生当前水平最近、略高于水平的词排在前面（i+1 原则——先学踮脚够得着的词，而不是最难的词）。`frq` 为空的词按 `(V + 1500)` 估算参与排序。
- 同一词在篇中出现 ≥3 次时，排序权重加分（等效 `(frq − V)` 减 300）：反复出现的词更值得先学。

## 配题

- 重点词确定后，按 `question-index.json` 查每个词的可用题目数（`core` 核心题库 / `topic` 主题题库 / `context` 语境语料，均为可直接生成的题目数）。
- 每词配 2–3 题，优先 `core`，其次 `topic`，再 `context`。
- 词在 `gap` 清单里（题库零覆盖）时，只展示导读、不配题，并记入待补题清单。

## 功能词清单（不选为重点词）

冠词：a, an, the
代词：i, you, he, she, it, we, they, me, him, her, us, them, my, your, his, its, our, their, mine, yours, hers, ours, theirs, this, that, these, those, who, whom, whose, which, what, myself, yourself, himself, herself, itself, ourselves, themselves, someone, anyone, everyone, something, anything, everything, one
介词：of, to, in, on, at, by, for, with, about, against, between, into, through, after, over, before, under, above, below, from, up, down, out, off, during, without, within, along, across, behind, beyond, plus, per, via
助动词/系动词：be, am, is, are, was, were, been, being, have, has, had, do, does, did, can, could, will, would, shall, should, may, might, must
连词与连接词：and, but, or, nor, so, yet, if, when, while, because, although, though, since, unless, until, as, than, then, thus, hence, however, therefore, moreover, furthermore, nevertheless, meanwhile, otherwise, instead, besides
其他高频功能词：not, no, yes, very, just, also, too, only, even, still, already, ever, never, always, often, once, there, here, how, why, where, all, any, some, each, every, both, few, more, most, other, another, same, such, own

## 数据说明

- `frq`：ECDICT 的 COCA 词频排名（越小越常用）；站内 5,495 个词条中 5,231 个有排名，其余为 `null`。
- `gaokao`：词在高考大纲词表（lailai 结构化版）中，或 ECDICT 带 `gk` 标签。
- `band`：由 `frq` 推导的粗分级（≤1500 → 1，≤3500 → 2，其余 → 3；无 `frq` 时高考词记 2、其余记 3）。`band` 只是备用分级，重点词判定以 `frq` 与 `V` 的直接比较为准。

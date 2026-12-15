#!/usr/bin/env python3
"""Build site-assets/zhongkao-words.json from the user's 中考 vocabulary workbook.

Source workbook (user-supplied, 《1600词》整理版):
  ~/workspace/pathless-zhongkao/初二英语词汇每日复习表 (1).xlsx
  sheet 每日词汇详解: Day,当日序号，单词，美式IPA，词性，核心释义，常见搭配，例句，同义词辨析，自测，错词订正，原表行号
  sheet 高频易混词辨析: 易混词组，核心区别，例句，中文翻译 (42 groups)

Level split by school stage （学段口径， user ruling 2026-12-15), disclosed
in the UI. Bands come from the full word-levels table at
~/workspace/pathless-reading-data/word-levels.json ({word: {frq, gaokao,
band}}); the repo copy site-assets/word-levels.json is compact
[rank, gaokao] and has no band, so each entry's band is baked into
zhongkao-words.json here (generated item band = the word's band):
  初中基础 = all 1,627 unique 中考 words (every entry level="basic")
  初中提高 = 初中基础 + 高中衔接词 (bridge list below)
  高中     = existing gaokao flag set, unchanged

Bridge （衔接词） rule, reproducible: gaokao-flagged, band 1, not in the 中考
workbook (316 candidates), minus BRIDGE_EXCLUDED (function/interjection/
abbreviation/profanity items unsuitable as junior stretch vocabulary). Of the
308 screened, 112 already carry questions in the practice corpus and ship in
the `bridge` list as-is. The other 196 get generated items from real site
lexicon data (site-assets/lexicon-*.json teaching senses: Chinese gloss +
example + IPA; POS matched to the taught sense, see bridge_entry) and ship as
`bridgeWords` entries in the same shape as `words` with bank:1, so
zhongkao-bank.js generates items for them under the same second-answer rules.
Words with no lexicon entry/gloss are NOT included and nothing is invented
for them (listed in meta.bridgeSkipped), so the 初中提高 range students
actually practise is 1,627 + 112 + len(bridgeWords).

`bank:1` marks words with no questions in the existing practice corpus
(practice.js WORDS + backfill-bank.json + colloc-bank.js keys +
skill-bank.js + reading-cases.js); zhongkao-bank.js generates items for those.
`special:1` marks entries unsuitable for generated items (slash pairs,
abbreviations like P.E./Ms./Mr./Mrs.); they stay in the word list for
range membership but get no generated questions.

Re-run: python3 scripts/build-zhongkao.py [path-to-xlsx]
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
XLSX = Path(sys.argv[1]) if len(sys.argv) > 1 else Path.home() / "workspace/pathless-zhongkao/初二英语词汇每日复习表 (1).xlsx"
BAND_SOURCE = Path.home() / "workspace/pathless-reading-data/word-levels.json"

import openpyxl  # noqa: E402

wb = openpyxl.load_workbook(XLSX, read_only=True)
rows = [r for r in list(wb["每日词汇详解"].iter_rows(values_only=True))[2:] if r[2]]
conf_rows = [r for r in list(wb["高频易混词辨析"].iter_rows(values_only=True))[2:] if r[0]]

if not BAND_SOURCE.exists():
    sys.exit(f"band source missing: {BAND_SOURCE} (full word-levels table with band 1/2/3)")
word_levels = json.loads(BAND_SOURCE.read_text())

# --- existing practice corpus word set (approximation of practice.js corpus) ---
sa = ROOT / "site-assets"
practice = (sa / "practice.js").read_text()
block = practice[practice.find("const WORDS=["):]
block = block[: block.find("\n];")]
corpus = {w.lower() for w in re.findall(r"^\['([^']+)'", block, re.M)}
corpus |= {r[0].lower() for r in json.loads((sa / "backfill-bank.json").read_text())}
corpus |= {w.lower() for w in re.findall(r'"([a-z][a-z \-\']*)":\[', (sa / "colloc-bank.js").read_text())}
corpus |= {w.lower() for w in re.findall(r"\[\s*'([a-z][a-z \-\']*)'\s*,\s*\d", (sa / "skill-bank.js").read_text())}
corpus |= {w.lower() for w in re.findall(r"\[\s*'([a-z][a-z \-\']*)'\s*,\s*'", (sa / "reading-cases.js").read_text())}

# Workbook glosses carry POS markers in many spellings, at the start and
# mid-gloss: "&v. 野餐", "n 小甜饼", "游泳，游；v. 游泳", "vt.& n. 提供",
# "modal.v. 可以", "a 无聊的", "＆v. 调查" (fullwidth &). Strip every marker
# that sits at the start or after ；;，,、 and is followed by Chinese text, a
# bracket, or another marker. Legit Latin inside a gloss (bad/ill的最高级，
# 复ones, X射线， T恤衫） is untouched because those words are not POS tokens.
_POS = r"(?:modal\.?\s*v|aux|vt|vi|adj|adv|prep|pron|conj|num|int|art|det|abbr|link|n|v|a)"
POS_MARKER = re.compile(
    r"(^|[；;，,、])\s*[&＆]?\s*" + _POS + r"(?:\.?\s*[&＆]?\s*" + _POS + r")*\.?\s*"
    r"[&＆]?\s*(?=[\u4e00-\u9fff（(…]|[A-Z][\u4e00-\u9fff]|$)",
    re.I,
)
# A lone leading & left behind by a stripped first marker ("& 无论什么").
LEADING_AMP = re.compile(r"^\s*[&＆]\s*(?=[\u4e00-\u9fff])")


def clean_gloss(gloss: str) -> str:
    g = (gloss or "").strip()
    for _ in range(6):
        g2 = LEADING_AMP.sub("", POS_MARKER.sub(r"\1", g)).strip()
        if g2 == g:
            break
        g = g2
    g = g.strip(" ；;")
    return g or (gloss or "").strip()


words = []
for day, _seq, word, ipa, pos, gloss, colloc, example, syn_note, *_rest in rows:
    w = str(word).strip()
    # Workbook has "january" lowercase; months/weekdays are proper nouns and
    # fill-in answers must keep capitalisation (April, not april).
    if w.lower() in {"january","february","march","april","may","june","july",
                     "august","september","october","november","december",
                     "monday","tuesday","wednesday","thursday","friday",
                     "saturday","sunday"} and "modal" not in str(pos).lower() and "aux" not in str(pos).lower():
        w = w.capitalize()
    wl = word_levels.get(w.lower())
    band = wl["band"] if wl else 1  # absent = foundation/function word
    level = "basic"  # 学段口径： every 中考 word is in 初中基础 (and 初中提高）
    special = bool("/" in w or re.fullmatch(r"[A-Za-z]\.([A-Za-z]\.)*", w) or w in {"Ms.", "Mr.", "Mrs.", "Dr."})
    entry = {
        "word": w,
        "ipa": (ipa or "").strip(),
        "pos": (pos or "").strip(),
        "gloss": clean_gloss(gloss),
        "collocations": (colloc or "").strip(),
        "example": (example or "").strip(),
        "synonymNote": "" if (syn_note or "").strip() in ("", "—", "-") else str(syn_note).strip(),
        "day": day,
        "band": band,
        "level": level,
    }
    if special:
        entry["special"] = 1
    if w.lower() not in corpus and not special:
        entry["bank"] = 1
    words.append(entry)

# --- 高中衔接词 (bridge) for 初中提高； see docstring for the rule ---
BRIDGE_EXCLUDED = {
    "a": "function word, already assumed",
    "oh": "interjection", "yeah": "interjection (colloquial)",
    "tv": "abbreviation", "per": "function word", "onto": "function word",
    "hell": "profanity-adjacent", "sex": "not junior stretch vocabulary",
}
zk_unique = {w["word"].lower() for w in words}
bridge_candidates = sorted(
    w for w, e in word_levels.items()
    if e["gaokao"] and e["band"] == 1 and w.lower() not in zk_unique
)
bridge_screened = [w for w in bridge_candidates if w.lower() not in BRIDGE_EXCLUDED]
bridge_in_corpus = [w for w in bridge_screened if w.lower() in corpus]
bridge_no_questions = [w for w in bridge_screened if w.lower() not in corpus]

# --- generated bridge entries from the site lexicon (real fields only) ---
# lexicon-?.json: {word: {t: [[enDef, zhGloss, pos, example, note, forms]...]
# (teaching senses), s: [[pos, enDef, [zh...], [examples], ...]...] (licensed
# senses), i: IPA}}. Use the first teaching sense with a Chinese gloss,
# preferring one that also has an example; never invent gloss/example.
# POS must match the taught sense (fill-in eligibility and same-POS
# distractors depend on it): teaching-sense POS if present, else gloss/enDef
# heuristics (every gloss segment ending 的 = adjective, "to ..." enDef =
# verb), else the licensed sense whose Chinese glosses overlap the teaching
# gloss, else the first licensed sense. Heuristics run before gloss-match:
# match-first mislabels average （一般的；平均的） as verb and affect/contact/
# vote as nouns; the all-segments-的 condition keeps chief （首领；主要的）,
# folk （人们；民间的）, lack （缺乏；没有足够的） as nouns.
lexicon = {}
for shard in sorted(sa.glob("lexicon-?.json")):
    lexicon.update(json.loads(shard.read_text()))

_POS_NORM = {"n": "n.", "noun": "n.", "v": "v.", "verb": "v.", "a": "adj.",
             "adj": "adj.", "adjective": "adj.", "r": "adv.", "adv": "adv.",
             "adverb": "adv."}


# Bridge fill-ins were audited item by item (all 165 generated, 2026-12-16;
# full re-audit after Grok #131694 flagged gain — "produced a small ___"
# also admits advantage — found 20 more clear second answers the first
# audit missed: category/industry, chairman/justice, conduct/ignore,
# conference/palace, crowd/unit, detail/lock, element/chemical mess,
# establish/support, goal/need, hire/contact, ignore/repeat,
# involve/discuss+win, measure/safety project, pattern/floral shape,
# rate/include, reform/educational space, suffer/shake, survive/examine,
# target/circular border, weapon/historical tree):
# lexicon examples are more generic than workbook examples, so abstract-noun
# blanks admit second answers the class rules cannot see (supply/measure,
# violence/freedom, attack/crime, audience/professor, shoot/destroy...).
# Words below had a clear or weak second answer (or ungrammatical
# distractors, score/brown) and get no fill-in; the rest carry fillOk:1.
# Re-audit this list if distractor pools or rules change.
BRIDGE_FILL_EXCLUDE = {
    "affair", "affect", "amount", "announce", "approach", "attack",
    "attitude", "audience", "author", "battle", "belief", "budget",
    "category", "chairman", "comment", "concern", "conduct", "conference",
    "conflict", "contract", "crowd", "deliver", "detail", "editor",
    "element", "equipment", "establish", "exist", "expert", "facility",
    "failure", "figure", "function", "gain", "gather", "goal",
    "hire", "ignore", "institution", "involve", "item", "justice",
    "limit", "loss", "measure", "observe", "opportunity", "pattern",
    "policy", "prevent", "principle", "property", "prove", "range",
    "rate", "reform", "relate", "remove", "replace", "score",
    "section", "series", "shoot", "source", "stage", "stare",
    "style", "suffer", "supply", "survive", "target", "theory",
    "threaten", "tradition", "version", "violence", "weapon",
}

# Manual sense overrides (Grok QA #131661): the lexicon's first teaching
# sense is not always the common one students should learn first.
# staff: lexicon teaches 五线谱 (music staff); common sense is employees.
# gain: example is a noun use, so pos must be n. (spelling hint follows).
BRIDGE_OVERRIDES = {
    "staff": {"gloss": "全体员工；员工", "example": "The school staff are friendly."},
    "gain": {"pos": "n."},
}


def bridge_entry(word):
    e = lexicon.get(word.lower())
    if not e:
        return None, "no lexicon entry"
    t = e.get("t") or []
    s = e.get("s") or []
    row = next((x for x in t if len(x) > 3 and x[1] and x[3]), None) \
        or next((x for x in t if len(x) > 1 and x[1]), None)
    if not row:
        return None, "no Chinese gloss in lexicon"
    gloss = clean_gloss(row[1])
    example = row[3].strip() if len(row) > 3 and row[3] else ""
    pos = row[2].strip().lower() if len(row) > 2 and row[2] else ""
    if not pos and all(seg.strip().endswith("的") for seg in re.split(r"[；;，,]", gloss) if seg.strip()):
        pos = "adj"
    if not pos and row[0].lower().startswith("to "):
        pos = "v"
    if not pos:
        for sense in s:
            if sense and len(sense) > 2 and any(
                    z and (z in row[1] or row[1] in z) for z in sense[2]):
                pos = sense[0]
                break
    if not pos and s and s[0] and s[0][0]:
        pos = s[0][0]
    entry = {
        "word": word,
        "ipa": (e.get("i") or "").strip(),
        "pos": _POS_NORM.get(pos, pos),
        "gloss": gloss,
        "collocations": "",
        "example": example,
        "synonymNote": "",
        "band": 1,
        "level": "advanced",
        "bank": 1,
        "bridge": 1,
    }
    if word.lower() not in BRIDGE_FILL_EXCLUDE:
        entry["fillOk"] = 1
    entry.update(BRIDGE_OVERRIDES.get(word.lower(), {}))
    return entry, ""


bridge_words = []
bridge_skipped = {}
for w in bridge_no_questions:
    entry, why = bridge_entry(w)
    if entry:
        bridge_words.append(entry)
    else:
        bridge_skipped[w] = why
bridge = sorted(bridge_in_corpus + [e["word"] for e in bridge_words])

confusables = [
    {"group": str(g).strip(), "note": (n or "").strip(), "example": (e or "").strip(), "translation": (t or "").strip()}
    for g, n, e, t in conf_rows
]

out = {
    "meta": {
        "source": "用户提供的《初二英语词汇每日复习表》（源自《1600词》整理版）",
        "entries": len(words),
        "uniqueWords": len({w["word"].lower() for w in words}),
        "bandSource": "pathless-reading-data/word-levels.json band 1/2/3 (repo compact word-levels.json has no band)",
        "levelRule": f"学段口径：初中基础 = 中考全部词汇（1627词）；初中提高 = 中考全部 + 高中衔接词（高考标记、band 1、不在中考表、人工筛除功能/感叹/缩写等8词后308词，其中112词站内已有题目、{len(bridge_words)}词用站内词典释义/例句生成题目、{len(bridge_skipped)}词无词典条目未纳入，共{1627 + len(bridge)}词）；高中 = 高考标记集",
        "bridgeCandidates": len(bridge_candidates),
        "bridgeExcluded": BRIDGE_EXCLUDED,
        "bridgeIncluded": len(bridge),
        "bridgeInCorpus": len(bridge_in_corpus),
        "bridgeGenerated": len(bridge_words),
        "bridgeSkipped": bridge_skipped,
        "bridgeCoverage": f"{len(bridge)}/{len(bridge_screened)} screened candidates practicable ({len(bridge_in_corpus)} already have corpus questions, {len(bridge_words)} generated from site lexicon gloss/example); {len(bridge_skipped)} without a lexicon entry are not included (no invented gloss/example)",
    },
    "words": words,
    "bridge": bridge,
    "bridgeWords": bridge_words,
    "confusables": confusables,
}
dest = sa / "zhongkao-words.json"
dest.write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")))

from collections import Counter

uniq = {}
for w in words:
    uniq.setdefault(w["word"].lower(), w)
print(f"entries={len(words)} unique={len(uniq)} confusables={len(confusables)}")
print("level(unique):", Counter(w["level"] for w in uniq.values()))
print("bank words:", sum(1 for w in uniq.values() if w.get("bank")))
print("special:", [w["word"] for w in words if w.get("special")])
print("in existing corpus:", sum(1 for k in uniq if k in corpus))
print(f"bridge: candidates={len(bridge_candidates)} excluded={len(BRIDGE_EXCLUDED)} screened={len(bridge_screened)} included={len(bridge)} (in corpus={len(bridge_in_corpus)} generated={len(bridge_words)}) skipped={bridge_skipped}")
print("wrote", dest, dest.stat().st_size, "bytes")

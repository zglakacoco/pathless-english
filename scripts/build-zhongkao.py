#!/usr/bin/env python3
"""Build site-assets/zhongkao-words.json from the user's 中考 vocabulary workbook.

Source workbook (user-supplied, 《1600词》整理版):
  ~/workspace/pathless-zhongkao/初二英语词汇每日复习表 (1).xlsx
  sheet 每日词汇详解: Day,当日序号，单词，美式IPA，词性，核心释义，常见搭配，例句，同义词辨析，自测，错词订正，原表行号
  sheet 高频易混词辨析: 易混词组，核心区别，例句，中文翻译 (42 groups)

Level split （初中基础/初中提高）, disclosed in the UI. Bands come from the
full word-levels table at ~/workspace/pathless-reading-data/word-levels.json
({word: {frq, gaokao, band}}); the repo copy site-assets/word-levels.json is
compact [rank, gaokao] and has no band, so each entry's band is baked into
zhongkao-words.json here:
  basic    = band 1, or absent from the table (foundation/function words)
             -> 初中基础， about 1,000 words
  advanced = band 2/3; the 初中提高 range is cumulative (all 1,631 中考
             entries including the basic layer), not just this subset.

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
    level = "advanced" if band > 1 else "basic"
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
        "levelRule": "初中基础 = band 1 + 不在词频表的基础/功能词（约1000词）；初中提高 = 中考全部词汇（含基础层，约1600词，拔高部分为 band 2/3）；高中 = 高考标记集",
    },
    "words": words,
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
print("wrote", dest, dest.stat().st_size, "bytes")

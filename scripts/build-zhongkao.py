#!/usr/bin/env python3
"""Build site-assets/zhongkao-words.json from the user's 中考 vocabulary workbook.

Source workbook (user-supplied, 《1600词》整理版):
  ~/workspace/pathless-zhongkao/初二英语词汇每日复习表 (1).xlsx
  sheet 每日词汇详解: Day,当日序号，单词，美式IPA，词性，核心释义，常见搭配，例句，同义词辨析，自测，错词订正，原表行号
  sheet 高频易混词辨析: 易混词组，核心区别，例句，中文翻译 (42 groups)

Level split （初中基础/初中提高）, disclosed in the UI:
  basic    = COCA rank <= 2500 in site-assets/word-levels.json, or not in the
             table / rank 0 (function and foundation words)
  advanced = COCA rank > 2500
  (rank<=3000 put only ~17% in advanced; 2500 gives roughly 80/20.)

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
BASIC_RANK_MAX = 2500

import openpyxl  # noqa: E402

wb = openpyxl.load_workbook(XLSX, read_only=True)
rows = [r for r in list(wb["每日词汇详解"].iter_rows(values_only=True))[2:] if r[2]]
conf_rows = [r for r in list(wb["高频易混词辨析"].iter_rows(values_only=True))[2:] if r[0]]

word_levels = json.loads((ROOT / "site-assets/word-levels.json").read_text())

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

POS_PREFIX = re.compile(
    r"^\s*(n|v|adj|adv|prep|pron|conj|num|int|art|det|modal\s*v|aux\s*v|a)"
    r"(\s*[.&；;]\s*(n|v|adj|adv|prep|pron|conj|num|int|art|det))*\s*\.\s*",
    re.I,
)


def clean_gloss(gloss: str) -> str:
    g = (gloss or "").strip()
    g2 = POS_PREFIX.sub("", g, count=1).strip()
    return g2 or g


words = []
for day, _seq, word, ipa, pos, gloss, colloc, example, syn_note, *_rest in rows:
    w = str(word).strip()
    wl = word_levels.get(w.lower())
    rank = wl[0] if wl else 0
    level = "advanced" if rank and rank > BASIC_RANK_MAX else "basic"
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
        "basicRankMax": BASIC_RANK_MAX,
        "levelRule": f"初中基础 = COCA 词频 rank ≤ {BASIC_RANK_MAX} 或不在词频表中的功能/基础词；初中提高 = rank > {BASIC_RANK_MAX} 的中考词",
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

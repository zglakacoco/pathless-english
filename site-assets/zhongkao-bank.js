// 中考/高考词汇分层 (muse, 2026-12-15; user-approved, Grok QA pending).
// Data: zhongkao-words.json (built by scripts/build-zhongkao.py from the user's
// 《初二英语词汇每日复习表》, 1,631 entries / 1,627 unique words) and the existing
// word-levels.json gaokao flags (3,491 words — more complete than the 高中主题
// topic-vocab lists, 2,488 words of which only 2,028 carry the gaokao flag).
// Generated items cover only 中考 words with no questions in the existing corpus
// (bank:1 in the data, 1,176 words); words already in the corpus keep their
// existing (human-checked) items and are reached via the level sets below.
// No synonym items are generated: the workbook's 同义词辨析 column is prose, and
// inventing synonyms is against the bank standard — the notes go into
// explanations instead. Listening items are typed dictation (mode:'listen'),
// per the 2026-12-07 ruling.
(function () {
  let data = null, gaokao = null, loading = null;
  const sets = { basic: new Set(), advanced: new Set(), zhongkao: new Set(), gaokao: new Set() };
  let ready = false, failed = false;

  // Deterministic RNG so a word's distractors are stable across loads.
  function rng(seedStr) {
    let h = 2166136261;
    for (let i = 0; i < seedStr.length; i++) { h ^= seedStr.charCodeAt(i); h = Math.imul(h, 16777619); }
    return function () {
      h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909);
      return ((h ^= h >>> 16) >>> 0) / 4294967296;
    };
  }
  const posGroup = p => {
    const s = String(p || '').toLowerCase();
    if (s.includes('adj')) return 'adj';
    if (s.includes('adv')) return 'adv';
    if (s.includes('modal')) return 'modal';
    if (/(^|[^a-z])v([^a-z]|$)/.test(s) || s.startsWith('v')) return 'v';
    if (s.includes('prep')) return 'prep';
    if (s.includes('pron')) return 'pron';
    if (s.includes('conj')) return 'conj';
    if (s.includes('num')) return 'num';
    if (s.includes('int')) return 'int';
    return 'n';
  };
  const cjk = s => new Set(String(s).replace(/[^一-鿿]/g, ''));
  // A gloss distractor must not share meaning-bearing characters with the answer
  // gloss (e.g. 健康的 vs 不健康的）, or it could be defensible.
  function glossClash(a, b) {
    const A = cjk(a), B = cjk(b);
    let shared = 0;
    for (const ch of A) if (B.has(ch) && !'的地得人事物者'.includes(ch)) shared++;
    return shared >= 2 || (shared >= 1 && Math.min(A.size, B.size) <= 2);
  }
  // Candidate inflected forms of the headword, for finding it in the example.
  function forms(w) {
    const out = new Set([w]);
    if (/^[A-Za-z][a-z]+$/.test(w)) {
      out.add(w + 's'); out.add(w + 'es'); out.add(w + 'ed'); out.add(w + 'd'); out.add(w + 'ing');
      if (w.endsWith('e')) out.add(w.slice(0, -1) + 'ing');
      if (/[^aeiou]y$/.test(w)) { out.add(w.slice(0, -1) + 'ies'); out.add(w.slice(0, -1) + 'ied'); }
      if (/[^aeiou][aeiou][^aeiouwxy]$/.test(w)) {
        const d = w + w[w.length - 1];
        out.add(d + 'ed'); out.add(d + 'ing');
      }
    }
    return [...out].sort((a, b) => b.length - a.length);
  }
  function findInExample(entry) {
    const ex = entry.example || '';
    for (const f of forms(entry.word)) {
      const m = ex.match(new RegExp('\\b' + f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i'));
      if (m) return { form: m[0], index: m.index };
    }
    return null;
  }

  function load() {
    if (ready) return Promise.resolve(true);
    return loading || (loading = Promise.all([
      fetch('/zhongkao-words.json').then(r => (r.ok ? r.json() : Promise.reject(new Error(r.status)))),
      fetch('/word-levels.json').then(r => (r.ok ? r.json() : Promise.reject(new Error(r.status)))),
    ]).then(([zk, wl]) => {
      data = zk;
      gaokao = new Set(Object.keys(wl).filter(w => wl[w][1] === 1));
      sets.gaokao = gaokao;
      for (const e of zk.words) {
        sets.zhongkao.add(e.word.toLowerCase());
        sets[e.level === 'advanced' ? 'advanced' : 'basic'].add(e.word.toLowerCase());
      }
      ready = true;
      return true;
    }).catch(() => { failed = true; return false; }));
  }

  function practiceItems() {
    if (!ready) return [];
    const seen = new Set(), bank = [];
    for (const e of data.words) {
      const k = e.word.toLowerCase();
      if (!e.bank || seen.has(k)) continue;
      seen.add(k);
      bank.push(e);
    }
    const confNote = new Map();
    for (const c of data.confusables || []) {
      for (const part of c.group.split('/')) {
        const k = part.trim().toLowerCase();
        if (k && !confNote.has(k)) confNote.set(k, c.note);
      }
    }
    const byPos = new Map();
    for (const e of data.words) {
      const g = posGroup(e.pos);
      if (!byPos.has(g)) byPos.set(g, []);
      byPos.get(g).push(e);
    }
    const all = data.words;
    function distractors(entry, col, clash) {
      const rand = rng(entry.word + ':' + col);
      const out = [], used = new Set([entry[col].toLowerCase()]);
      const pools = [byPos.get(posGroup(entry.pos)) || [], all];
      for (const pool of pools) {
        for (let tries = 0; tries < pool.length * 2 && out.length < 3; tries++) {
          const x = pool[Math.floor(rand() * pool.length)];
          const v = x[col];
          if (!v || x.word.toLowerCase() === entry.word.toLowerCase() || used.has(v.toLowerCase())) continue;
          if (clash && glossClash(entry.gloss, x.gloss)) continue;
          used.add(v.toLowerCase()); out.push(v);
        }
        if (out.length === 3) break;
      }
      return out;
    }
    const explain = e => {
      let s = `${e.word} ${e.ipa} ${e.pos} ${e.gloss}。`;
      if (e.collocations) s += `常见搭配：${e.collocations}。`;
      if (e.example) s += `例句：${e.example}`;
      const note = e.synonymNote || confNote.get(e.word.toLowerCase());
      if (note) s += ` 辨析：${note}`;
      return s;
    };
    const out = [];
    for (const e of bank) {
      const w = e.word, band = e.level === 'advanced' ? 3 : 2, ex = explain(e);
      const glossOpts = distractors(e, 'gloss', true);
      if (glossOpts.length === 3) {
        out.push({ id: 'zk-' + w.toLowerCase() + '-d', word: w, type: '词义识别', stem: `[${w}]`, question: '请选择最准确的基本词义。', options: [e.gloss, ...glossOpts], answer: e.gloss, explanation: ex, band });
      }
      const hit = findInExample(e);
      if (hit && glossOpts.length === 3) {
        const stem = e.example.slice(0, hit.index) + '[' + hit.form + ']' + e.example.slice(hit.index + hit.form.length);
        out.push({ id: 'zk-' + w.toLowerCase() + '-c', word: w, type: '语境理解', stem, question: '结合上下文，高亮单词是什么意思？', options: [e.gloss, ...glossOpts], answer: e.gloss, explanation: ex, band });
        // Fill-in only when the sentence uses the base form, so same-POS base-form
        // distractors are grammatically parallel and the answer matches the sentence.
        if (hit.form.toLowerCase() === w.toLowerCase() && !['modal','pron','prep','conj','num','int'].includes(posGroup(e.pos))) {
          const wordOpts = distractors(e, 'word', true).map(v => v.toLowerCase());
          if (wordOpts.length === 3 && !wordOpts.includes(w.toLowerCase())) {
            const blank = e.example.slice(0, hit.index) + '___' + e.example.slice(hit.index + hit.form.length);
            out.push({ id: 'zk-' + w.toLowerCase() + '-f', word: w, type: '语境填空', stem: blank, question: '哪个单词最适合填入空白处？', options: [w.toLowerCase(), ...wordOpts], answer: w.toLowerCase(), explanation: `正确答案是 ${w.toLowerCase()}。${e.example} ｜ ${e.gloss}`, band });
          }
        }
      }
      if (/^[A-Za-z]+$/.test(w)) {
        out.push({ id: 'zk-' + w.toLowerCase() + '-sp', word: w, type: '拼写', mode: 'spell', options: [w.toLowerCase()], stem: `${e.pos} ${e.gloss}`, question: '根据释义拼写这个单词。' + (e.collocations ? `提示搭配：${e.collocations.split(';')[0]}` : ''), hint: `首字母 ${w[0].toLowerCase()} · 共 ${w.length} 个字母`, answer: w.toLowerCase(), explanation: ex, band });
        out.push({ id: 'zk-' + w.toLowerCase() + '-li', word: w, type: '听音辨词', mode: 'listen', stem: 'Listen carefully', question: '听发音，把你听到的单词拼写出来。', options: [w.toLowerCase()], answer: w.toLowerCase(), explanation: ex, band });
      }
    }
    return out;
  }

  window.PathlessZhongkao = {
    load, practiceItems, sets,
    get ready() { return ready; },
    get failed() { return failed; },
    counts() {
      return { basic: sets.basic.size, advanced: sets.advanced.size, zhongkao: sets.zhongkao.size, gaokao: sets.gaokao.size };
    },
  };
})();

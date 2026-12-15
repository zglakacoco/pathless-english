// 中考/高考词汇分层 (muse, 2026-12-15; user-approved; Grok QA round 1 fixes applied).
// Levels by school stage （学段口径， user ruling 2026-12-15; band is baked
// into zhongkao-words.json by scripts/build-zhongkao.py only for generated
// item band, since the compact repo word-levels.json has no band):
// 初中基础 = all 中考 words (1,627 unique); 初中提高 = 初中基础 + 高中衔接词
// (bridge list in the data: gaokao-flagged band-1 words outside the 中考
// workbook, manually screened — 112 already carrying corpus questions plus
// 190 generated here from site-lexicon gloss/example in `bridgeWords`;
// 6 candidates with no lexicon entry are excluded, nothing invented —
// 1,929 practicable words); 高中 = gaokao flag set, unchanged.
// Generated item band = the word's band (absent = 1).
// Data: zhongkao-words.json (built by scripts/build-zhongkao.py from the user's
// 《初二英语词汇每日复习表》, 1,631 entries / 1,627 unique words) and the existing
// word-levels.json gaokao flags (3,491 words — more complete than the 高中主题
// topic-vocab lists, 2,488 words of which only 2,028 carry the gaokao flag).
// Generated items cover 中考 words with no questions in the existing corpus
// (bank:1 in the data, 1,176 words) plus bridge words with no corpus
// questions (bridgeWords, bank:1, 190 words, gloss/example from the site
// lexicon); words already in the corpus keep their existing (human-checked)
// items and are reached via the level sets below. Distractor pools span
// 中考 + bridge entries.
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
    if (s.includes('modal') || s.includes('aux')) return 'modal';
    const toks = s.split(/[^a-z]+/).filter(Boolean);
    if (toks.includes('adj') || toks.includes('a')) return 'adj';
    if (toks.includes('adv') || toks.includes('ad')) return 'adv';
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
  function glossClash(a, b, strict) {
    const A = cjk(a), B = cjk(b);
    let shared = 0;
    for (const ch of A) if (B.has(ch) && !'的地得人事物者'.includes(ch)) shared++;
    if (strict) return shared >= 1;
    return shared >= 2 || (shared >= 1 && Math.min(A.size, B.size) <= 2);
  }
  // Crude semantic classes from gloss characters. A fill-in distractor that
  // shares a class with the answer (countryside/yard, character/reporter,
  // text/part) or carries a marked class the answer lacks (bed/cinema,
  // energy/bread, finger/daughter) too often fits the blank as a second
  // defensible answer, so fill-in distractors must be classless. Proper
  // nouns get no fill-in at all (Grok QA round 2): April/China/London-type
  // blanks admit any same-class proper noun (place/time interchangeable),
  // which no distractor rule can fix; they keep gloss/context/spelling/
  // dictation items. Round 2 also closed class-coverage leaks found by Grok:
  // carrot 胡萝卜 (food chars missed 萝卜), student 学生 (person chars missed
  // 生), animal 动物 (hypernym gloss, no animal char), meet 见面 (verbs had
  // no classes at all, so phone/meet both fit "I'll ___ you").
  const CLASSES = [
    '人者员师友亲父母姐妹兄弟奶爷叔姨孩童客警医护农匠官孙儿女夫妻生家伙伴邻婴士王雄民兵队卫学',
    '院场馆店校房室园站港桥路街城村镇县省国洲岛山河湖海洋林森田厨厅堂厕浴卧床地池门墙窗桌椅柜司',
    '食饭菜果肉饼糖茶酒蛋米面汤盐油醋酱瓜豆薯桃梨蕉橙柠檬莓咖啡巧克煮烤炒蒸餐勺筷碗盘杯瓶盒袋萝卜葱姜蒜椒茄菇柿葡饺堡萨饮喝吃',
    '猫狗鸟鱼马牛羊猪鸡鸭熊虎狮象蛇兔鼠猴鹿狼狐蛙蝶蜂蚁虫龙鲸鲨鹅驴骆驼兽禽畜宠尾角翅爪鳞毛羽',
    '手脚头眼耳鼻口嘴心腿臂指脸发牙舌颈肩背胸腹腰膝骨血皮肤脑肝肺胃肠喉眉唇颊额腕肘踝趾掌拳治医疗药病痛伤',
    '年月日时分秒周星期季春夏秋冬晨午晚夜昨今明期代纪刻雨雪风云雷电雾冰霜火热光冷暖湿干晴阴',
    '文书报刊章节句词字题卷页信邮话语言音歌曲影戏剧画图照相部广告写读说听讲谈聊唱',
    '进待', // progress/treat-type abstract distractors that fit many frames
    // Verb frames: a classless verb distractor (meet/help/visit) fits most
    // "I'll ___ you"-type blanks, so communication/social/motion/transfer/
    // cognition verbs are classed and never distract in fill-ins.
    '见遇访拜陪等迎喊叫告诉问答',
    '去来走跑飞游爬跳进出回过到离',
    '给拿带寄借还买卖付收送取放',
    '想知道记忘懂理解相信希望爱喜欢恨怕担心感觉认为决定选择',
    '衣裤鞋帽裙袜车船票钱币价球屏幕键机府验',
    // Generic verbs that fit many frames (change/study/remain/knock/help…),
    // found as second answers in the round-2 equidistant audit.
    '变改换保仍研敲打击逗留许准帮参',
  ];
  // Hypernym glosses （动物/食物/东西/地方…) fit almost any blank whose answer
  // is a hyponym, yet carry no class character; exclude by substring.
  const HYPERNYMS = ['动物', '生物', '昆虫', '宠物', '家畜', '野兽', '鸟类', '鱼类',
    '食物', '水果', '蔬菜', '饮料', '零食', '东西', '物品', '事情', '地方', '场所',
    '工具', '机器', '职业', '学科', '语言', '颜色', '天气', '季节', '月份', '身体',
    '交通工具', '建筑', '家具', '衣服', '服装', '乐器', '节日', '国家', '城市'];
  const classSet = gloss => {
    const g = String(gloss || ''), out = new Set();
    CLASSES.forEach((chars, i) => { for (const ch of chars) if (g.includes(ch)) { out.add(i); break; } });
    if (HYPERNYMS.some(h => g.includes(h))) out.add(CLASSES.length);
    return out;
  };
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
        const k = e.word.toLowerCase();
        sets.zhongkao.add(k);
        // 学段口径： 初中基础 = all 中考 words; 初中提高 adds the bridge list.
        sets.basic.add(k);
        sets.advanced.add(k);
      }
      for (const w of zk.bridge || []) sets.advanced.add(String(w).toLowerCase());
      ready = true;
      return true;
    }).catch(() => { failed = true; return false; }));
  }

  function practiceItems() {
    if (!ready) return [];
    const seen = new Set(), bank = [];
    const entries = [...data.words, ...(data.bridgeWords || [])];
    for (const e of entries) {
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
    const byPos = new Map(), byPosZk = new Map();
    for (const e of entries) {
      if (e.special) continue; // slash pairs / abbreviations never distract
      const g = posGroup(e.pos);
      if (!byPos.has(g)) byPos.set(g, []);
      byPos.get(g).push(e);
      if (!e.bridge) {
        if (!byPosZk.has(g)) byPosZk.set(g, []);
        byPosZk.get(g).push(e);
      }
    }
    const all = entries.filter(e => !e.special);
    const allZk = data.words.filter(e => !e.special);
    function distractors(entry, col, clash, strict) {
      const rand = rng(entry.word + ':' + col);
      const out = [], used = new Set([entry[col].toLowerCase()]);
      // strict: same POS group only, no fallback to the whole list (fill-in).
      // Bridge entries draw distractors from 中考 + bridge entries; 中考
      // entries keep the original 中考-only pool so their already-QA'd items
      // do not change when bridge words are added.
      const posPool = (entry.bridge ? byPos : byPosZk).get(posGroup(entry.pos)) || [];
      const pools = strict ? [posPool] : [posPool, entry.bridge ? all : allZk];
      for (const pool of pools) {
        for (let tries = 0; tries < pool.length * 2 && out.length < 3; tries++) {
          const x = pool[Math.floor(rand() * pool.length)];
          const v = x[col];
          if (!v || x.word.toLowerCase() === entry.word.toLowerCase() || used.has(v.toLowerCase())) continue;
          // Fill-in options must match the answer's capitalisation class, so a
          // proper noun (April) is not given away by being the only capital.
          if (strict && col === 'word' && /^[A-Z]/.test(v) !== /^[A-Z]/.test(entry.word)) continue;
          if (clash && glossClash(entry.gloss, x.gloss, strict && col === 'word')) continue;
          if (strict && col === 'word' && classSet(x.gloss).size) continue;
          // A distractor named in either word's synonym/confusable note is a
          // near-synonym and may fit the blank.
          if (strict && col === 'word' && ((entry.synonymNote || '').toLowerCase().includes(x.word.toLowerCase()) || (x.synonymNote || '').toLowerCase().includes(entry.word.toLowerCase()))) continue;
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
      const w = e.word, band = e.band || 1, ex = explain(e);
      const glossOpts = distractors(e, 'gloss', true);
      if (glossOpts.length === 3) {
        out.push({ id: 'zk-' + w.toLowerCase() + '-d', word: w, type: '词义识别', stem: `[${w}]`, question: '请选择最准确的基本词义。', options: [e.gloss, ...glossOpts], answer: e.gloss, explanation: ex, band });
      }
      const hit = findInExample(e);
      if (hit && glossOpts.length === 3) {
        const stem = e.example.slice(0, hit.index) + '[' + hit.form + ']' + e.example.slice(hit.index + hit.form.length);
        out.push({ id: 'zk-' + w.toLowerCase() + '-c', word: w, type: '语境理解', stem, question: '结合上下文，高亮单词是什么意思？', options: [e.gloss, ...glossOpts], answer: e.gloss, explanation: ex, band });
        // Fill-in only for nouns/verbs (adjective/adverb blanks almost always
        // admit a second defensible answer), only when the sentence uses the
        // base form so same-POS distractors are grammatically parallel, and
        // with strictly same-POS, classless distractors whose gloss does not
        // clash. Proper nouns (capitalised headwords: April/China/London)
        // never get a fill-in — any same-class proper noun fits the blank.
        if (hit.form.toLowerCase() === w.toLowerCase() && !/^[A-Z]/.test(w) && ['n', 'v'].includes(posGroup(e.pos)) && (!e.bridge || e.fillOk)) {
          const wordOpts = distractors(e, 'word', true, true);
          if (wordOpts.length === 3 && !wordOpts.some(v => v.toLowerCase() === w.toLowerCase())) {
            const blank = e.example.slice(0, hit.index) + '___' + e.example.slice(hit.index + hit.form.length);
            out.push({ id: 'zk-' + w.toLowerCase() + '-f', word: w, type: '语境填空', stem: blank, question: '哪个单词最适合填入空白处？', options: [w, ...wordOpts], answer: w, explanation: `正确答案是 ${w}。${e.example} ｜ ${e.gloss}`, band });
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
      return { basic: sets.basic.size, advanced: sets.advanced.size, bridge: sets.advanced.size - sets.zhongkao.size, zhongkao: sets.zhongkao.size, gaokao: sets.gaokao.size };
    },
  };
})();

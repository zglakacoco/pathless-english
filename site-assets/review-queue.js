// Pathless mixed review queue — pure logic, no DOM, no storage access.
// Runs in the browser (window.PathlessReviewQueue) and in Node (module.exports).
// Design: ~/workspace/pathless-review-queue/design.md
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.PathlessReviewQueue = api;
})(typeof window !== 'undefined' ? window : null, function () {
  'use strict';
  const DAY = 86400000;
  // Must stay in sync with PathlessMastery in my-reading.js.
  const VOCAB_BOXES = [0, 1, 2, 4, 7, 15, 30];
  // Concept questions get their own shorter ladder: they test understanding of a
  // lesson, not word memory, so they graduate faster (see design.md §b).
  const CONCEPT_BOXES = [0, 1, 3, 7, 15];
  const CONCEPT_GRADUATE_BOX = 3; // a right answer at/above this box retires the item
  const XP_CORRECT = 2;           // per correct review answer (Wondering parity)
  const XP_LESSON = 10;           // per completed lesson
  const DAILY_GOAL_XP = 20;
  const STREAK_DAY_MIN_XP = 10;   // a day counts toward the streak at >= this XP
  const MAX_FREEZES = 2;

  const met = r => r && (r.l || r.r || r.w);

  // ---- vocab side (mirrors PathlessMastery.record semantics exactly) ----
  function dueVocab(masteryAll, now) {
    const out = [];
    for (const word of Object.keys(masteryAll || {})) {
      const r = masteryAll[word];
      if (!met(r) || !(r.due <= now)) continue;
      out.push({
        type: 'vocab', id: word, word,
        source: r.src || 'wordbank',
        box: r.b || 0, due: r.due, overdueMs: now - r.due,
        wrong: r.w || 0, right: r.r || 0, lookups: r.l || 0,
      });
    }
    // Most overdue first; ties broken toward lower box ( shakier ) then more wrongs.
    out.sort((a, b) => b.overdueMs - a.overdueMs || a.box - b.box || b.wrong - a.wrong || (a.word < b.word ? -1 : 1));
    return out;
  }

  // Returns a NEW record for the word (does not mutate masteryAll), applying the
  // same transitions as PathlessMastery.record(word, 'right'|'wrong').
  function applyVocabResult(masteryAll, word, right, now) {
    const prev = (masteryAll && masteryAll[word]) || { s: 0, l: 0, r: 0, w: 0, b: 0, t: 0, due: 0 };
    const r = Object.assign({}, prev);
    if (right) { r.r++; r.b = Math.min(VOCAB_BOXES.length - 1, r.b + 1); r.due = now + VOCAB_BOXES[r.b] * DAY; }
    else { r.w++; r.b = 0; r.due = now; }
    r.t = now;
    return r;
  }

  // ---- concept side ----
  // Ledger shape: { [conceptId]: {src, lessonId, qid, b, due, r, w, t, done?} }
  // conceptId = the question's stable id (<lessonId>-c1..c6) since the
  // 2026-12-15 concept-check upgrade. Legacy entries keyed lessonId#<index>
  // (no qid) pointed into the replaced 3-question sets and are invalid:
  // dueConcepts ignores them and pack-reader prunes them on write.
  function dueConcepts(ledger, now) {
    const out = [];
    for (const id of Object.keys(ledger || {})) {
      const r = ledger[id];
      if (!r || !r.qid || r.done || !(r.due <= now)) continue;
      out.push({
        type: 'concept', id, lessonId: r.lessonId, qid: r.qid,
        source: r.src || 'econ-pack',
        box: r.b || 0, due: r.due, overdueMs: now - r.due,
        wrong: r.w || 0, right: r.r || 0,
      });
    }
    out.sort((a, b) => b.overdueMs - a.overdueMs || a.box - b.box || (a.id < b.id ? -1 : 1));
    return out;
  }

  // Record a concept-check outcome. First miss creates the entry (due immediately,
  // so it can reappear in today's queue tail / tomorrow). Returns new entry.
  function applyConceptResult(ledger, conceptId, meta, right, now) {
    const prev = (ledger && ledger[conceptId]) || null;
    if (!prev && right) return null; // never missed: nothing to track
    const r = prev ? Object.assign({}, prev)
      : { src: (meta && meta.src) || 'econ-pack', lessonId: meta && meta.lessonId, qid: meta && meta.qid, b: 0, due: now, r: 0, w: 0, t: now };
    if (right) {
      r.r++;
      if (r.b >= CONCEPT_GRADUATE_BOX) { r.done = 1; r.due = 0; } // due=0 + done: JSON-safe retirement
      else { r.b = Math.min(CONCEPT_BOXES.length - 1, r.b + 1); r.due = now + CONCEPT_BOXES[r.b] * DAY; }
    } else {
      r.w++; r.b = 0; r.due = now; delete r.done;
    }
    r.t = now;
    return r;
  }

  // ---- mixed queue ----
  // opts: {limit=20, conceptRatio=0.3}
  // Concept slots = round(limit*ratio), capped by availability; vocab backfills
  // unused slots and vice versa. Interleaving spreads concept items evenly
  // (Bresenham-style) instead of clumping them at the front or back.
  function buildQueue(masteryAll, conceptLedger, now, opts) {
    const o = Object.assign({ limit: 20, conceptRatio: 0.3 }, opts || {});
    const vocab = dueVocab(masteryAll, now);
    const concepts = dueConcepts(conceptLedger, now);
    let nConcept = Math.min(concepts.length, Math.round(o.limit * o.conceptRatio));
    let nVocab = Math.min(vocab.length, o.limit - nConcept);
    nConcept = Math.min(concepts.length, o.limit - nVocab); // backfill if vocab ran short
    const v = vocab.slice(0, nVocab), c = concepts.slice(0, nConcept);
    const total = v.length + c.length;
    const queue = [];
    let vi = 0, ci = 0;
    for (let i = 0; i < total; i++) {
      // place a concept item when its ideal spread position is reached
      const wantConcept = ci < c.length && (vi >= v.length || Math.floor(((i + 1) * c.length) / total) > ci);
      queue.push(wantConcept ? c[ci++] : v[vi++]);
    }
    return {
      queue,
      counts: { vocabDue: vocab.length, conceptDue: concepts.length, vocabInQueue: v.length, conceptInQueue: c.length },
    };
  }

  // ---- XP / streak ----
  // State shape: {xp, days:{'YYYY-MM-DD': xpThatDay}, freezes, freezeWeek:'YYYY-Www'}
  // Day keys use the learner's local date; callers pass `now` as epoch ms and the
  // local offset is taken from the runtime (browser = learner device).
  function dayKey(now) {
    const d = new Date(now);
    const p = n => String(n).padStart(2, '0');
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }
  function shiftDayKey(key, deltaDays) {
    const [y, m, d] = key.split('-').map(Number);
    return dayKey(new Date(y, m - 1, d + deltaDays, 12).getTime());
  }
  function awardXp(state, amount, now) {
    const s = { xp: 0, days: {}, freezes: 0, freezeWeek: '' };
    if (state) { s.xp = state.xp || 0; s.days = Object.assign({}, state.days); s.freezes = state.freezes || 0; s.freezeWeek = state.freezeWeek || ''; }
    const k = dayKey(now);
    s.xp += amount;
    s.days[k] = (s.days[k] || 0) + amount;
    // Prune day history older than 120 days to bound sync size.
    const cutoff = shiftDayKey(k, -120);
    for (const dk of Object.keys(s.days)) if (dk < cutoff) delete s.days[dk];
    return s;
  }
  // Current streak ending today (or yesterday, if today not yet qualified —
  // the streak is still alive until the day ends). A missed day consumes a
  // freeze if available (reported via freezesUsed, caller persists the debit).
  function streakInfo(state, now) {
    const days = (state && state.days) || {};
    const today = dayKey(now);
    const todayXp = days[today] || 0;
    const qualifies = k => (days[k] || 0) >= STREAK_DAY_MIN_XP;
    let cursor = qualifies(today) ? today : shiftDayKey(today, -1);
    let streak = 0, freezesUsed = 0;
    const freezesAvail = (state && state.freezes) || 0;
    while (true) {
      if (qualifies(cursor)) { streak++; cursor = shiftDayKey(cursor, -1); continue; }
      // one freeze bridges exactly one missed day, and only mid-streak
      if (streak > 0 && freezesUsed < freezesAvail && qualifies(shiftDayKey(cursor, -1))) {
        freezesUsed++; cursor = shiftDayKey(cursor, -1); continue;
      }
      break;
    }
    return {
      streak, todayXp, dailyGoal: DAILY_GOAL_XP,
      goalMet: todayXp >= DAILY_GOAL_XP,
      todayCounts: qualifies(today),
      freezes: freezesAvail, freezesUsed,
      totalXp: (state && state.xp) || 0,
    };
  }
  // Earn a freeze when the streak hits a multiple of 7 (checked by caller after
  // awardXp; idempotent per week via freezeWeek stamp).
  function maybeEarnFreeze(state, now) {
    const info = streakInfo(state, now);
    if (!info.todayCounts || info.streak === 0 || info.streak % 7 !== 0) return state;
    const d = new Date(now);
    const week = d.getFullYear() + '-W' + Math.ceil((((d - new Date(d.getFullYear(), 0, 1)) / DAY) + 1) / 7);
    if (state.freezeWeek === week || (state.freezes || 0) >= MAX_FREEZES) return state;
    return Object.assign({}, state, { freezes: (state.freezes || 0) + 1, freezeWeek: week });
  }

  // ---- capture archive (per-context word provenance; see design.md §a) ----
  // Shape: {v:1, ctx:{[ctxId]:{label, words:{[word]:{f,t,n}}}}}
  // f bitmask: 1=looked up, 2=marked shaky, 4=key term. Scheduling stays in
  // PathlessMastery; this is only the "where did I meet this word" view layer.
  const CAPTURE_MAX_WORDS_PER_CTX = 60;
  function captureWord(archive, ctxId, label, word, flag, now) {
    const a = archive && archive.ctx ? JSON.parse(JSON.stringify(archive)) : { v: 1, ctx: {} };
    const ctx = a.ctx[ctxId] || (a.ctx[ctxId] = { label: label || ctxId, words: {} });
    if (label) ctx.label = label;
    const w = ctx.words[word] || (ctx.words[word] = { f: 0, t: now, n: 0 });
    w.f |= flag; w.t = now; w.n++;
    const words = Object.keys(ctx.words);
    if (words.length > CAPTURE_MAX_WORDS_PER_CTX) {
      // prune oldest lookup-only words first; never prune shaky/term words
      const prunable = words.filter(x => ctx.words[x].f === 1)
        .sort((x, y) => ctx.words[x].t - ctx.words[y].t);
      for (const x of prunable) {
        if (Object.keys(ctx.words).length <= CAPTURE_MAX_WORDS_PER_CTX) break;
        delete ctx.words[x];
      }
    }
    return a;
  }

  return {
    DAY, VOCAB_BOXES, CONCEPT_BOXES, CONCEPT_GRADUATE_BOX,
    XP_CORRECT, XP_LESSON, DAILY_GOAL_XP, STREAK_DAY_MIN_XP, MAX_FREEZES,
    dueVocab, applyVocabResult, dueConcepts, applyConceptResult,
    buildQueue, dayKey, awardXp, streakInfo, maybeEarnFreeze,
    captureWord, CAPTURE_MAX_WORDS_PER_CTX,
  };
});

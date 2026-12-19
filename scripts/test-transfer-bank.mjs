import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const scope = {window:{}};
const bankPath = 'site-assets/transfer-bank.js';
const load = () => {
  runInNewContext(read(bankPath), scope, {filename:bankPath});
  return JSON.parse(JSON.stringify(scope.window.PathlessTransferBank));
};
const cards = load();
assert.deepEqual(load(), cards, 'IDs, options and item order must be stable on reload');
assert.ok(cards.length >= 36);
assert.deepEqual(cards.slice(24,36).map(c=>c.id),[
  'spare-extra','spare-give','claim-statement','order-request','order-sequence','fund-support',
  'offer-propose','responsible-cause','breakdown-details','issue-problem','necessary-essential','responsibility-duty'
]);

const existing = {window:{}};
runInNewContext(read('site-assets/skill-bank.js'), existing);
const classroom = runInNewContext(
  read('worker/classroom-variants.js') + '\n' +
  read('worker/classroom-bank.js') + '\nclassroomBank()',
  {PL_SKILL_ROWS: existing.window.PathlessSkillCards}
);
const normalize = s => s.normalize('NFKC').toLowerCase().replace(/[{}\[\]]/gu,'').replace(/\s+/gu,' ').trim();
const signature = (word, def) => normalize(word) + '/' + normalize(def);
const ids = new Set(), phrases = new Set(), senses = new Set(), prompts = new Set(), levels = new Set();
const words = new Map();
const types = ['context','collocation','transfer','transfer'];
for(const file of ['second-scenes','reading-scenes'])runInNewContext(read('site-assets/'+file+'.js'),scope);
const extra={...scope.window.PathlessSecondScenes,...scope.window.PathlessReadingScenes};
assert.equal(Object.keys(extra).length,cards.length);
for (const card of cards) {
  const {id,word,level,pos,def,zh,phrase,guide,questions} = card;
  assert.match(id,/^[a-z]+(?:-[a-z]+)+$/);
  assert(!ids.has(id), 'Duplicate sense ID ' + id);
  ids.add(id);
  assert.match(word,/^[a-z]+$/);
  assert.ok([1,2,3].includes(level),id);
  levels.add(level);
  assert.ok(['noun','verb','adjective','adverb'].includes(pos),id);
  assert.ok(def.length>=10 && /^[A-Za-z]/.test(def),id);
  assert.match(zh,/[\u4e00-\u9fff]/);
  assert.ok(phrase.toLowerCase().includes(word),id);
  assert(!phrases.has(normalize(phrase)),id);
  phrases.add(normalize(phrase));
  assert.ok(guide.length>=12 && /[\u4e00-\u9fff]/.test(guide),id);
  assert(!senses.has(signature(word,def)),id);
  senses.add(signature(word,def));
  words.set(word, (words.get(word)||0)+1);
  assert.ok(extra[id],'Missing alternate transfer for '+id);
  assert.notEqual(normalize(extra[id].options[0]),normalize(questions[2].options[0]),id);
  questions.push(extra[id]);
  assert.deepEqual(questions.map(q=>q.type),types,id);
  for (const q of questions) {
    const {type,text,options,clue,hint,trap,why}=q;
    const label=id+' / '+type;
    assert.equal(options.length,4,label);
    assert.equal(new Set(options.map(normalize)).size,4,label);
    assert.ok(options.every(s=>s.trim()===s && s && !/[{}_|<>\n]/.test(s)),label);
    assert.ok([hint,trap,why].every(s=>s.trim()===s && s.length>=8 && /[\u4e00-\u9fff]/.test(s)),label);
    assert.notEqual(why,trap,label);
    assert.ok(clue.length>=4 && !/[{}]|___/.test(clue),label);
    assert.equal(text.split(clue).length,2,'Provide one exact evidence span in '+label);
    if(type==='collocation'){
      assert.equal(text.split('___').length,2,label);
      assert(!/[{}]/.test(text),label);
      assert.match(text,new RegExp('\\b'+word+'\\b','i'),label);
    } else {
      assert.equal(text.split('{'+word+'}').length,2,label);
      assert.equal(text.match(/[{}]/g)?.length,2,label);
      assert(!text.includes('___'),label);
      assert(!normalize(text).includes(normalize(options[0])),'Key copied into prompt '+label);
    }
    const prompt=normalize(text.replace('___',options[0]));
    assert(!prompts.has(prompt),'Duplicate scene '+label);
    prompts.add(prompt);
  }
}
assert.equal(levels.size,3);
assert.equal(prompts.size,cards.length*4);
assert.equal(senses.size,cards.length);
for(const word of ['charge','maintain','consider','attribute','match','spare','order'])assert.ok(words.get(word)>1,word);
for(const [id,word] of [['spare-extra','spare'],['scarce-supply','scarce'],['plausible-believable','plausible']]){
  const target=cards.find(card=>card.id===id);
  assert.ok(target && target.word===word && target.pos==='adjective', 'Reading link: '+id);
  const reading = normalize(read('site-assets/reading-studio.js'));
  for(const q of target.questions)assert(!reading.includes(normalize(q.text)),'Reading scene reused '+id);
}
assert.equal(classroom.length,18);
for(const item of classroom){
  assert.ok(senses.has(signature(item.word,item.meaning)), 'Missing classroom sense '+item.word);
  for(const q of Object.values(item.questions)){
    if(q)assert(!prompts.has(normalize(q.text.replace('___',q.key))), 'Classroom scene reused for '+item.word);
  }
}
console.log('PASS · '+words.size+' words, '+senses.size+' distinct senses, '+prompts.size+' unique prompts, all '+classroom.length+' classroom senses matched and no classroom scene repeated.');

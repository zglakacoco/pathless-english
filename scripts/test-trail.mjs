import {strict as a} from 'node:assert';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const get=f=>readFileSync('site-assets/'+f+'.js','utf8');
const data=new Map();
const w={PathlessRole:'student',PathlessEntry:'student',PathlessStorage:{getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)}};
const context={window:w,URLSearchParams,URL,location:{search:''},console};
for(const x of ['weekly-vocab','topic-vocab','topic-vocab-extended','topic-vocab-final','vocab-engine','transfer-bank','second-scenes','reading-scenes','trail-engine','classroom-core','word-lists'])runInNewContext(get(x),context);
const E=w.PathlessTrailEngine,V=w.PathlessVocabEngine;
const lib=E.library(w.PathlessTransferBank,w.PathlessTopicGroups);
a.ok(lib.length>2600);
a.equal(new Set(lib.map(r=>r.key)).size,lib.length);
a.equal(new Set(lib.filter(r=>!r.custom).map(r=>r.topic)).size,45);
for(const r of lib){
  a.ok(r.word&&r.zh&&r.def&&r.questions.length>1);
  for(const q of r.questions){
    a.ok(q.text&&q.why&&q.hint);
    if(q.type!=='recall')a.equal(new Set(q.options).size,4);
    if(q.type==='recall')a.equal(q.options.length,0);
  }
}
console.log('PASS · '+lib.length+' sense records in 45 topic groups and the curated collection');
const now=1800000000000,day=E.day;
function finish(st,answer,at=now,pool=lib){
  for(let i=0;!st.round.finished;i++){
    a.ok(i<=10);
    if(!st.round.current.result){
      const evt=E.answer(st,pool,answer(st.round.current,i),at);
      a.ok(evt);
      a.equal(E.answer(st,pool,0,at),false);
    }
    E.advance(st,pool,at);
  }
}
let st=E.fresh();a.ok(E.start(st,lib,now));
const first=st.round.current;
a.equal(first.key,'p:charge-fee');
a.equal(E.advance(st,lib,now),false);
a.equal(E.answer(st,lib,10,now),false);
const before=E.pack(st);
a.equal(E.start(st,lib,now),false);
a.equal(E.pack(st),before);
a.ok(E.answer(st,lib,1,now));a.equal(st.stats[first.key].miss,1);
st=E.unpack(E.pack(st));
a.equal(st.round.current.result.given,1);
a.deepEqual([...first.order],[...st.round.current.order]);
let hits=0;
finish(st,(q,i)=>{
  if(q.mode==='retry'){hits++;a.ok(i>=3);a.equal(q.qi,1);return 0}
  if(i===1)q.guess=true;
  if(i===2)q.hint=true;
  return 0;
});
a.equal(hits,3);a.equal(st.round.answers.length,8);
a.equal(st.round.answers.filter(q=>q.correct&&q.independent).length,2);
a.equal(new Set(st.round.seen).size,5);
a.equal(E.summary(st,lib,now).weak,3);
a.equal(E.summary(st,lib,now+day-1).due,0);
a.equal(E.summary(st,lib,now+day).due,5);
a.ok(st.stats[first.key].weak);a.equal(st.stats[first.key].tries,1);
a.ok(E.start(st,lib,now+day));
finish(st,q=>{a.equal(q.mode,'due');a.equal(q.qi,2);return 0},now+day);
a.equal(E.summary(st,lib,now+day).verified,5);
a.equal(E.summary(st,lib,now+day).weak,0);
a.equal(st.stats[first.key].due,now+2*day);
a.ok(Object.values(st.stats).some(x=>x.due===now+4*day));
a.equal(E.pack(E.unpack(E.pack(st))),E.pack(st));
console.log('PASS · adaptive interleaving, resume after answer, guesses, hints, idempotence, 24h and 72h reviews');
const old=JSON.stringify(st.stats[first.key]);
a.ok(E.start(st,lib,now+day,'smart',first.key));
a.equal(st.round.current.mode,'warmup');
finish(st,()=>0,now+day);
a.equal(JSON.stringify(st.stats[first.key]),old);
const sync=E.fresh();E.start(sync,lib,now,'smart','p:charge-power');
finish(sync,()=>0);
a.equal(sync.stats['p:charge-power'].correct,0);a.equal(sync.stats['p:charge-power'].help,1);
a.equal(sync.stats['p:charge-fee'],undefined);
const [one,two]=lib.filter(r=>r.custom&&r.word==='charge');
const single=V.registerTrail(one,one.questions[0]),other=V.registerTrail(two,two.questions[0]);
a.notEqual(single.senseId,other.senseId);a.equal(single.wordId,other.wordId);
V.record('self',single,{correct:true});V.record('self',other,{correct:false});
a.equal(V.read('self').bySense[other.senseId].context[1],1);
a.equal(V.read('another').recent.length,0);
console.log('PASS · distinct polysemy, study mode, early review and vocabulary ledger isolation');
let theme=E.fresh();
a.ok(E.start(theme,lib,now,'topic:1'));
finish(theme,()=>0);
a.ok(E.start(theme,lib,now+day,'topic:1'));
finish(theme,q=>{a.equal(q.qi,1);return ' '+lib.find(r=>r.key===q.key).word.toUpperCase()+' '},now+day);
a.equal(E.summary(theme,lib,now+day).verified,0);
a.ok(Object.values(theme.stats).every(s=>s.delay));
const long=E.fresh();
for(let n=0;n<12;n++){
  a.ok(E.start(long,lib,now));
  finish(long,q=>{a.equal(q.mode,'new');return 0});
}
a.equal(E.summary(long,lib,now).count,60);
const sample=Object.values(long.stats)[0];
for(const r of lib)long.stats[r.key]=sample;
a.ok(E.pack(long).length<300000);
console.log('PASS · topic spelling is not transfer, 60 fresh prompts without early repeats, compact full-bank progress');
// Exercise actual renders and event bindings with a lightweight DOM model.
class Element{
  events={};open=false;parts={};innerHTML='';
  addEventListener(k,f){this.events[k]=f}
  querySelector(k){return this.parts[k]??=new Element()}
  replaceWith(e){this.replace=e}
  getAttribute(k){return k==='href'?'/classroom?role=student':''}
  setAttribute(){}
  focus(){}
  replaceChildren(){this.innerHTML=''}
  showModal(){this.open=true}
  close(){this.open=false;this.events.close?.()}
  press(id,val=''){this.events.click({target:{closest:()=>({dataset:{trail:id,val:String(val)}})}})}
}
const hub=new Element();let dialog;
context.document={body:{append:d=>dialog=d},createElement:()=>new Element(),addEventListener(){},querySelector:()=>hub};
w.addEventListener=()=>{};
const reload=()=>runInNewContext(get('trail'),context);
const home=()=>hub.querySelector('a[href^="/classroom"]').replace;
reload();home().press('start');
a.match(dialog.innerHTML,/watch the game/);
dialog.press('answer',1);a.match(dialog.innerHTML,/退款/);a.match(dialog.innerHTML,/tr-clue/);
dialog.press('pin','p:charge-fee');dialog.close();reload();home().press('start');
a.match(dialog.innerHTML,/退款/);
for(let i=0;i<13&&!dialog.innerHTML.includes('ROUND REVIEW');i++){
  if(dialog.innerHTML.includes('data-trail="next"'))dialog.press('next');
  else if(dialog.innerHTML.includes('data-trail="answer"'))dialog.press('answer',0);
  else a.fail('missing continue');
}
a.match(dialog.innerHTML,/ROUND REVIEW/);a.match(dialog.innerHTML,/4\/5/);a.match(dialog.innerHTML,/1\/1/);
a.match(dialog.innerHTML,/参考答案 · ask you for money/);
a.match(dialog.innerHTML,/我的答案 · give you money back/);
a.match(dialog.innerHTML,/参考答案 · for</);
a.doesNotMatch(dialog.innerHTML,/\+html\(|\$\{|undefined|\[object Object\]/);
dialog.close();reload();
a.match(home().innerHTML,/查看上轮结果/);a.match(home().innerHTML,/错题与进度/);
home().press('recap');a.match(dialog.innerHTML,/参考答案 · ask you for money/);
dialog.close();home().press('journal');
a.match(dialog.innerHTML,/错答和辅助练习/);a.match(dialog.innerHTML,/参考答案 · ask you for money/);
a.match(dialog.innerHTML,/我的答案 · give you money back/);a.match(dialog.innerHTML,/到期独立答对/);
a.doesNotMatch(dialog.innerHTML,/\+html\(|\$\{|undefined|\[object Object\]/);
dialog.press('choose');a.match(dialog.innerHTML,/各项能力/);
a.match(dialog.querySelector('#tr-items').innerHTML,/charge/);
dialog.events.input({target:{id:'tr-query',value:'charge'}});
a.match(dialog.querySelector('#tr-items').innerHTML,/charge-power/);
console.log('PASS · DOM model: wrong-answer explanation, library, pinning, feedback reload, recap, search');

// A missed independent transfer gets another truly new context at the next due date.
const focused=lib.filter(r=>r.key==='p:charge-fee');
const fail=E.fresh();
for(const [i,qi,correct] of [[0,0,true],[1,2,false],[2,3,true]]){
  const at=now+i*day;
  a.ok(E.start(fail,focused,at));
  a.equal(fail.round.current.qi,qi);
  finish(fail,q=>q.mode==='retry'||correct?0:1,at,focused);
  a.equal(E.summary(fail,focused,at).verified,i===2?1:0);
}
const exhausted=E.fresh();
for(let n=0;n<8;n++){
  const at=exhausted.stats[first.key]?.due||now;
  a.ok(E.start(exhausted,focused,at));
  if(n>2&&exhausted.round.current.qi>=2)a.ok(exhausted.round.current.revisit);
  finish(exhausted,q=>q.mode==='retry'||n===0||n>2?0:1,at,focused);
  a.equal(E.summary(exhausted,focused,at).verified,0);
}
a.ok(exhausted.stats[first.key].delay);
const alias=lib.find(r=>r.word==='nanometre');
a.ok(alias);
const spelling=E.fresh();
E.start(spelling,[alias],now);finish(spelling,()=>0,now,[alias]);
E.start(spelling,[alias],now+day);
a.ok(E.answer(spelling,[alias],' Nanometer ',now+day).correct);
const site=lib.find(r=>r.word==='site'&&r.def==='a particular place');
a.ok(site?.questions[1].text.includes('______')||site?.questions[1].text.includes('(s…)'));
a.ok(!lib.find(r=>r.word==='rubber')?.aliases.includes('eraser'));
console.log('PASS · second unseen chance, exhaustion never masquerades as a new scene, spelling variants and ambiguous recall');

const match=raw=>w.PathlessWordLists.match(raw,lib);
let testRows=match(readFileSync('examples/classroom.csv','utf8'));
a.equal(testRows.length,4);a.equal(testRows[0].choices.length,3);
a.equal(testRows[3].choices.length,0);
a.equal(match('meaning,word\n"fee, price",charge')[0].choices.length,3);
a.equal(match('单词\t释义\nＡttention\t注意力\nattention\t重复')[1].duplicate,2);
a.equal(match('nanometer;nanometre，attention')[1].duplicate,1);
a.equal(match('bean curd')[0].token,'bean curd');
a.equal(match('word')[0].token,'word');
a.throws(()=>match('"unclosed'),/引号/);
a.throws(()=>match('charge\n'.repeat(101)),/100/);
a.throws(()=>match(''),/先粘贴/);
const oldData=JSON.parse(E.pack(st));delete oldData.exposed;delete oldData.lists;
const upgrade=E.unpack(JSON.stringify(oldData));
a.equal(upgrade.lists.length,0);
a.equal(upgrade.stats[first.key].visits,st.stats[first.key].visits);
const scoped=E.fresh();
scoped.lists.push({name:'Two meanings',id:'A',keys:['p:charge-fee','p:charge-power','p:attention-focus']});
E.expose(scoped,['p:charge-fee'],now);
a.ok(E.start(scoped,lib,now,'list:A'));
a.equal(scoped.round.goal,2);a.equal(scoped.round.current.study,true);
finish(scoped,()=>0);
a.equal(scoped.stats['p:charge-fee'].help,1);
a.equal(scoped.stats['p:charge-fee'].correct,0);
a.equal(scoped.stats['p:attention-focus'].correct,1);
a.ok(E.start(scoped,lib,now,'list:A'));
a.equal(scoped.round.goal,1);a.equal(scoped.round.current.key,'p:charge-power');
finish(scoped,()=>0);
a.equal(Object.keys(scoped.stats).length,3);
const oldDue=scoped.stats['p:charge-power'].due;
a.ok(E.start(scoped,lib,now+1,'list:A'));a.ok(scoped.round.early);
finish(scoped,q=>{a.equal(q.mode,'warmup');return 1},now+1);
a.equal(scoped.stats['p:charge-power'].due,oldDue);
const away=E.fresh();
E.expose(away,['p:charge-fee'],now);
E.start(away,focused,now+31*60000);
a.equal(away.round.current.study,false);
console.log('PASS · four-row classroom CSV, TSV, aliases, duplicates, invalid input, v61 upgrade, limited scope, exposure expiry and early practice');

// Same UI as a visitor: choose → import → review → confirm → reload → answer → resume.
data.clear();reload();home().press('lists');a.match(dialog.innerHTML,/我的词表/);
dialog.press('list-new');a.match(dialog.innerHTML,/粘贴单词/);
dialog.querySelector('#tr-list-name').value='Class <A>';
dialog.querySelector('#tr-raw').value='word,meaning\ncharge,PRIVATE_COLUMN\nattention,focus\npr?gress,x\nattention,focus\n<img>,bad';
dialog.press('list-check');
a.match(dialog.innerHTML,/未匹配/);a.match(dialog.innerHTML,/重复项/);
a.ok(!dialog.innerHTML.includes('<img>'));a.match(dialog.innerHTML,/&lt;img&gt;/);
const storageKey='pathless-manual-self-trail-v3';
const snapshot=()=>E.unpack(data.get(storageKey)||null);
a.equal(snapshot().lists.length,0);
a.equal(data.has(storageKey),false,'checking a list must not save preview metadata');
dialog.events.change({target:{dataset:{listKey:'p:charge-power'},checked:true}});
dialog.press('list-save');
a.ok(!/PRIVATE_COLUMN|pr\?gress|<img>/.test(data.get(storageKey)));
a.equal(snapshot().lists.length,1);a.equal(snapshot().lists[0].keys.length,2);
a.deepEqual(Object.keys(snapshot().exposed),['p:charge-power']);
a.match(dialog.innerHTML,/Class &lt;A&gt;/);
const id=snapshot().lists[0].id;
dialog.close();reload();home().press('lists');dialog.press('list-go',id);
a.equal(snapshot().round.scope,'list:'+id);
dialog.close();reload();home().press('choose');
a.ok(!dialog.querySelector('#tr-items').innerHTML.includes('data-sense="'+snapshot().round.current.key+'"'));
dialog.press('start');dialog.press('answer',1);
const current=snapshot().round.current;
a.equal(current.result.given,1);a.equal(snapshot().recent[0].given,1);
dialog.press('next');dialog.close();reload();home().press('start');
a.equal(snapshot().round.answers.length,1);
for(let i=0;i<8&&!dialog.innerHTML.includes('ROUND REVIEW');i++){
  if(dialog.innerHTML.includes('data-trail="next"'))dialog.press('next');else dialog.press('answer',0);
}
a.match(dialog.innerHTML,/返回我的词表/);a.match(dialog.innerHTML,/我的答案/);
a.equal(snapshot().stats['p:charge-fee'],undefined);
dialog.press('lists');dialog.press('list-edit',id);
dialog.querySelector('#tr-list-name').value='Class B';dialog.querySelector('#tr-raw').value='attention';
dialog.press('list-check');dialog.press('list-save');
a.equal(snapshot().lists.length,1);a.equal(snapshot().lists[0].name,'Class B');
a.ok(snapshot().stats['p:charge-power']);
a.equal(w.PathlessReadingWords.get('street').word,'spare');
a.ok(w.PathlessReadingWords.pin('street'));a.ok(w.PathlessReadingWords.pin('street'));
a.equal(snapshot().pins.filter(k=>k==='p:spare-extra').length,1);
a.equal(snapshot().stats['p:spare-extra'],undefined);
console.log('PASS · UI list confirmation, escaped input, no unmatched or extra columns saved, answer resumption, list editing, reading pin deduplication');

// Public sample must behave identically in guest and workspace modes, without recording answers.
for(let n=0;n<27;n++){
  const part={classList:{add(){}},insertAdjacentHTML(k,v){this.link=v},querySelector(){return this}};
  const hero={...part,querySelector:()=>part,querySelectorAll:()=>[part,part],after(s){this.sample=s}};
  const sample={setAttribute(){},addEventListener(k,f){this.event=f},contains(){return true},getBoundingClientRect(){return {top:90,bottom:580}},querySelector(){return {focus(){}}}};
  const ctx={window:{PathlessEntry:['student','teacher','landing'][n%3],innerHeight:900,PathlessTopicGroups:w.PathlessTopicGroups},document:{querySelector:()=>hero,createElement:()=>sample}};
  runInNewContext(get('home-practice'),ctx);
  a.ok(part.link.includes('studio=words'));a.match(part.innerHTML,/2,730/);
  const pick=id=>sample.event({target:{closest:()=>({dataset:{draw:String(id)}})}});
  let score=0,sequence=n;
  for(const [i,correct] of [1,0,2].entries()){
    a.equal(sample.innerHTML.match(/data-draw=/g).length,3);
    const value=sequence%3;sequence=Math.floor(sequence/3);
    pick(value);if(value===correct)score++;
    a.ok(sample.innerHTML.includes(['a game with no winner','attract more people','reach a judgment'][i]));
    a.match(sample.innerHTML,/<u>[^<]+<\/u>/);
    a.doesNotMatch(sample.innerHTML,/undefined|html\(|\$\{/);
    const previous=sample.innerHTML;pick(value);a.equal(previous,sample.innerHTML);
    if(i<2)pick('next');
  }
  a.ok(sample.innerHTML.includes('>'+score+' / 3<'));
  pick('again');a.match(sample.innerHTML,/final whistle/);
}
console.log('PASS · homepage parity, all 27 three-context paths, replay, double click protection and storage-free preview');

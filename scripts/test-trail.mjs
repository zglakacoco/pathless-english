import {strict as a} from 'node:assert';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const get=f=>readFileSync('site-assets/'+f+'.js','utf8');
const data=new Map();
const w={PathlessRole:'student',PathlessEntry:'student',PathlessStorage:{getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)}};
const context={window:w,URLSearchParams,URL,location:{search:''},console};
for(const x of ['weekly-vocab','topic-vocab','topic-vocab-extended','topic-vocab-final','vocab-engine','transfer-bank','trail-engine'])runInNewContext(get(x),context);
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
dialog.press('choose');a.match(dialog.innerHTML,/各项能力/);
a.match(dialog.querySelector('#tr-items').innerHTML,/charge/);
dialog.events.input({target:{id:'tr-query',value:'charge'}});
a.match(dialog.querySelector('#tr-items').innerHTML,/充电/);
console.log('PASS · DOM model: wrong-answer explanation, library, pinning, feedback reload, recap, search');

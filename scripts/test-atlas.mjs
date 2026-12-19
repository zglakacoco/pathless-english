import {strict as a} from 'node:assert';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {compileAtlas} from './atlas-build.mjs';

const pack=compileAtlas();
const src=name=>readFileSync('site-assets/'+name+'.js','utf8');
const db=new Map();
const w={PathlessAtlasPack:pack,PathlessRole:'student',PathlessEntry:'student',
  PathlessStorage:{getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)}};
const ctx={window:w,console,URL,URLSearchParams,location:{search:''}};
const execute=name=>runInNewContext(src(name),ctx);
for(const name of ['weekly-vocab','topic-vocab','topic-vocab-extended','topic-vocab-final','vocab-engine',
  'transfer-bank','second-scenes','reading-scenes','trail-engine','classroom-core','word-lists'])execute(name);
const E=w.PathlessTrailEngine;
const legacy=E.library(w.PathlessTransferBank,w.PathlessTopicGroups);
const now=1800000000000,day=E.day;
const old=E.fresh();
a.ok(E.start(old,legacy,now));
a.ok(E.answer(old,legacy,0,now));const previous=E.pack(old);
execute('atlas');execute('atlas-view');
const A=w.PathlessAtlas,items=A.rows,library=E.library(w.PathlessTransferBank,w.PathlessTopicGroups);
a.equal(library.length,legacy.length+items.length);
a.equal(previous,E.pack(E.unpack(previous)));
a.equal(E.unpack(previous).round.current.key,'p:charge-fee');
a.equal(new Set(library.map(r=>r.key)).size,library.length);
a.ok(items.length>=8000);
a.equal(pack.scenes,items.length);
a.ok(pack.focus>=150);
a.equal(new Set(items.map(r=>r.word)).size,items.length);

let prompts=0;
for(const [i,r] of items.entries()){
  const [word,,def,first,band,peers,second,focus]=pack.rows[i];
  a.equal(r.key,'a:'+word);
  a.equal(A.index.get(word),r);
  a.ok(band>=1&&band<=4);
  a.notEqual(first,second);
  a.equal(new Set([i,...peers]).size,4);
  for(const p of peers){
    a.equal(items[p].pos,r.pos);
    a.notEqual(items[p].zh,r.zh);
    a.notEqual(items[p].def,def);
    a.ok(!new RegExp('\\b'+items[p].word+'\\b','i').test(first+' '+second));
  }
  const qs=r.questions;prompts+=qs.length;
  a.equal(qs.length,focus?5:4);
  a.equal(qs[0].options[0],def);
  a.equal(qs[1].options[0],word);
  a.equal(qs[2].text,qs[1].text);
  a.equal(qs[3].type,'transfer');a.ok(qs[3].fresh);
  a.equal(qs[3].text,second.replace('~','______'));
  a.notEqual(qs[3].text,qs[1].text);
  if(focus)a.equal(qs[4].options[0],focus[2].split('/')[0]);
  for(const q of qs){
    a.ok(q.text&&q.why&&q.hint&&!q.text.includes('~'));
    a.equal(new Set(q.options).size,['recall','transfer'].includes(q.type)?0:4);
    if(!q.options.length){
      a.equal(q.gloss,def);
      a.equal(q.letters,word.length);
      a.ok(!new RegExp('\\b'+word+'\\b','i').test(q.gloss+' '+q.text));
    }
  }
}
a.equal(items.filter(r=>r.noted).length,pack.notes);
a.ok(pack.notes>=100);
a.equal(pack.coverage[0],0);
a.equal(pack.coverage.reduce((a,b)=>a+b),items.length);
console.log('PASS · words with 0/1/2/3 group-based distractors:',pack.coverage.join('/'));
for(const r of items){
  a.ok(!r.aliases.some(w=>A.index.has(w)),'variant counted as additional headword: '+r.word);
  if(r.noted)a.ok(r.questions[0].text.includes(r.questions[0].clue));
}
const counts=A.bands.map((_,i)=>items.filter(r=>r.band===i+1).length);
console.log('PASS ·',items.length,'headwords, bands',counts.join('/'),',',pack.scenes,'second contexts,',pack.focus,'usage questions,',prompts,'task variants');
const answerFor=current=>{
  const row=A.index.get(current.key.slice(2));
  return row.questions[current.qi].options.length?0:row.word;
};
function complete(state,lib,at,give=answerFor){
  for(let n=0;!state.round.finished;n++){
    a.ok(n<32);
    const c=state.round.current;
    if(!c.result){
      a.ok(E.answer(state,lib,give(c,n),at));
      a.equal(E.answer(state,lib,0,at),false);
    }
    a.ok(E.advance(state,lib,at));
  }
}
// Drive each individual headword through a real first pass, a save/load
// boundary and one unseen typed prompt using a synthetic 24-hour clock.
for(const r of items){
  const pool=[r];
  let s=E.fresh();
  a.ok(E.start(s,pool,now,'atlas'));a.ok(s.round.current.qi<2);
  complete(s,pool,now);
  s=E.unpack(E.pack(s));
  a.ok(E.start(s,pool,now+day,'atlas'));
  a.equal(s.round.current.qi,3);a.equal(s.round.current.mode,'due');
  complete(s,pool,now+day,()=>r.word);
  a.ok(s.stats[r.key].transfer);
  a.equal(s.coach.skills[3][6],1);
}
console.log('PASS · every word: initial practice, serialization, 24-hour typed retrieval and evidence');
let st=E.fresh();
a.ok(E.start(st,library,now,'atlas'));
const first=st.round.current;
a.ok(first.key.startsWith('a:')&&first.qi<2);
a.equal(E.advance(st,library,now),false);
a.equal(E.answer(st,library,55,now),false);
a.ok(!E.answer(st,library,1,now).correct);
st=E.unpack(E.pack(st));
a.equal(st.round.current.result.given,1);
const exposed=items[A.index.get(first.key.slice(2)).questions[first.qi].peers[0]];
a.ok(st.exposed[exposed.key]>now);
a.equal(E.candidates(st,[exposed],now,'atlas').length,0);
a.equal(E.start(st,library,now,'atlas'),false);
let tries=0;
complete(st,library,now,(c,n)=>{
  if(c.mode==='retry'){
    tries++;
    a.ok(n>=3);
    a.ok(c.qi<3);
    if(c.key===first.key)a.notEqual(c.qi,first.qi);
  }else if(n===1)c.hint=true;
  else if(n===2)c.guess=true;
  return answerFor(c);
});
a.equal(st.round.answers.length,8);a.equal(tries,3);
a.equal(st.coach.seen,3);
a.equal(A.summary(st,now).weak,3);
a.equal(A.summary(st,now+day-1).windows[0],0);
a.equal(A.summary(st,now+day).windows[0],5);
a.equal(A.summary(st,now).verified,0);
a.equal(st.stats[first.key].tries,1);
const review=E.unpack(E.pack(st));
const validStats=JSON.stringify(review.stats);
a.ok(E.start(review,library,now+120000,'repair'));
a.equal(review.round.goal,3);
complete(review,library,now+120000,c=>{
  a.equal(c.mode,'warmup');
  a.ok(c.qi!==3);
  return answerFor(c);
});
a.equal(JSON.stringify(review.stats),validStats);
a.ok(E.start(st,library,now+day,'atlas'));
complete(st,library,now+day,c=>{
  a.equal(c.mode,'due');
  const s=st.stats[c.key];
  if(s.weak)a.notEqual(c.qi,3);
  else a.equal(c.qi,3);
  return answerFor(c);
});
a.equal(A.summary(st,now+day).verified,2);
a.equal(A.summary(st,now+day).weak,0);
a.equal(E.pack(E.unpack(E.pack(st))),E.pack(st));
const checked=E.fresh(),focus=[A.index.get('maintain')];
a.ok(E.start(checked,focus,now,'focus'));a.equal(checked.round.current.qi,4);
complete(checked,focus,now);
a.equal(checked.coach.skills[4][0],1);a.equal(checked.coach.skills[2][0],0);
a.equal(E.start(checked,focus,now+day-1,'atlas'),false);
a.ok(E.start(checked,focus,now+day,'atlas'));a.equal(checked.round.current.qi,3);
a.equal(E.answer(checked,focus,' ',now+day),false);
a.equal(E.answer(checked,focus,'maintane',now+day).correct,false);
complete(checked,focus,now+day);
a.equal(checked.stats['a:maintain'].bad,8);
a.ok(E.start(checked,focus,now+2*day,'atlas'));a.equal(checked.round.current.qi,2);
complete(checked,focus,now+2*day);
a.equal(checked.stats['a:maintain'].bad,0);
for(let i=0;i<7;i++){
  const due=checked.stats['a:maintain'].due;
  a.ok(E.start(checked,focus,due,'atlas'));
  a.notEqual(checked.round.current.qi,3);
  complete(checked,focus,due);
  a.equal(A.summary(checked,due).verified,0);
}
a.ok(checked.stats['a:maintain'].span<=24*90);
console.log('PASS · interleaving, idempotence, refresh, hints and guesses, due priority, no false new-context credit after spelling recovery');
function trajectory(success){
  const st=E.fresh(),pool=items.filter((_,i)=>i%11===0);
  A.model(st).goal=10;
  for(let i=0;i<5;i++){
    a.ok(E.start(st,pool,now,'atlas'));
    complete(st,pool,now,c=>success||c.mode==='retry'?answerFor(c):null);
  }
  a.equal(st.coach.seen,50);
  a.equal(Object.keys(st.stats).length,50);
  return st;
}
const strong=trajectory(true),weak=trajectory(false);
a.ok(strong.coach.rating>3&&weak.coach.rating<1.5);
a.ok(A.summary(strong,now).levels[3]>A.summary(weak,now).levels[3]);
a.ok(A.summary(weak,now).levels[0]>A.summary(strong,now).levels[0]);
const bounded=E.fresh();
A.model(bounded).mode='4';bounded.coach.goal=15;
a.ok(E.start(bounded,items,now,'atlas'));
a.equal(bounded.round.goal,15);a.equal(A.index.get(bounded.round.current.key.slice(2)).band,4);
const alias=A.index.get('color'),single=[alias],us=E.fresh();
a.ok(E.start(us,single,now,'atlas'));complete(us,single,now);
a.ok(E.start(us,single,now+day,'atlas'));
a.equal(E.answer(us,single,' COLOUR ',now+day).correct,true);
complete(us,single,now+day);
const state=us.stats[alias.key],date=state.due;
a.ok(state.transfer);
E.expose(us,[alias.key],date);
a.equal(E.start(us,single,date,'atlas'),false);
a.ok(E.start(us,single,date,'smart',alias.key));
a.equal(us.round.current.mode,'warmup');
complete(us,single,date);
a.equal(state.due,date);a.ok(state.transfer);
us.coach.held={color:1};
a.equal(E.start(us,single,date+day,'atlas'),false);
a.equal(A.summary(us,date+day).windows[0],0);
a.equal(E.summary(us,single,date+day).due,0);
delete us.coach.held.color;
a.ok(E.start(us,single,date+day,'atlas'));
const match=w.PathlessWordLists.match('word,translation\nmaintain,维持\ncolour,颜色\ncolor,颜色\nxyzzyqq,?',library);
a.equal(match[0].choices[0].key,'a:maintain');a.ok(match[1].choices.includes(alias));
a.ok(match[2].duplicate);a.equal(match[3].choices.length,0);
const clock=E.fresh();a.ok(E.start(clock,focus,now,'atlas'));complete(clock,focus,now);
const base=E.pack(clock);
const spacing=(n,give)=>{
  const copy=E.unpack(base),at=now+n*day;
  a.ok(E.start(copy,focus,at,'atlas'));complete(copy,focus,at,give);
  return copy.stats[focus[0].key].span;
};
a.ok(spacing(7)>spacing(1));a.ok(spacing(1)>spacing(1,()=>null));
console.log('PASS · difficulty trajectories (simulated 50/50 vs 0/50)',strong.coach.rating.toFixed(2),weak.coach.rating.toFixed(2),'· aliases, previews, paused words, exposure, CSV and time response');

const full=E.unpack(E.pack(strong));
for(const r of items)full.stats[r.key]={...state,miss:10,help:8,correct:50,tries:22,visits:68,seen:31,good:31,bad:0};
const large=E.pack(full);
a.ok(large.length<500000);
a.equal(E.pack(E.unpack(large)),large);
for(const r of legacy)full.stats[r.key]=old.stats['p:charge-fee'];
const mixed=E.pack(full);
a.ok(mixed.length<700000);
const worker=(await import('../dist/server/index.js')).default;
let stored;
const env={DB:{prepare(){return {bind(...args){return {
  async first(){return stored},
  async run(){stored={data:args[1],revision:1};return {meta:{changes:1}}}
}}}}}};
const origin='https://example.test';
const headers={Origin:origin,'oai-authenticated-user-id':'atlas-demo','Content-Type':'application/json'};
const key='pathless-manual-self-trail-v3';
const response=await worker.fetch(new Request(origin+'/api/workspace?role=student',{
  method:'POST',headers,body:JSON.stringify({revision:0,account:'atlas-demo',data:{[key]:mixed}})
}),env);
a.equal(response.status,200);
const page=await (await worker.fetch(new Request(origin+'/?role=student&studio=atlas',{headers}),env)).text();
const boot=JSON.parse(page.match(/window\.__PATHLESS_BOOT__=(.*?)<\/script>/s)[1]);
a.equal(boot.data[key],mixed);
a.match(page,/atlas-data\.js/);
const served=await worker.fetch(new Request(origin+'/atlas-data.js'),env);
a.equal(served.status,200);
a.equal(await served.text(),'window.PathlessAtlasPack='+JSON.stringify(pack)+';');
a.equal(E.pack(E.unpack(mixed)),mixed);
a.throws(()=>A.decode('bad.data'));
console.log('PASS · synthetic populated state',large.length,'characters, with legacy records',mixed.length);
// A small DOM harness exercises the real student handlers and persistence.
class Element{
  events={};open=false;parts={};innerHTML='';
  addEventListener(k,f){this.events[k]=f}
  querySelector(k){return this.parts[k]??=new Element()}
  replaceWith(e){this.replace=e}
  getAttribute(){return '/classroom?role=student'}
  setAttribute(){}
  focus(){}
  replaceChildren(){this.innerHTML=''}
  showModal(){this.open=true}
  close(){this.open=false;this.events.close?.()}
  press(id,val=''){this.events.click({target:{closest:()=>({dataset:{trail:id,val:String(val)}})}})}
}
const hub=new Element();let dialog;
ctx.document={body:{append:d=>dialog=d},createElement:()=>new Element(),addEventListener(){},querySelector:()=>hub};
w.addEventListener=()=>{};
ctx.history={replaceState(){}};
ctx.location={search:'?studio=atlas',href:'https://example.test/?studio=atlas'};
const persisted=()=>E.unpack(db.get('pathless-manual-self-trail-v3'));
execute('trail');
a.match(dialog.innerHTML,/原创语境练习/);
dialog.press('mode','3');dialog.press('goal','10');
a.match(dialog.innerHTML,/今天练 10 个词/);
dialog.press('browse','focus');a.match(dialog.querySelector('#tr-scope').innerHTML,/开始搭配专项/);
dialog.press('start','focus');a.match(dialog.innerHTML,/哪个选项能补全搭配/);
const held=persisted().round.current.key.slice(2);
dialog.press('hold',held);a.ok(persisted().coach.held[held]);
a.equal(persisted().total,0);
dialog.press('answer',1);
a.match(dialog.innerHTML,/你的选择/);
dialog.close();execute('trail');
a.match(dialog.innerHTML,/继续上次练习/);
dialog.press('release',held);
a.ok(!persisted().coach.held[held]);
dialog.press('start');a.match(dialog.innerHTML,/你的选择/);
for(let i=0;i<35&&!persisted().round.finished;i++){
  const c=persisted().round.current;
  if(c.result)dialog.press('next');
  else if(c.order.length)dialog.press('answer',0);
  else{
    dialog.querySelector('#tr-recall').value=answerFor(c);
    dialog.events.submit({target:{id:'tr-form'},preventDefault(){}});
  }
}
a.ok(persisted().round.finished);a.equal(persisted().round.skipped,1);
a.match(dialog.innerHTML,/ROUND REVIEW/);a.match(dialog.innerHTML,/因疑问跳过/);
a.doesNotMatch(dialog.innerHTML,/undefined|NaN|\[object Object\]/);
dialog.press('atlas');a.match(dialog.innerHTML,/变式订正/);
dialog.press('journal');a.match(dialog.innerHTML,/参考答案/);
a.ok(w.PathlessVocabEngine.read('self').recent.length>0);
a.equal(w.PathlessVocabEngine.read('another').recent.length,0);
console.log('PASS · DOM harness: deep link, settings, skip/restore, wrong answer, resume, typed correction, journal, learner isolation');

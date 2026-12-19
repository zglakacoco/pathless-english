// Run actual worker assets and delegated student handlers in a small DOM.
import {strict as a} from 'node:assert';
import {runInNewContext} from 'node:vm';
import worker from '../dist/server/index.js';
const origin='https://example.test';
const fetchText=async path=>{
  const r=await worker.fetch(new Request(origin+'/'+path),{});
  a.equal(r.status,200,path);
  return r.text();
};
const page=await fetchText('?role=student&studio=path');
a.match(page,/path\.css/);
const db=new Map(),key='pathless-manual-self-trail-v3';
const w={PathlessRole:'student',PathlessEntry:'student',addEventListener(){},
  PathlessStorage:{getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)}};
class Element {
  events={}; open=false; parts={}; innerHTML='';
  addEventListener(k,f){this.events[k]=f}
  querySelector(k){return this.parts[k]??=new Element()}
  querySelectorAll(){return []}
  replaceWith(e){this.replace=e}
  getAttribute(){return '/classroom?role=student'}
  setAttribute(){}
  focus(){}
  replaceChildren(){this.innerHTML=''}
  showModal(){this.open=true}
  close(){this.open=false;this.events.close?.()}
  press(id,val=''){this.events.click({target:{closest:()=>({dataset:{trail:id,val:String(val)}})}})}
}
const hub=new Element(),daily=new Element();let dialog;
const ctx={window:w,console,URL,URLSearchParams,history:{replaceState(){}},
  location:{search:'?studio=path',href:origin+'/?studio=path'},
  document:{body:{append:d=>dialog=d},createElement:()=>new Element(),addEventListener(){},querySelector:s=>s.includes('lex-discovery')?daily:hub}};
let order=0;
const source={};
for(const name of ['vocab-engine','transfer-bank','second-scenes','reading-scenes','trail-engine','classroom-core','word-lists',
  'atlas-data','atlas','atlas-view','learning-model','sense-data','study-data','sense-engine','path-view','study','trail']){
  const file=name+'.js';
  a.ok(page.indexOf(file)>order,'script order '+name);order=page.indexOf(file);
  source[name]=await fetchText(file);
  runInNewContext(source[name],ctx,{filename:file});
}
const E=w.PathlessTrailEngine,D=w.PathlessDepth,P=w.PathlessPathView;
const saved=()=>E.unpack(db.get(key));
const click=(...args)=>{
  dialog.press(...args);
  a.doesNotMatch(dialog.innerHTML,/undefined|NaN|\[object Object\]/);
};
a.match(daily.innerHTML,/WORD OF THE DAY/);
a.match(daily.innerHTML,/探索用法/);
a.match(dialog.innerHTML,/开始一词多义/);
click('route',2);a.equal(saved().path5.stage,2);a.match(dialog.innerHTML,/archival material/);
click('route',1);a.match(dialog.innerHTML,/Travel/);
click('route',0);click('goal',5);click('start','depth');
const target='d:charge:1',first=saved().round.current;
a.equal(first.key,target);
const row=D.index.get(target),q=row.questions[first.qi];
a.match(dialog.innerHTML,/dv-cue/);
a.doesNotMatch(dialog.innerHTML,/收取费用/);
click('cue5',q.text.indexOf('dollar'));
click('answer',1);
a.equal(saved().round.current.result.cueHit,true);
a.match(dialog.innerHTML,/wb-panes/);a.match(dialog.innerHTML,/题目难度/);
a.match(dialog.innerHTML,/第 923 位/);a.match(dialog.innerHTML,/学习优先级/);
a.match(dialog.innerHTML,/本义掌握度/);
a.match(dialog.innerHTML,/英式发音/);a.match(dialog.innerHTML,/美式发音/);
a.ok(dialog.innerHTML.indexOf('wb-question')<dialog.innerHTML.indexOf('wb-entry'));
a.equal((dialog.innerHTML.match(/class="wb-idx"/g)||[]).length,4);
a.match(dialog.innerHTML,/wb-wrong/);
a.match(dialog.innerHTML,/给设备充电/);
a.match(dialog.innerHTML,/with your cable/);
a.match(dialog.innerHTML,/收取费用/);
a.equal(saved().memory5.pairs[0].foil,'d:charge:0');
dialog.close();runInNewContext(source.trail,ctx);
a.match(dialog.innerHTML,/继续上次练习/);
a.doesNotMatch(dialog.innerHTML,/给设备充电/);
click('start');a.match(dialog.innerHTML,/给设备充电/);
let retries=0;
for(let i=0;i<20&&!saved().round.finished;i++){
  const c=saved().round.current;
  if(c.result)click('next');
  else{
    if(c.mode==='retry'){a.equal(c.key,target);a.equal(c.order.length,2);retries++}
    click('answer',0);
  }
}
a.ok(saved().round.finished);a.equal(retries,1);
a.equal(saved().stats[target].weak,true);
a.match(dialog.innerHTML,/返回分层训练/);
click('path');a.match(dialog.innerHTML,/1 组待复核/);
click('pair5',0);a.equal(saved().round.current.mode,'warmup');
a.equal(saved().round.current.order.length,2);
click('answer',0);click('next');click('path');
a.ok(!saved().memory5.pairs[0].cleared);
// A later, independent success clears s.foil but the history remains.
const resolved=saved();
delete resolved.stats[target].foil;
resolved.memory5.pairs[0].cleared=Date.now();
db.set(key,E.pack(resolved));
dialog.close();runInNewContext(source.trail,ctx);
click('pair5',0);
a.deepEqual([...saved().round.current.order].sort(),[0,1]);
click('answer',2);a.equal(saved().round.current.result,null);
click('answer',0);click('next');click('path');
click('families');
a.match(dialog.innerHTML,/下一页/);
a.doesNotMatch(dialog.innerHTML,/a percentage/);
dialog.events.input({target:{id:'dv-query',value:'charge'}});
a.match(dialog.querySelector('#dv-catalog').innerHTML,/data-family="charge"/);
a.match(dialog.querySelector('#dv-catalog').innerHTML,/charge a fee/);
a.doesNotMatch(dialog.querySelector('#dv-catalog').innerHTML,/a percentage/);
dialog.events.toggle({target:{open:true,dataset:{family:'charge'}}});
a.ok(saved().exposed[target]>Date.now());
click('start','family:charge');
a.ok(saved().round.current.study);
const hold=saved().round.current.key;
click('pause5',hold);
a.ok(saved().round.finished);
a.ok(saved().path5.hidden[hold]);
click('path');click('release5',hold);a.ok(!saved().path5.hidden[hold]);
click('atlas');a.match(dialog.innerHTML,/原创语境练习/);
click('journal');a.match(dialog.innerHTML,/收取费用/);
a.match(dialog.innerHTML,/给设备充电/);
for(const row of D.rows)for(const q of row.questions.slice(0,4)){
  const plain=P.sentence(q,{},s=>s,true);
  a.ok(plain.includes('<span class="tr-clue">'+q.clue+'</span>'),row.key);
  a.equal(plain.replace(/<[^>]+>/g,''),row.samples[q.level].plain);
  const raw=P.sentence(q,{},s=>s,false);
  a.equal(raw.replace(/<[^>]+>/g,''),row.samples[q.level].plain);
}
console.log('PASS · worker-served UI, stage switching, marked evidence, specific contrast, refresh, guided pair practice, preview, pause and journal');

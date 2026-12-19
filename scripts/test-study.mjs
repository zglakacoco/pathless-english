import {strict as a} from 'node:assert';
import {runInNewContext} from 'node:vm';
import worker from '../dist/server/index.js';
const origin='https://pathless.test';
const w={PathlessRole:'student',PathlessEntry:'student',setTimeout:f=>f(),addEventListener(){}};
const ctx={window:w,console,URL,URLSearchParams,location:{search:''},document:{addEventListener(){}}};
for(const name of ['weekly-vocab','topic-vocab','topic-vocab-extended','topic-vocab-final','vocab-engine',
  'transfer-bank','second-scenes','reading-scenes','trail-engine','atlas-data','atlas','learning-model',
  'sense-data','study-data','sense-engine','path-view','study']){
  const res=await worker.fetch(new Request(origin+'/'+name+'.js'),{});
  a.equal(res.status,200);
  runInNewContext(await res.text(),ctx,{filename:name+'.js'});
}
const E=w.PathlessTrailEngine,A=w.PathlessAtlas,D=w.PathlessDepth,P=w.PathlessStudyPack,R=w.PathlessReview;
const lib=E.library(w.PathlessTransferBank,w.PathlessTopicGroups),at=Date.UTC(2026,11,20,6);
const daily=new Set();
a.equal(R.entry(at).word,'address');
a.equal(R.entry(at).row.key,'d:address:3');
a.equal(R.entry(Date.UTC(2026,11,19,16)).date,'2026-12-20');
a.equal(R.entry(Date.UTC(2026,11,19,16)-1).date,'2026-12-19');
for(let i=0;i<P.daily.length;i++){
  const today=R.entry(at,i),r=today.row;
  daily.add(today.word);
  const html=R.dailyHTML(today,i,false,false);
  const scene=P.daily.find(d=>d[0]===r.word)[4];
  a.ok(html.includes('data-try6="'+r.key+'"'));
  a.ok(html.indexOf('class="wb-lead"')<html.indexOf('class="wb-body"'));
  a.ok(R.dailyHTML(today,i,false,true).indexOf('data-try6')<0);
  for(let stage=0;stage<3;stage++){
    const shown=R.compare(r,stage).replace(/<[^>]+>/g,'');
    const plain=shown.replaceAll('&#39;',"'").replaceAll('&quot;','"');
    a.ok(plain.includes(scene));a.equal(R.exampleFor(r),scene);
    a.ok(!plain.includes(r.samples[stage].plain));
    for(const peer of r.family){
      a.ok(shown.includes(peer.zh));
      a.ok(!shown.includes(peer.samples[3].plain));
    }
  }
  const st=E.fresh();
  E.expose(st,[r.key],at);
  a.ok(E.start(st,r.family,at,'family:'+r.word,r.key));
  a.equal(st.round.current.key,r.key);
  const d=E.answer(st,r.family,1,at);
  a.equal(d.independent,false);
  a.equal(st.stats[r.key].correct,0);
  const restored=E.unpack(E.pack(st));
  E.advance(restored,r.family,at);
  const repeat=r.questions[restored.round.current.qi];
  a.equal(repeat.type,'contrast');
  a.equal(repeat.options.length,2);
  a.equal(r.family[repeat.slots[1]].key,d.foil);
  a.equal(E.answer(restored,r.family,0,at).independent,false);
}
a.equal(daily.size,P.daily.length);
a.equal(R.entry(at,P.daily.length).word,R.entry(at).word);
console.log('PASS ·',daily.size,'daily readings, Shanghai rollover, exposure, reload, matched foil and transfer isolation');

a.equal(R.frequency('CHARGE'),'第 923 位');
a.equal(R.frequency('nowordhere'),'暂无排名');
a.equal(R.sounds(D.index.get('d:lead:3'))[0],'led');
a.equal(R.sounds(D.index.get('d:lead:0'))[0],'liːd');
a.equal(R.sounds(D.index.get('d:address:3'))[1],'əˈdres');
let utterance;
const status={},button={dataset:{say6:'address a problem',accent:'en-GB'},closest:()=>({querySelector:()=>status}),setAttribute(){},removeAttribute(){}};
R.playVoice(button);
a.match(status.textContent,/没有可用的英式/);
w.SpeechSynthesisUtterance=class{constructor(t){this.text=t}};
const speakers=[{lang:'en_US'},{lang:'en-AU'}];
w.speechSynthesis={getVoices:()=>speakers,speak:u=>{utterance=u},cancel(){}};
R.playVoice(button);
a.match(status.textContent,/没有可用的英式/);a.equal(utterance,undefined);
speakers.push({lang:'en-GB'});
for(const tag of ['en-GB','en-US']){
  button.dataset.accent=tag;R.playVoice(button);
  a.equal(utterance.lang,tag);a.equal(utterance.text,button.dataset.say6);
  a.equal(utterance.voice.lang.replace('_','-'),tag);
  utterance.onend();a.equal(status.textContent,'');
}
speakers.push({lang:'en-US',localService:true});
R.playVoice(button);
a.equal(utterance.voice.localService,true);
utterance.onerror({error:'synthesis-failed'});
a.equal(utterance.voice,speakers[0]);
utterance.onerror({error:'synthesis-failed'});
a.match(status.textContent,/朗读未完成/);
w.speechSynthesis.getVoices=()=>[];
R.playVoice(button);a.match(status.textContent,/没有可用的美式/);
console.log('PASS · speech API mocks for absent, delayed and exact regional voices, heteronyms, missing frequency');

for(const r of D.rows){
  a.ok(R.sounds(r).every(s=>s.length>=1));
  // Review each meaning after losing the single reserved transfer scene.
  const html=R.review({state:{stats:{[r.key]:{seen:8,correct:1,miss:1,help:0,tries:0,weak:true}},pins:[]},
    r,q:r.questions[3],a:{result:{unknown:true,correct:false,independent:true},order:r.family.map(x=>x.slot)},
    run:{retry:[{}]},title:'exercise',result:'retry',btn:()=>'',timestamp:()=>''});
  a.match(html,/新句已练完/);
  a.doesNotMatch(html,/undefined|NaN|\[object Object\]/);
}
const selected=D.rows.filter(r=>r.focus6),list=[selected[0],selected.find(r=>r.word!==selected[0].word)];
a.equal(P.focusCount,new Set(selected.map(r=>r.word)).size);
for(let i=0;i<3;i++){
  const st=E.fresh();D.setStage(st,i);
  a.ok(E.start(st,lib,at,'focus6'));
  do{
    const item=st.round.current;
    a.equal(D.index.get(item.key).focus6,true);
    a.equal(item.qi,i);
    E.answer(st,lib,0,at);
    E.advance(st,lib,at);
  }while(!st.round.finished);
  a.equal(new Set(st.round.seen).size,5);
}
const st=E.fresh();
a.ok(E.start(st,list,at,'focus6'));
do{E.answer(st,list,0,at);E.advance(st,list,at)}while(!st.round.finished);
const [first,second]=E.candidates(st,list,at+E.day,'focus6');
a.ok(R.setPriority(st,first.key,-1));
a.ok(R.setPriority(st,second.key,1));
a.equal(R.setPriority(st,'bogus',1),false);
a.equal(R.setPriority(st,second.key,2),false);
const copy=E.unpack(E.pack(st));
a.equal(E.candidates(copy,list,at+E.day-1,'focus6').length,0);
a.equal(E.candidates(copy,list,at+E.day,'focus6')[0].key,second.key);
a.equal(copy.stats[second.key].due,at+E.day);
a.ok(R.setPriority(copy,first.key,0));a.equal(copy.priority6[first.key],undefined);
console.log('PASS ·',P.focusCount,'focus headwords,',selected.length,'selected meanings, three routes and due-only reordering');

// Synthetic capacity test, deliberately including ALL older topic records.
const full=E.fresh();
for(const r of lib){
  const n=r.depth?r.family.length===4?16:13:r.atlas?r.phrase?5:4:r.questions.length;
  full.stats[r.key]={last:at,due:at+2*E.day,span:48,base:51,visits:56,tier:3,correct:52,miss:3,
    help:1,tries:4,weak:false,transfer:true,delay:true,seen:2**n-1,next:1,prev:n-1,good:7,bad:0};
}
const encoded=E.pack(full);
const restored=E.unpack(encoded);
a.equal(Object.keys(restored.stats).length,lib.length);
a.equal(E.pack(restored),encoded);
const key='pathless-manual-self-trail-v3';
const body=JSON.stringify({revision:0,account:'study-demo',data:{[key]:encoded}});
console.log('Simulated entire collection:',lib.length,'progress records,',body.length,'request characters');
const headers={Origin:origin,'oai-authenticated-user-id':'study-demo','Content-Type':'application/json'};
let stored;
const env={DB:{prepare(){return {bind(...args){return {
  async first(){return stored},
  async run(){stored={data:args[1],revision:1};return {meta:{changes:1}}}
}}}}}};
const res=await worker.fetch(new Request(origin+'/api/workspace?role=student',{method:'POST',headers,body}),env);
a.equal(res.status,200);
a.equal(JSON.parse(stored.data)[key],encoded);
console.log('PASS · simulated student workspace save and reload');

import {strict as a} from 'node:assert';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {compileAtlas} from './atlas-build.mjs';
import {compileSenses} from './senses-build.mjs';

const atlas=compileAtlas(),pack=compileSenses(atlas);
const window={PathlessAtlasPack:atlas,PathlessSensePack:pack};
const load=name=>runInNewContext(readFileSync('site-assets/'+name+'.js','utf8'),{window},{filename:name+'.js'});
for(const name of ['transfer-bank','trail-engine','atlas'])load(name);
const E=window.PathlessTrailEngine,A=window.PathlessAtlas;
const now=1800000000000,day=E.day,hour=day/24;

// Save a real v3 round and an Atlas record before the new engines are available.
const old=E.fresh(),legacy=E.library(window.PathlessTransferBank,[]),word=A.index.get('maintain');
a.ok(E.start(old,[word],now,'atlas'));
a.ok(E.answer(old,[word],0,now).correct);
a.ok(E.advance(old,[word],now));
a.ok(E.start(old,legacy,now,'core'));
a.ok(E.answer(old,legacy,0,now).correct);
const previous=E.pack(old);
a.equal(JSON.parse(previous).a4.split('.').length,13);
load('learning-model');
load('sense-engine');
const D=window.PathlessDepth,M=window.PathlessMemory,lib=E.library(window.PathlessTransferBank,[]);
a.equal(lib.length,legacy.length+D.rows.length);
a.equal(new Set(lib.map(r=>r.key)).size,lib.length);
a.equal(E.pack(E.unpack(previous)),previous);
a.equal(E.unpack(previous).round.current.key,old.round.current.key);
a.equal(E.unpack(previous).stats[word.key].base,24);
a.equal(D.rows.length,pack.families.reduce((n,[,g])=>n+g.length,0));
a.equal(D.index.size,D.rows.length);
a.equal(D.families.size,pack.families.length);
a.equal(pack.contexts,D.rows.length*4);

const authored=new Map(pack.families);
const reserved=new Set(D.rows.map(r=>r.samples[3].plain));
a.equal(reserved.size,D.rows.length);
for(const [head,source] of pack.families){
  const group=D.families.get(head);
  a.ok([3,4].includes(group.length));
  for(const [slot,r] of group.entries()){
    const [pos,def,phrase,guide,...lines]=source[slot];
    a.equal(r,D.index.get('d:'+head+':'+slot));
    a.equal(r.family,group);
    a.equal(r.zh,pos.slice(1));
    a.equal(r.def,def);
    a.equal(r.phrase,phrase);
    a.equal(r.guide,guide);
    a.ok(r.pos&&r.depth);
    const qs=r.questions,others=group.filter(x=>x!==r);
    a.equal(qs.length,7+3*others.length);
    for(const [i,q] of qs.entries()){
      a.ok(q.hint&&q.why===guide);
      a.equal(q.slots[0],slot);
      a.equal(new Set(q.options).size,i<7?group.length:2);
      a.equal(new Set(q.slots).size,q.options.length);
      a.equal(!!q.fresh,i===3);
      if(i<4){
        const raw=lines[i],sample=r.samples[i];
        a.equal(q.type,i===3?'transfer':'sense');
        a.equal(q.level,i);
        a.equal(q.text,raw.replace(/[\[\]]/g,''));
        a.equal(E.clean(q.text),sample.plain);
        a.equal(q.text.match(/\{(.*?)\}/)[1].toLowerCase(),head);
        a.equal(q.clue,raw.match(/\[(.*?)\]/)[1]);
        a.equal(sample.plain.slice(q.offset,q.offset+q.clue.length),q.clue);
        a.equal(q.offset,E.clean(raw.slice(0,raw.indexOf('['))).length);
        for(const [j,s] of q.slots.entries())a.equal(q.options[j],group[s].def);
      }else{
        a.equal(q.type,'contrast');
        a.equal(q.text,r.def);
        a.equal(q.level,i<7?i-4:Math.floor((i-7)/others.length));
        if(i>=7)a.equal(q.slots[1],others[(i-7)%others.length].slot);
        for(const [j,s] of q.slots.entries())a.equal(q.options[j],group[s].samples[q.level].plain);
      }
      for(const field of [q.text,...q.options,q.why,q.hint]){
        a.equal(reserved.has(E.clean(field)),field===q.text&&i===3);
      }
    }
  }
}
console.log('PASS ·',D.families.size,'families,',pack.contexts,'marked contexts,',D.rows.reduce((n,r)=>n+r.questions.length,0),'question slots and reserved-scene isolation');

function start(st,row,at,scope='depth',only=null){
  a.ok(E.start(st,[row],at,scope,only),row.key+' '+scope);
  const c=st.round.current;
  a.equal(c.key,row.key);
  return c;
}
function answer(st,row,at,given=0){
  const result=E.answer(st,[row],given,at);
  a.ok(result);
  a.equal(E.answer(st,[row],given,at),false);
  a.ok(E.advance(st,[row],at));
  return result;
}
const charge=D.families.get('charge'),fee=charge[1];
for(const level of [0,1,2]){
  const st=E.fresh();
  A.model(st).mode='4';
  a.ok(D.setStage(st,level));
  a.equal(A.target(st.coach,st),D.stages[level].band);
  a.equal(D.stage(E.unpack(E.pack(st))),level);
  for(const v of [-1,3,'1',1.5])a.equal(D.setStage(st,v),false);
  a.ok(E.start(st,lib,now,'family:charge'));
  a.equal(st.round.goal,1);
  a.equal(st.round.current.key,charge[[1,0,3][level]].key);
  a.equal(st.round.current.qi,level);
  a.equal(D.setStage(st,(level+1)%3),false);
  a.equal(E.advance(st,lib,now),false);
  a.equal(E.answer(st,lib,9,now),false);
  a.ok(E.answer(st,lib,0,now).correct);
  a.ok(E.advance(st,lib,now));
  a.equal(st.path5.goals[level],1);
  a.ok(D.setStage(st,(level+1)%3));
  a.equal(Object.keys(st.stats).length,1);
}

// Exercise both sides of the target marker. UI evidence offsets include the braces.
for(const [i,row] of D.rows.entries()){
  const level=i%3,st=E.fresh(),raw=authored.get(row.word)[row.slot][4+level];
  D.setStage(st,level);
  const c=start(st,row,now);
  a.equal(c.qi,level);
  c.evidence=raw.indexOf('[');
  const r=answer(st,row,now);
  a.ok(r.independent&&r.correct&&r.cueHit,row.key);
  a.deepEqual([...st.path5.evidence],[1,1]);
  a.equal(st.stats[row.key].due,now+day);
  a.equal(st.memory5.all[0],0);
  const copy=E.unpack(E.pack(st));
  a.equal(E.start(copy,[row],now+day-1,'due5'),false);
  const due=start(copy,row,now+day,'due5');
  a.equal(due.mode,'due');
  a.equal(due.qi,3);
  const result=answer(copy,row,now+day);
  a.equal(result.expected,85);
  const s=copy.stats[row.key];
  a.ok(s.transfer&&s.delay&&!s.weak);
  a.equal(copy.path5.skills[2][5],1);
  a.equal(copy.memory5.by[3][0],1);
  a.equal(start(copy,row,s.due).qi,4+level);
  answer(copy,row,s.due);
  a.equal(start(copy,row,s.due).qi,level);
}
console.log('PASS · stages, cue offsets, every sense across a save, 24-hour boundary and one-use transfer');

// Each chosen distractor must survive a reload and become the other half of
// the next contrast, including when the selected slot is zero.
const diagnoses=new Set();
for(const row of [...charge,...D.families.get('break')]){
  for(const wrong of [1,2,3]){
    let st=E.fresh();
    D.setStage(st,wrong-1);
    const current=start(st,row,now),q=row.questions[current.qi];
    const foil=row.family[q.slots[wrong]];
    const missed=E.answer(st,[row],wrong,now);
    a.equal(missed.trap,foil.pos===row.pos?'sense':'syntax');
    diagnoses.add(missed.trap);
    a.equal(missed.foil,foil.key);
    a.ok(st.exposed[foil.key]>now);
    a.equal(E.candidates(st,[foil],now,'depth').length,0);
    st=E.unpack(E.pack(st));
    a.equal(st.round.current.result.foil,foil.key);
    a.equal(st.stats[row.key].foil,foil.slot);
    a.ok(E.advance(st,[row],now));
    const s=st.stats[row.key],pair=st.memory5.pairs[0];
    const checkPair=mode=>{
      const c=st.round.current,item=row.questions[c.qi];
      a.equal(c.mode,mode);
      a.equal(item.type,'contrast');
      a.deepEqual([...item.slots],[row.slot,foil.slot]);
    };
    checkPair('retry');
    a.equal(answer(st,row,now).independent,false);
    a.equal(s.tries,1);
    a.equal(s.correct,0);
    a.ok(s.weak&&!s.transfer&&!pair.cleared);
    a.equal(pair.n,1);
    a.equal(st.path5.skills[1][4],1);
    a.equal(st.path5.skills[1][1],0);
    start(st,row,now+hour,'confusions');
    checkPair('warmup');
    a.equal(answer(st,row,now+hour).independent,false);
    a.equal(st.memory5.all[0],0);
    a.ok(!pair.cleared&&s.weak);
    a.ok(D.setStage(st,wrong%3));
    start(st,row,now+day,'due5');
    checkPair('due');
    a.equal(row.questions[st.round.current.qi].level,wrong%3);
    a.ok(answer(st,row,now+day).independent);
    a.equal(pair.cleared,now+day);
    a.equal(s.foil,undefined);
    a.ok(s.delay&&!s.weak&&!s.transfer);
    a.equal(start(st,row,s.due).qi,3);
  }
}
a.deepEqual([...diagnoses].sort(),['sense','syntax']);
const repeated=E.fresh();
for(const t of [now,now+day]){
  start(repeated,fee,t);
  answer(repeated,fee,t,1);
  a.equal(repeated.round.current.mode,'retry');
  answer(repeated,fee,t);
}
a.equal(repeated.memory5.pairs.length,1);
a.equal(repeated.memory5.pairs[0].n,2);
a.equal(repeated.memory5.pairs[0].at,now+day);
a.equal(repeated.memory5.pairs[0].cleared,undefined);

// Seeing a definition during the current question removes independent credit.
// After a clean first attempt, even a due preview must spare the unseen item.
for(const kind of ['study','hint','guess','unknown']){
  const st=E.fresh(),c=start(st,fee,now);
  if(kind==='study')E.expose(st,[fee.key],now);
  else if(kind!=='unknown')c[kind]=true;
  const r=answer(st,fee,now,kind==='unknown'?null:0);
  a.equal(r.grade,kind);
  if(kind==='unknown')a.equal(r.trap,'blank');
  else a.equal(r.independent,false);
  a.equal(st.stats[fee.key].correct,0);
  a.equal(st.path5.skills[0][0],0);
  a.equal(st.round.current.mode,'retry');
  a.equal(fee.questions[st.round.current.qi].options.length,4);
  answer(st,fee,now);
  a.equal(st.memory5.all[0],0);
  a.notEqual(start(st,fee,now+day).qi,3);
}
// The last character of a clue after the target still counts, its neighbor does not.
const marker=fee.questions[0],boundary=marker.text.indexOf(marker.clue)+marker.clue.length;
for(const offset of [boundary-1,boundary]){
  const st=E.fresh();
  start(st,fee,now).evidence=offset;
  a.equal(answer(st,fee,now).cueHit,offset<boundary);
}
const preview=E.fresh(),due=now+day;
start(preview,fee,now).evidence=0;
a.equal(answer(preview,fee,now).cueHit,false);
a.deepEqual([...preview.path5.evidence],[0,1]);
a.equal(preview.stats[fee.key].correct,1);
E.expose(preview,[fee.key],due);
a.equal(E.start(preview,[fee],due,'due5'),false);
const early=start(preview,fee,due,'smart',fee.key);
a.equal(early.mode,'warmup');
a.notEqual(early.qi,3);
a.equal(answer(preview,fee,due).independent,false);
a.equal(preview.stats[fee.key].due,due);
a.equal(preview.memory5.all[0],0);
a.equal(start(preview,fee,due+hour).qi,3);
answer(preview,fee,due+hour,2);
answer(preview,fee,due+hour);
const failed=preview.stats[fee.key];
for(let i=0;i<5;i++){
  a.notEqual(start(preview,fee,failed.due).qi,3);
  answer(preview,fee,failed.due);
  a.ok(failed.delay&&!failed.transfer);
}
D.settings(preview).hidden[fee.key]=true;
a.equal(E.start(preview,[fee],failed.due,'due5'),false);
a.equal(E.summary(preview,[fee],failed.due).due,0);
console.log('PASS · confusion pairs, same-day correction, assistance, previews and unsuccessful transfer');

// The Atlas path uses the same option history, including typed responses.
const focused=E.fresh(),usage=start(focused,word,now,'focus');
const choice=answer(focused,word,now,2);
a.equal(choice.trap,'usage');
a.equal(choice.foil,word.questions[usage.qi].options[2]);
a.equal(M.kind(word,word.questions[usage.qi]),2);
a.equal(M.kind(word,word.questions[0]),0);
const peerState=E.fresh(),peerQ=start(peerState,word,now,'atlas');
const peer=A.rows[word.questions[peerQ.qi].peers[0]],miss=answer(peerState,word,now,1);
a.equal(miss.foil,peer.key);
a.equal(miss.trap,M.typo(word.word,peer.word)?'near':'meaning');
a.ok(peerState.exposed[peer.key]>now);
a.ok(M.typo('form','from')&&M.typo('form','for')&&!M.typo('form','forever'));
for(const [input,tag] of [['maintane','spelling'],['charge','meaning'],[null,'blank']]){
  const st=E.unpack(previous);
  a.ok(E.advance(st,legacy,now));
  while(!st.round.finished){
    a.ok(E.answer(st,legacy,0,now));
    a.ok(E.advance(st,legacy,now));
  }
  const c=start(st,word,due,'due5');
  a.equal(c.qi,3);
  const wrong=answer(st,word,due,input);
  a.equal(wrong.trap,tag);
  a.equal(wrong.foil,tag==='meaning'?'a:charge':'');
  a.equal(st.memory5.by[1][0],1);
  answer(st,word,due);
  a.equal(st.memory5.all[0],1);
  a.ok(!st.memory5.pairs[0].cleared);
  a.equal(start(st,word,due+day,'due5').qi,2);
  answer(st,word,due+day,word.word);
  a.equal(st.memory5.pairs[0].cleared,due+day);
  a.equal(st.stats[word.key].transfer,false);
}

function trajectory(hit){
  const st=E.fresh(),pool=D.rows.filter(r=>r.slot===0).slice(0,32);
  for(const row of pool){
    start(st,row,now);
    answer(st,row,now);
  }
  a.equal(st.memory5.all[0],0);
  for(const [i,row] of pool.entries()){
    start(st,row,due);
    const r=answer(st,row,due,hit?0:1);
    if(!hit)answer(st,row,due);
    a.equal(st.memory5.all[0],i+1);
    if(i<3)a.equal(r.scale,100);
    else a.ok(hit?r.scale>100:r.scale<100);
  }
  a.equal(st.memory5.recent.length,24);
  a.equal(st.memory5.by[3][1],hit?pool.length:0);
  a.equal(st.memory5.by[1][0],0);
  return st;
}
const strong=trajectory(true),weak=trajectory(false);
const high=M.factor(strong.memory5,3),low=M.factor(weak.memory5,3);
a.ok(.58<=low&&low<1&&high>1&&high<=1.48);
a.ok(M.recall(24,24,high)>M.recall(24,24,low));
a.ok(M.recall(24,24,high)>M.recall(48,24,high));
// A shared, previously untested sense inherits each learner’s calibrated rate.
for(const st of [strong,weak]){
  start(st,fee,due+hour);
  answer(st,fee,due+hour);
  const s=st.stats[fee.key],at=s.due;
  a.ok(at>=due+hour+day);
  start(st,fee,at);
  const r=answer(st,fee,at);
  a.equal(s.span,Math.round(s.base*M.factor(st.memory5,3)));
  a.equal(s.due,at+s.span*hour);
  a.equal(r.span,s.span);
  start(st,word,at,'atlas');
  answer(st,word,at);
  const a4=st.stats[word.key];
  a.equal(a4.span,Math.max(24,Math.round(a4.base*M.factor(st.memory5,0))));
}
a.ok(strong.stats[fee.key].span>weak.stats[fee.key].span);
a.ok(strong.stats[word.key].span>weak.stats[word.key].span);
console.log('PASS · Atlas diagnostics, delayed-only calibration, 32 correct vs 32 missed',high.toFixed(2),low.toFixed(2));

const full=E.unpack(E.pack(strong));
for(const [i,r] of D.rows.entries()){
  full.stats[r.key]={...(i%2?failed:repeated.stats[fee.key]),prev:r.questions.length-1,seen:2**r.questions.length-1,tries:11};
}
for(const r of A.rows)full.stats[r.key]=strong.stats[word.key];
full.stats[old.round.current.key]=old.stats[old.round.current.key];
const packed=E.pack(full),raw=JSON.parse(packed),restored=E.unpack(packed);
a.equal(raw.d5.split(',').length,D.rows.length);
a.equal(raw.a4.split(',').length,A.rows.length);
a.equal(Object.keys(raw.stats).length,1);
a.ok(packed.length<700000);
a.equal(E.pack(restored),packed);
a.equal(restored.stats[word.key].base,strong.stats[word.key].base);
a.equal(restored.stats[fee.key].seen,65535);
a.equal(restored.stats[fee.key].prev,15);
a.equal(restored.stats[fee.key].due,full.stats[fee.key].due);
a.equal(M.factor(restored.memory5,3),M.factor(strong.memory5,3));
a.throws(()=>D.decode('bad.data'));
a.throws(()=>E.unpack(JSON.stringify({...raw,d5:raw.d5.split(',')[0]+'.extra'})));
console.log('PASS · legacy v3/Atlas resume and compact mixed catalogue round trip:',packed.length,'characters');

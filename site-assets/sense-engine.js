/* Pathless 5. Stable per-meaning keys are independent of the chosen path. */
(()=>{
'use strict';
const W=window,A=W.PathlessAtlas,M=W.PathlessMemory,pack=W.PathlessSensePack;
if(!A||!M||pack?.version!==1)return;
const stages=[
  {title:'初中',name:'日常与校园',note:'从身边的小事读起，留意谁在做什么。',band:1.25},
  {title:'高中',name:'阅读与表达',note:'用前后文排除熟悉但不合句意的解释。',band:2.35},
  {title:'托福 / 雅思',name:'学术与应用',note:'把词放进讲座、研究和校园事务中，辨别抽象用法。',band:3.55}
];
const POS={n:'noun',v:'verb',a:'adjective',r:'adverb',p:'function word'};
const rows=[],families=new Map(),index=new Map(),HOUR=3600000;
const strip=s=>s.replace(/[{}]/g,'');
const parse=text=>{
  const m=text.match(/\[([^\]]+)\]/);
  const full=text.replace(/[\[\]]/g,'');
  return {text:full,plain:strip(full),clue:m[1],offset:strip(text.slice(0,m.index)).length};
};
const stage=st=>[0,1,2].includes(st.path5?.stage)?st.path5.stage:0;
function settings(st){
  return st.path5??={stage:0,hidden:{},n:0,goals:[0,0,0],skills:Array.from({length:3},()=>[0,0,0,0,0,0]),evidence:[0,0]};
}
function setStage(st,v){
  if(!Number.isInteger(v)||!stages[v]||st.round&&!st.round.finished)return false;
  settings(st).stage=v;A.model(st).mode='auto';return true;
}
const hidden=(st,k)=>k.startsWith('d:')?!!st.path5?.hidden?.[k]:A.held(st,k);
const scopes=scope=>['depth','focus6','confusions','due5'].includes(scope)||scope.startsWith('family:');
function allowed(st,row,scope){
  if(scope==='depth')return !!row.depth;
  if(scope==='focus6')return !!row.depth&&!!row.focus6;
  if(scope.startsWith('family:'))return row.depth&&row.word===scope.slice(7);
  if(scope==='due5')return (row.depth||row.atlas)&&!!st.stats[row.key];
  if(scope==='confusions')return (row.depth||row.atlas)&&!!st.stats[row.key]?.weak;
  return false;
}
function priority(st,r,s,now,scope){
  const level=stage(st),p=st.path5;
  if(s){
    if(s.due>now)return 0;
    const prediction=M.capture(st,r,r.questions[0],s,now);
    return (1-prediction.p)*30+(s.weak?10:0);
  }
  // Change both the reading load and the initial ordering of meanings.
  const tier=level===0?[5,3,1,0]:level===1?[1,4,4,2]:[0,1,4,5];
  const jitter=(Math.imul((r.rank^((st.total+3)*1103)),2654435761)>>>0)/4294967296;
  const has=r.family.some(x=>st.stats[x.key]);
  const band=W.PathlessStudyPack?.lex?.[r.word]||[];
  const familiar=level===0?band[1]===1?5:0:level===1?band[2]===1?4:0:r.focus6?4:0;
  const highFrequency=band[0]>0&&band[0]<=3000?(level===0?4:2):0;
  const starter=!p?.n&&r.word==='charge'&&r.slot===[1,0,3][level]?22:0;
  return (scope==='smart'?9:13)+tier[r.slot]+jitter*7+(has?2:0)+starter+(scope==='smart'?0:familiar+highFrequency);
}
function questionSet(row){
  const group=row.family,others=group.filter(r=>r!==row);
  const order=[row,...others],slots=order.map(r=>r.slot);
  const opts=order.map(r=>r.def);
  const qs=row.samples.map((v,i)=>({
    type:i===3?'transfer':'sense',level:i,fresh:i===3,text:v.text,clue:v.clue,offset:v.offset,
    options:opts,slots,why:row.guide,hint:'注意「'+v.clue+'」这部分，再看 '+row.word+' 和哪些词连用。'
  }));
  function contrast(level,foil){
    const candidates=foil?[row,foil]:order;
    return {type:'contrast',level,text:row.def,options:candidates.map(r=>r.samples[level].plain),
      slots:candidates.map(r=>r.slot),why:row.guide,hint:'试着找出能和「'+row.zh+'」对应的动作或对象。'};
  }
  for(let i=0;i<3;i++)qs.push(contrast(i));
  for(let i=0;i<3;i++)for(const other of others)qs.push(contrast(i,other));
  return qs;
}
for(const [word,data] of pack.families){
  const family=[];families.set(word,family);
  for(const [slot,[pos,def,phrase,guide,...lines]] of data.entries()){
    const base=A.index.get(word),key='d:'+word+':'+slot;
    const r={depth:true,focus6:W.PathlessStudyPack?.focus?.[word]?.includes(slot),word,key,id:key,slot,pos:POS[pos[0]],zh:pos.slice(1),phrase,guide,def,
      source:'一词多义',level:Math.min(3,1+slot),rank:base.rank^(slot+17)*1103515245,
      samples:lines.map(parse),family};
    Object.defineProperty(r,'questions',{configurable:true,get(){
      const qs=questionSet(r);Object.defineProperty(r,'questions',{value:qs});return qs;
    }});
    rows.push(r);index.set(key,r);family.push(r);
  }
}
function contrastSlot(row,level,foil){
  const n=row.family.filter(r=>r!==row).findIndex(r=>r.slot===foil);
  return n===-1?4+level:7+level*(row.family.length-1)+n;
}
function select(st,row,s,now,only){
  const level=stage(st);
  if(!s)return level;
  const early=s.due>now||st.exposed[row.key]>now||only;
  if(early||s.weak)return contrastSlot(row,level,s.foil);
  if(!(s.seen&8))return 3;
  return row.questions[s.prev]?.type==='contrast'?level:4+level;
}
function assess(st,row,a,r,s,now){
  const model=settings(st),q=row.questions[a.qi];
  const bin=model.skills[q.type==='contrast'?1:q.fresh?2:0];
  const missed=!r.correct||!r.independent;
  if(a.mode==='warmup')return;
  if(a.mode==='retry'){
    s.tries++;bin[3]++;if(r.correct)bin[4]++;return;
  }
  const late=a.mode==='due'&&now-s.last>=24*HOUR;
  model.n++;model.goals[stage(st)]++;
  if(r.independent){bin[1]++;if(r.correct)bin[0]++;if(late)bin[5]++}
  else bin[2]++;
  if(Number.isInteger(a.evidence)&&q.clue){
    const start=strip(q.text.slice(0,a.evidence)).length;
    r.cueHit=start>=q.offset&&start<q.offset+q.clue.length;
    model.evidence[1]++;if(r.cueHit)model.evidence[0]++;
  }
  const base=s.base||s.span||24;
  const lag=Math.max(0,(now-s.last)/HOUR/base);
  s.visits++;s.prev=a.qi;
  if(missed){
    if(r.independent)s.miss++;else s.help++;
    s.tier=0;s.weak=true;s.delay=false;s.transfer=false;
    const foil=!r.correct&&!r.unknown?q.slots[r.given]:null;
    if(foil!=null)s.foil=foil;
    s.span=24;
    // Rebuild the exact distinction. Never spend a reserved sentence on
    // immediate feedback, warm-ups or correction.
    const alternate=stage(st)===1?0:1;
    const qi=q.type==='contrast'?stage(st):contrastSlot(row,alternate,s.foil);
    st.round.retry.push({key:row.key,qi,after:st.round.seen.length+2});
  }else{
    s.tier=Math.min(7,s.tier+1);s.correct++;s.weak=false;
    if(late)s.delay=true;
    if(late&&q.fresh&&!(s.seen&8))s.transfer=true;
    const burden=(s.miss+s.help)/s.visits;
    const gain=1.48+Math.min(.9,lag*.35)+(q.fresh ? .25 : 0)-.55*burden;
    s.span=s.last?Math.max(24,Math.min(2160,Math.round(base*gain))):24;
    delete s.foil;
  }
  s.last=now;s.due=now+s.span*HOUR;
  r.grade=r.unknown?'unknown':a.hint?'hint':a.guess?'guess':a.study?'study':r.correct?'pass':'miss';
  r.stage=stage(st);
}
function encode(key,s){
  const [,word,slot]=key.split(':');
  const flags=Number(!!s.weak)+2*Number(!!s.transfer)+4*Number(!!s.delay);
  return [word,slot,...[s.last,s.span,s.base||s.span,s.correct,s.miss,s.help,s.tries,s.tier,flags,s.seen,s.prev,(s.foil??-1)+1]
    .map(v=>(v||0).toString(36))].join('.');
}
function decode(line){
  const [word,slot,...f]=line.split('.'),key='d:'+word+':'+slot;
  const data=f.map(x=>parseInt(x,36));
  if(!index.has(key)||f.length!==12||f.some(x=>!/^[0-9a-z]+$/.test(x))||data.some(n=>!Number.isSafeInteger(n)))throw Error('Invalid sense data');
  const [last,span,base,correct,miss,help,tries,tier,flags,seen,prev,foil]=data;
  if(!base||!span||span>2160||base>2160||tier>7||flags>7||seen>65535||prev>=index.get(key).questions.length||foil>index.get(key).family.length)throw Error('Invalid schedule');
  return [key,{last,span,base,correct,miss,help,tries,tier,weak:!!(flags&1),transfer:!!(flags&2),delay:!!(flags&4),
    seen,prev,visits:correct+miss+help,due:last+span*HOUR,...(foil?{foil:foil-1}:{})}];
}
W.PathlessDepth={rows,index,families,pack,stage,stages,settings,setStage,scopes,allowed,priority,select,assess,hidden,encode,decode};
})();

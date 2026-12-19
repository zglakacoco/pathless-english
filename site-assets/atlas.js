/* Pathless 4. Keep one durable record per authored headword. Nothing here
   assumes historical cohort data. Parameters are transparent starting rules. */
(() => {
'use strict';
const W=window,HOUR=3600000,DAY=24*HOUR;
const pack=W.PathlessAtlasPack;
if(!pack||pack.v!==1||!pack.rows?.length)return;
const names={n:'noun',v:'verb',a:'adjective',r:'adverb',p:'function word'};
const types=['context','cloze','recall','transfer','collocation'];
const labels=['语境辨义','选词填空','拼写回忆','新句迁移','搭配辨析'];
const bands=['基础','进阶','拓展','挑战'];
const normalize=x=>String(x||'').trim().toLowerCase();
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(x,hi));
const wordHash=s=>{let h=5381;for(const l of s)h=((h<<5)+h)^l.charCodeAt(0);return h>>>0};
const index=new Map(),rows=[];
const spellings=[
 'colour color','coloured colored','colourful colorful','favourite favorite','kilometre kilometer',
 'metre meter','centimetre centimeter','millimetre millimeter','nanometre nanometer','litre liter',
 'millilitre milliliter','gramme gram','centre center','theatre theater','neighbour neighbor',
 'neighbourhood neighborhood','organise organize','organisation organization','organised organized',
 'behaviour behavior','humour humor','honour honor','honourable honorable','labour labor',
 'traveller traveler','cancelled canceled','analyse analyze','criticise criticize','apologise apologize',
 'recognise recognize','realise realize','memorise memorize','catalogue catalog',
 'grey gray','defence defense','offence offense','dialogue dialog','cheque check','rumour rumor',
 'programme program','civilisation civilization','moustache mustache','flavour flavor','yoghurt yogurt',
 'practise practice','licence license','jewellery jewelry','sceptical skeptical','maths math',
 'fibre fiber','aluminium aluminum','pajamas pyjamas','archaeology archeology','enquire inquire',
 'specialise specialize','fertiliser fertilizer','tyre tire','judgement judgment','manoeuvre maneuver',
 'plough plow','counsellor counselor','curb kerb','socialise socialize','emphasise emphasize',
 'authorise authorize','industrialise industrialize','enrol enroll','fulfil fulfill','disc disk',
 'defenceless defenseless','favour favor','speciality specialty','axe ax','idealise idealize',
 'characterise characterize','civilised civilized','cosy cozy','doughnut donut',
 'fuelled fueled','labelling labeling',
 'jeweller jeweler','maximise maximize','minimise minimize','optimise optimize','behavioural behavioral'
];
const aliasMap=new Map();
for(const pair of spellings){
  const [a,b]=pair.split(' ');
  aliasMap.set(a,[b]);aliasMap.set(b,[a]);
}
function alternate(word,pos,zh){
  if(['practise','practice'].includes(word)&&pos!=='v')return [];
  if(['license','licence'].includes(word)&&pos!=='n')return [];
  if(['cheque','check'].includes(word)&&!zh.includes('支票'))return [];
  if(['tyre','tire'].includes(word)&&!zh.includes('轮胎'))return [];
  if(['curb','kerb'].includes(word)&&!zh.includes('路缘'))return [];
  if(word==='metre'&&zh.includes('韵'))return [];
  if(word==='meter'&&!zh.includes('米'))return [];
  return aliasMap.get(word)||[];
}
function inflate(text,word,mark=false){
  const surface=text.startsWith('~')?word[0].toUpperCase()+word.slice(1):word;
  return text.replace('~',mark?'{'+surface+'}':surface);
}
const gap=t=>t.replace('~','______');
function questions(r,data){
  const [word,,def,text,,peers,extra,focus,note]=data;
  const choices=[r,...peers.map(n=>rows[n])];
  const options=choices.map(t=>t.word);
  const defs=choices.map(t=>t.def);
  const first=word.slice(0,1);
  const hint=word.length>3?first+'…'+word.slice(-1)+' · '+word.length+' 个字母':word.length+' 个字母';
  const why=inflate(text,word);
  const all=[
    {type:'context',text:inflate(text,word,true),options:defs,peers,
     hint:'这个用法是 '+r.pos+'。先试着用英语把它换一种说法。',clue:note?.[0],why:note?.[1]||word+' 在这里表示「'+r.zh+'」。'},
    {type:'cloze',text:gap(text),gloss:def,options,peers,hint:'目标词的首字母是 '+first+'。',why,clue:note?.[0],detail:note?.[1]},
    {type:'recall',text:gap(text),gloss:def,options:[],hint,why,letters:word.length,clue:note?.[0],detail:note?.[1]}
  ];
  if(extra)all.push({type:'transfer',text:gap(extra),options:[],letters:word.length,
    gloss:def,hint,why:inflate(extra,word),fresh:true});
  if(focus){
    const [,sentence,choices,why]=focus;
    all.push({type:'collocation',text:gap(sentence),options:choices.split('/'),
      why,hint:'先判断空格前后的词如何连用。'});
  }
  return all;
}
for(const data of pack.rows){
  const [word,z,def,text,band,,,focus]=data,zh=z.slice(1),pos=z[0];
  const r={word,id:'atlas-'+word,key:'a:'+word,atlas:true,custom:false,level:Math.min(3,band),band,
    rank:wordHash(word),zh,def,pos:names[pos],source:'词汇进阶 · '+bands[band-1],
    example:inflate(text,word),phrase:focus?.[0],aliases:alternate(word,pos,zh),extra:!!data[6],noted:!!data[8],
    guide:focus?'用 '+focus[0]+' 描述自己的经历。':'遮住原句，试着用 '+word+' 描述另一件事。'};
  Object.defineProperty(r,'questions',{configurable:true,get(){
    const qs=questions(r,data);
    Object.defineProperty(r,'questions',{value:qs});
    return qs;
  }});
  rows.push(r);index.set(word,r);
}
const blank=()=>({rating:1.8,seen:0,goal:5,mode:'auto',skills:types.map(()=>[0,0,0,0,0,0,0]),events:[]});
const model=st=>st.coach||(st.coach=blank());
const held=(st,key)=>key.startsWith('a:')&&Object.hasOwn(st.coach?.held||{},key.slice(2));
function summary(st,now){
  const m=model(st),stats=Object.entries(st.stats).filter(([k])=>k.startsWith('a:')&&index.has(k.slice(2)));
  const windows=[0,0,0,0,0],levels=[0,0,0,0];
  let weak=0,verified=0,pass=0,productive=0;
  for(const [k,s] of stats){
    levels[index.get(k.slice(2)).band-1]++;
    if(held(st,k))continue;
    const left=(Math.max(s.due,st.exposed?.[k]||0)-now)/DAY;
    windows[left<=0?0:left<=1?1:left<=3?2:left<=7?3:4]++;
    if(s.weak)weak++;
    if(s.transfer&&!s.weak)verified++;
    if(s.delay&&!s.weak)pass++;
    if((s.good||0)&4)productive++;
  }
  return {count:stats.length,total:rows.length,weak,verified,pass,productive,windows,levels,skills:m.skills};
}
// span is the time in hours until the next estimated review threshold.
// It is a scheduling prior, not a measured probability of forgetting.
function retention(s,now){
  if(!s?.last)return 0;
  return Math.pow(.85,Math.max(0,now-s.last)/HOUR/Math.max(1,s.span||24));
}
function target(m,st){
  if(m.mode!=='auto')return Number(m.mode);
  const d=W.PathlessDepth;
  if(!d||!st.path5)return m.rating;
  const prior=d.stages[d.stage(st)].band;
  // A path is a starting preference. Independent outcomes can shift it.
  return clamp(prior+.64*(m.rating-1.8),1,4);
}
function skillIndex(q){return types.indexOf(q.type)}
function weakness(m,i){
  const [good,n]=m.skills[i];
  return (n-good+1)/(n+3);
}
function score(st,row,s,now){
  const m=model(st);
  if(s&&s.due<=now)return 30*(1-retention(s,now))+(s.bad?6:0);
  if(s)return -4;
  // Stable shuffled tie breaks prevent an alphabetical stream of new words.
  const dice=(Math.imul(row.rank^(st.total+123),2654435761)>>>0)/4294967296;
  const bonus=row.noted&&m.seen<12?1.35:0;
  return 13-Math.abs(row.band-target(m,st))*9+dice*4+(row.phrase ? .75 : 0)+(row.extra?1:0)+bonus;
}
function select(st,row,s,now){
  const m=model(st);
  if(st.round?.scope==='focus'&&row.phrase)return row.questions.findIndex(q=>q.type==='collocation');
  if(!s){
    const p=clamp(.27+.6*(weakness(m,1)-weakness(m,0)),.13,.68);
    return row.rank%100<100*p?1:0;
  }
  if(s.due>now||st.exposed[row.key]>now){
    if(st.round?.scope==='repair'){
      if(s.bad&16&&row.phrase)return 4;
      if(s.bad&12)return 2;
      return s.prev===0?1:0;
    }
    return 0;
  }
  const catalog=row.questions;
  // New scenes remain sealed for independent due sessions. Failed spelling
  // first gets a supported reconstruction; it must eventually be produced.
  const unseen=catalog.findIndex((q,i)=>q.fresh&&!(s.seen&(1<<i)));
  if(unseen>=0&&s.visits>0&&!s.weak)return unseen;
  if(s.bad&8)return 2;
  const rated=[];
  for(const [i,q] of catalog.entries()){
    if(q.fresh)continue;
    const k=skillIndex(q);
    let priority=(s.bad&(1<<k)?4:0)+(!(s.good&(1<<k))?2:0)+weakness(m,k);
    if(i===s.prev)priority-=1.4;
    if(i===2&&!s.weak)priority+=.84;
    if(q.type==='collocation')priority+=.58;
    if(s.weak&&i===1)priority+=.7;
    rated.push({i,priority});
  }
  return rated.sort((a,b)=>b.priority-a.priority)[0]?.i??0;
}
function correction(row,a){
  const type=row.questions[a.qi].type;
  if(type==='context')return 1;
  if(type==='cloze'||type==='collocation')return 2;
  if(type==='recall'||type==='transfer')return 0;
  return 1;
}
function assess(st,row,a,r,s,now){
  const m=model(st),q=row.questions[a.qi],i=skillIndex(q);
  const record=m.skills[i],success=r.correct&&r.independent;
  if(a.mode==='warmup')return;
  if(a.mode==='retry'){s.tries++;record[3]++;if(r.correct)record[4]++;return}
  const previous=+s.last||0,late=a.mode==='due'&&now-previous>=DAY;
  const oldSpan=s.base||s.span||24,remembered=retention(s,now);
  const grade=r.unknown?'unknown':a.hint?'hint':a.guess?'guess':a.study?'study':r.correct?'pass':'miss';
  const difficulty=row.band+(q.type==='recall' ? .42 : q.type==='transfer' ? .55 : q.type==='collocation' ? .25 : 0);
  const expected=1/(1+Math.exp((difficulty-m.rating-.72)*1.22));
  if(r.independent){
    record[1]++;if(r.correct)record[0]++;
    if(late){record[5]++;record[6]=(record[6]||0)+(r.correct?1:0)}
    m.seen++;
    m.rating=clamp(m.rating+(.13+.22/Math.sqrt(m.seen))*(Number(r.correct)-expected),1,4);
  }else record[2]++;
  const skillBit=1<<i;
  s.visits++;s.prev=a.qi;s.good||=0;s.bad||=0;
  if(success){
    s.correct++;s.good|=skillBit;s.bad&=~skillBit;
    s.tier=Math.min(7,s.tier+1);
    if(late)s.delay=true;
    if(late&&q.fresh&&!(s.seen&(1<<a.qi)))s.transfer=true;
    if(!previous)s.span=24;
    else{
      // A retrieval after a longer delay is stronger evidence. A history of
      // lapses and recent help damp growth. Bound each increase.
      const burden=(s.miss+s.help)/s.visits;
      const gain=1.56+.25*(i===2||i===3)+Math.min(.83,(1-remembered)*2.4)-.43*burden;
      s.span=clamp(Math.round(oldSpan*gain),24,24*90);
    }
  }else{
    if(r.independent)s.miss++;else s.help++;
    s.bad|=skillBit;s.good&=~skillBit;s.delay=false;s.transfer=false;s.tier=0;
    s.span=clamp(Math.round(oldSpan*(grade==='unknown' ? .22 : r.correct ? .57 : .31)),24,48);
  }
  // A successful reconstruction clears the need for remediation, never
  // the separate requirement for a previously unseen transfer item.
  if((s.bad&8)&&q.type==='recall'&&success)s.bad&=~8;
  s.weak=!success||!!s.bad;
  // Unresolved skills never hide behind an easier success.
  if(s.weak)s.span=Math.min(s.span,32);
  s.last=now;s.due=now+s.span*HOUR;
  r.grade=grade;r.span=s.span;r.dim=i;
  if(!success)st.round.retry.push({key:row.key,qi:correction(row,a),after:st.round.seen.length+2});
  m.events=[{word:row.word,at:now,i,grade,delayed:late},...m.events].slice(0,40);
}
// One string per word avoids repeating 16 field names. Word keys survive
// catalogue reordering. The original trail store and all older IDs still work.
function encode(key,s){
  const flags=Number(!!s.weak)+2*Number(!!s.transfer)+4*Number(!!s.delay);
  return [key.slice(2),...[s.last,s.span,s.correct,s.miss,s.help,s.tries,s.tier,flags,s.seen,s.prev,s.good,s.bad,...(s.base&&s.base!==s.span?[s.base]:[])]
    .map(n=>Number(n||0).toString(36))].join('.');
}
function decode(line){
  const [word,...fields]=line.split('.');
  if(!/^[a-z]+$/.test(word)||![12,13].includes(fields.length)||fields.some(n=>!/^[a-z0-9]+$/.test(n)))throw Error('Invalid practice state');
  const values=fields.map(n=>parseInt(n,36));
  const [last,span,correct,miss,help,tries,tier,flags,seen,prev,good,bad,base=span]=values;
  if(values.some(n=>!Number.isSafeInteger(n))||span<1||span>2160||base<1||base>2160||tier>7||flags>7||prev>4||seen>31||good>31||bad>31)
    throw Error('Invalid practice counters');
  return ['a:'+word,{last,span,base,correct,miss,help,tries,tier,seen,prev,good,bad,visits:correct+miss+help,
    weak:!!(flags&1),transfer:!!(flags&2),delay:!!(flags&4),due:last+span*HOUR}];
}
W.PathlessAtlas={rows,index,bands,types,labels,blank,model,score,select,assess,retention,summary,encode,decode,skillIndex,pack,held,target};
})();

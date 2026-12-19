/* Pathless 3 · individual sense scheduling. Delayed, unaided evidence only.
   No text or student identity leaves the active PathlessStorage workspace. */
(() => {
'use strict';
const day=86400000;
const atlas=()=>window.PathlessAtlas,depth=()=>window.PathlessDepth,memory=()=>window.PathlessMemory;
const normal=v=>String(v??'').toLowerCase().normalize('NFKC').trim().replace(/\s+/g,' ');
const clean=v=>String(v||'').replace(/[{}]/g,'');
const unique=q=>q?.answer&&q.distractors?.length===3&&new Set([q.answer,...q.distractors].map(normal)).size===4;
function library(curated,topics){
  const scenes={...window.PathlessSecondScenes,...window.PathlessReadingScenes};
  const list=curated.map(x=>({...x,source:'精练',key:'p:'+x.id,custom:true,
    questions:scenes[x.id]?[...x.questions,scenes[x.id]]:x.questions}));
  const known=new Set(list.map(r=>normal(r.word)+'|'+normal(r.def)));
  for(const g of topics)for(const x of g.words){
    const q=x.questions.find(a=>a.kind==='synonym'&&a.passage);
    const sig=normal(x.word)+'|'+normal(x.definition);
    if(!unique(q)||!x.definition||!x.meaning||known.has(sig)||!q.passage.includes('{'+x.word+'}'))continue;
    const target=x.word.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
    if(new RegExp('(^|[^a-z])'+target+'([^a-z]|$)','i').test(x.definition))continue;
    if(x.definition.length>172||!x.word.trim())continue;
    const options=[q.answer,...q.distractors];
    if(options.some(v=>!normal(v)||normal(v)===normal(x.word)))continue;
    known.add(sig);
    // A reverse recall item cannot be reported as new-context comprehension.
    const one={type:'context',text:q.passage,options,hint:'先判断高亮词的词性，再尝试代入英文释义。',why:x.meaning+'。把释义放回原句，检查是否符合上下文。',clue:''};
    // Give the original sentence when several headwords share a definition.
    const aliases=(x.aliases||[]).filter(alias=>!['goodbye','bean curd','lab','exam','rubber','photo','outskirt','resume'].includes(normal(x.word))&&normal(alias)!=='mathematics');
    const two={type:'recall',text:x.definition,options:[],hint:'首字母 '+x.word[0]+'，共 '+x.word.length+' 个字符。',why:'原句中的表达是 '+clean(q.passage),clue:''};
    list.push({key:'t:'+x.id,id:x.id,word:x.word,zh:x.meaning,def:x.definition,level:Math.min(3,Math.max(1,+x.band||2)),
      aliases,source:g.title,topic:String(g.id),questions:[one,two],guide:'用这个义项写一个发生在不同地点的新句子。'});
  }
  const counts=new Map();
  for(const r of list)counts.set(normal(r.def),(counts.get(normal(r.def))||0)+1);
  for(const r of list)if(!r.custom&&counts.get(normal(r.def))>1){
    const [first,recall]=r.questions;
    const sentence=first.text.replace('{'+r.word+'}','______');
    // Do not leak another occurrence of the same word.
    if(!normal(sentence).includes(normal(r.word)))recall.text+=' · '+sentence;
    recall.text+=' ('+r.word[0]+'…)';
  }
  if(atlas())list.push(...atlas().rows);
  if(depth())list.push(...depth().rows);
  return list;
}
function fresh(){return {v:3,stats:{},pins:[],recent:[],level:1,round:null,scope:'smart',total:0,lists:[],exposed:{}}}
// If the learner has just seen the meaning, record guided practice.
function expose(st,keys,now){
  st.exposed=Object.fromEntries(Object.entries(st.exposed||{}).filter(([,until])=>until>now));
  const a=st.round?.current;
  for(const key of keys){
    st.exposed[key]=now+30*60000;
    if(a&&!a.result&&a.key===key)a.study=true;
  }
}
function stage(s){
  if(!s)return '未练习';
  if(s.weak)return '需要巩固';
  if(s.transfer)return '跨语境验证通过';
  if(s.delay)return '延迟回忆通过';
  return '待独立验证';
}
const validId=(st,key)=>Object.prototype.hasOwnProperty.call(st.stats,key)?st.stats[key]:null;
function inScope(st,row,scope){
  if(depth()?.scopes(scope))return depth().allowed(st,row,scope);
  if(scope==='atlas')return row.atlas;
  if(scope==='focus')return row.atlas&&!!row.phrase;
  if(scope==='repair')return row.atlas&&validId(st,row.key)?.weak;
  if(scope==='notes')return row.atlas&&row.noted;
  if(scope==='novel')return row.atlas&&row.extra;
  if(scope.startsWith('band:'))return row.atlas&&row.band===Number(scope.slice(5));
  if(scope.startsWith('list:'))return !!st.lists.find(x=>'list:'+x.id===scope)?.keys.includes(row.key);
  return scope==='smart'||scope==='core'&&row.custom||scope==='pins'&&st.pins.includes(row.key)||
   scope==='weak'&&validId(st,row.key)?.weak||scope==='topic:'+row.topic;
}
function candidates(st,lib,now,scope='smart',seen=[],includeFuture=false){
  const avoid=new Set(seen),out=[],pins=new Set(st.pins);
  const selected=scope.startsWith('list:')?new Set(st.lists.find(x=>'list:'+x.id===scope)?.keys):null;
  const held=st.coach?.held||{};
  const studied=scope==='smart'&&atlas()?new Set(Object.keys(st.stats).filter(k=>k.startsWith('a:')).map(k=>k.slice(2))):null;
  for(let i=0;i<lib.length;i++){
    const r=lib[i],s=validId(st,r.key);
    if((selected?!selected.has(r.key):scope==='pins'?!pins.has(r.key):!inScope(st,r,scope))||avoid.has(r.atlas?r.word:normal(r.word)))continue;
    if(r.atlas&&Object.hasOwn(held,r.word)||r.depth&&depth().hidden(st,r.key))continue;
    if(!s&&!r.depth&&!r.atlas&&!r.custom&&studied?.has(normal(r.word)))continue;
    if(s&&s.due>now&&!includeFuture)continue;
    if((r.depth||r.atlas)&&st.exposed[r.key]>now&&!includeFuture&&!selected)continue;
    let score=s&&s.due<=now?140+(s.weak?40:0)+Math.min(12,(now-s.due)/day):s?-12:0;
    if(pins.has(r.key))score+=17;
    // A preference only orders eligible work. The due date and reserved
    // transfer questions never move in response to a preference change.
    if(s&&s.due<=now)score+=(st.priority6?.[r.key]||0)*66;
    if(r.custom)score+=20;
    if(r.depth)score+=depth().priority(st,r,s,now,scope);
    else if(r.atlas)score+=atlas().score(st,r,s,now);
    else score-=Math.abs(st.level-r.level)*7;
    if(scope==='smart'&&!r.custom&&i%31===(st.total%31))score+=2;
    out.push({r,score});
  }
  return out.sort((a,b)=>b.score-a.score).map(c=>c.r);
}
function start(st,lib,now,scope='smart',only=null){
  if(st.round&&!st.round.finished)return false;
  const list=only?lib.filter(r=>r.key===only&&!atlas()?.held(st,only)&&!depth()?.hidden(st,only)):candidates(st,lib,now,scope,[],['pins','weak','repair','confusions'].includes(scope));
  const early=(scope.startsWith('list:')||scope.startsWith('family:'))&&!list.length;
  if(early)list.push(...candidates(st,lib,now,scope,[],true));
  const customSize=depth()?.scopes(scope)||['atlas','focus','novel','notes','repair'].includes(scope)||scope.startsWith('band:');
  const size=customSize?atlas()?.model(st).goal||5:5;
  const goal=Math.min(size,new Set(list.map(x=>normal(x.word))).size);
  if(!goal)return false;
  st.scope=scope;
  st.round={scope,early,goal,seen:[],answers:[],retry:[],current:null,finished:false,only};
  return advance(st,lib,now);
}
function advance(st,lib,now,random=Math.random){
  const run=st.round;
  if(!run||run.finished||run.current&&!run.current.result)return false;
  const repeat=run.retry.length&&(run.seen.length>=run.goal||run.retry[0].after<=run.seen.length);
  let row,qi=0;
  if(repeat){
    const ask=run.retry.shift();
    row=lib.find(r=>r.key===ask.key);qi=ask.qi;
  }else if(run.seen.length<run.goal){
    const pool=candidates(st,lib,now,run.scope,run.seen,run.early||['pins','weak','repair','confusions'].includes(run.scope));
    row=run.only?lib.find(r=>r.key===run.only):pool[0];
    if(row){
      const s=validId(st,row.key);
      if(row.depth)qi=depth().select(st,row,s,now,run.only);
      else if(row.atlas&&!run.only)qi=atlas().select(st,row,s,now);
      else if(s&&s.due<=now&&!run.only&&!(st.exposed[row.key]>now)){
        const unseen=row.questions.findIndex((q,i)=>q.type==='transfer'&&!(s.seen&(1<<i)));
        qi=!s.transfer&&unseen>=0?unseen:s.next;
      }else if(s)qi=0;
      run.seen.push(normal(row.word));
    }
  }
  if(!row){run.finished=true;run.current=null;return true}
  const q=row.questions[qi],s=validId(st,row.key);
  const order=q.options.map((_,i)=>i);
  for(let i=order.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
  // An already studied fact seen again in the dictionary is practice.
  // That lookup should not erase its earlier independent evidence.
  const previewed=(row.atlas||row.depth)&&st.exposed[row.key]>now;
  const mode=repeat?'retry':!s?'new':run.only||previewed?'warmup':s.due<=now?'due':'warmup';
  run.current={key:row.key,qi,order,mode,revisit:q.type==='transfer'&&!!(s?.seen&(1<<qi)),hint:false,study:(!!run.only&&!s)||(!repeat&&st.exposed[row.key]>now),guess:false,result:null};
  return true;
}
function answer(st,lib,given,now){
  const run=st.round,a=run?.current;
  if(!a||a.result||run.finished)return false;
  const row=lib.find(r=>r.key===a.key);if(!row)return false;
  const q=row.questions[a.qi],unknown=given===null;
  if(!unknown&&(q.options.length?(!Number.isInteger(given)||given<0||given>=q.options.length||!a.order.includes(given)):!normal(given)))return false;
  const correct=!unknown&&(q.options.length?given===0:[row.word,...(row.aliases||[])].some(x=>normal(given)===normal(x)));
  const independent=!a.study&&!a.guess&&!a.hint&&a.mode!=='retry'&&a.mode!=='warmup';
  const success=correct&&independent;
  const r={key:a.key,given:typeof given==='string'?given.slice(0,100):given,qi:a.qi,mode:a.mode,hint:a.hint,study:a.study,guess:a.guess,correct,independent,unknown,at:now};
  const s=st.stats[row.key]??{visits:0,tier:0,correct:0,miss:0,help:0,tries:0,weak:false,transfer:false,delay:false};
  const trace=(row.atlas||row.depth)&&memory()?.capture(st,row,q,s,now);
  if(row.depth){
    depth().assess(st,row,a,r,s,now);
    const shown=q.type==='contrast'?q.slots:!correct&&!unknown?[q.slots[given]]:[];
    const disclosed=shown.filter(n=>n!==row.slot).map(n=>row.family[n].key);
    if(disclosed.length)expose(st,disclosed,now);
  }else if(row.atlas){
    // The comparison card reveals the selected distractor's definition and
    // example. It cannot come straight back as an unassisted new word.
    if(q.peers&&given>0)expose(st,[atlas().rows[q.peers[given-1]].key],now);
    if(!correct&&typeof given==='string'){
      const peer=atlas().index.get(normal(given));if(peer)expose(st,[peer.key],now);
    }
    atlas().assess(st,row,a,r,s,now);
  }
  else if(a.mode==='new'||a.mode==='due'){
    s.visits+=1;s.weak=!success;
    if(success)s.correct++;else if(independent)s.miss++;else s.help++;
    if(a.mode==='due'&&success&&now-s.last>=day){
      s.delay=true;
      if(q.type==='transfer'&&!(s.seen&(1<<a.qi)))s.transfer=true;
    }
    if(!success){s.delay=false;s.transfer=false}
    s.tier=success?Math.min(5,s.tier+1):0;
    s.due=now+[1,1,3,7,14,30][s.tier]*day;
    s.last=now;
    s.next=row.custom?(a.qi===0?2:a.qi>=2?1:0):1-a.qi;
    st.level=Math.max(1,Math.min(3,st.level+(success ? 0.5 : -0.5)));
    if(!success){
      const qi=row.custom?(a.qi===1?0:1):1-a.qi;
      run.retry.push({key:row.key,qi,after:run.seen.length+2});
    }
  }else if(a.mode==='retry')s.tries++;
  if(trace)memory().finish(st,row,a,r,s,trace,now);
  s.seen=(s.seen||0)|(1<<a.qi);
  st.stats[row.key]=s;
  st.total++;
  a.result={...r};
  run.answers.push(r);
  st.recent=[r,...st.recent].slice(0,50);
  return r;
}
function summary(st,lib,now){
  const all=Object.entries(st.stats).filter(([k])=>!atlas()?.held(st,k)&&!depth()?.hidden(st,k))
    .map(([k,s])=>(k.startsWith('a:')||k.startsWith('d:'))&&st.exposed[k]>s.due?{...s,due:st.exposed[k]}:s);
  return {count:Object.keys(st.stats).length,weak:all.filter(s=>s.weak).length,due:all.filter(s=>s.due<=now).length,
    verified:all.filter(s=>s.transfer&&!s.weak).length,
    next:Math.min(...all.filter(s=>s.due>now).map(s=>s.due),Infinity),
    usable:candidates(st,lib,now).length};
}
// Compact per-sense counters keep a full catalogue well below the workspace limit.
const fields=['visits','tier','correct','miss','help','tries','weak','transfer','delay','due','last','next','seen'];
function pack(st){
  const stats={},small=[],ds=[];
  for(const [k,s] of Object.entries(st.stats)){
    if(k.startsWith('d:')&&depth())ds.push(depth().encode(k,s));
    else if(k.startsWith('a:')&&atlas())small.push(atlas().encode(k,s));
    else stats[k]=fields.map(f=>s[f]??0);
  }
  return JSON.stringify({...st,stats,...(ds.length?{d5:ds.join(',')}:{}),...(small.length?{a4:small.join(',')}:{})});
}
function unpack(raw){
  const st=JSON.parse(raw);
  if(st?.v!==3||!st.stats||!Array.isArray(st.recent)||!Array.isArray(st.pins))return fresh();
  st.lists=Array.isArray(st.lists)?st.lists.filter(x=>x&&typeof x.id==='string'&&typeof x.name==='string'&&Array.isArray(x.keys)):[];
  st.exposed=st.exposed&&typeof st.exposed==='object'?st.exposed:{};
  for(const [key,s] of Object.entries(st.stats)){
    if(Array.isArray(s))st.stats[key]=Object.fromEntries(fields.map((f,i)=>[f,s[i]]));
  }
  if(st.d5){
    if(!depth())throw Error('Sense data is missing');
    for(const line of st.d5.split(',')){
      const [k,s]=depth().decode(line);
      st.stats[k]=s;
    }
    delete st.d5;
  }
  if(st.a4){
    if(!atlas())throw Error('Atlas data is missing');
    for(const line of st.a4.split(',')){
      const [k,s]=atlas().decode(line);
      st.stats[k]=s;
    }
    delete st.a4;
  }
  return st;
}
window.PathlessTrailEngine={pack,unpack,library,fresh,expose,answer,advance,start,summary,stage,candidates,normal,clean,day};
})();

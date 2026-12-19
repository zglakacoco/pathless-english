/* Shared learner calibration and option-level error history.
   Only delayed first attempts update estimates. A correction is a separate
   observation and cannot repair independent evidence in the same visit. */
(()=>{
'use strict';
const H=3600000,DAY=24*H;
const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
const names=['语境理解','拼写回忆','搭配运用','同词辨义'];
const categories={sense:'同词异义',syntax:'词性不同',near:'形近词',meaning:'词义辨析',usage:'搭配选择',spelling:'拼写差异',blank:'未作答'};
const blank=()=>[0,0,0,0]; // observations, successes, log rate, sum of squared forecast errors
const empty=()=>({all:blank(),by:names.map(blank),recent:[],pairs:[]});
const profile=st=>st.memory5??=empty();
const kind=(row,q)=>row.depth?3:q.type==='collocation'?2:q.options.length?0:1;
function factor(m,k){
  if(!m||m.all[0]<4)return 1;
  const g=m.all,l=m.by[k];
  // Partial pooling reduces swings from a handful of difficult reviews.
  const mix=l[0]/(l[0]+10);
  return clamp(Math.exp(g[2]*(1-mix)+l[2]*mix),.58,1.48);
}
const recall=(elapsed,base,scale)=>Math.pow(.85,Math.max(0,elapsed)/Math.max(1,base*scale));
function capture(st,row,q,s,now){
  const k=kind(row,q),base=s.base||s.span||24;
  const elapsed=s.last?(now-s.last)/H:0;
  return {k,base,elapsed,p:recall(elapsed,base,factor(st.memory5,k))};
}
function update(bin,p,hit){
  bin[0]++;bin[1]+=hit;
  const error=hit-p;
  bin[2]=clamp(.988*bin[2]+.19*error,-.59,.42);
  bin[3]+=error*error;
}
// Damerau's single adjacent transposition and one insertion, omission or
// substitution. Do not infer the pupil's intent from an unrelated response.
function typo(a,b){
  if(!a||!b||a===b||Math.abs(a.length-b.length)>1)return false;
  let i=0;while(a[i]===b[i]&&i<a.length)i++;
  if(a.length!==b.length)return a.length>b.length?a.slice(i+1)===b.slice(i):a.slice(i)===b.slice(i+1);
  return a.slice(i+1)===b.slice(i+1)||a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2);
}
function classify(row,q,r){
  if(r.unknown)return {tag:'blank',foil:''};
  if(row.depth){
    const foil=row.family[q.slots[r.given]];
    return {tag:foil.pos===row.pos?'sense':'syntax',foil:foil.key};
  }
  if(q.type==='collocation')return {tag:'usage',foil:q.options[r.given]};
  const peer=q.peers?window.PathlessAtlas.rows[q.peers[r.given-1]]:null;
  if(peer)return {tag:typo(row.word,peer.word)?'near':'meaning',foil:peer.key};
  const raw=String(r.given).toLowerCase().trim();
  const candidate=window.PathlessAtlas.index.get(raw);
  if(candidate)return {tag:typo(raw,row.word)?'near':'meaning',foil:candidate.key};
  return {tag:'spelling',foil:''};
}
function logPair(st,row,q,r,now){
  const m=profile(st),k=row.key;
  if(r.correct&&r.independent&&r.mode==='due'){
    for(const e of m.pairs){
      if(e.key!==k||e.cleared||now-e.at<DAY)continue;
      if(row.depth){
        if(e.foil&&!q.slots.map(i=>row.family[i].key).includes(e.foil))continue;
      }else if(e.tag==='usage'&&q.type!=='collocation'||e.tag==='spelling'&&q.options.length)continue;
      else if(e.foil?.startsWith('a:')&&q.options.length&&!q.peers?.some(i=>window.PathlessAtlas.rows[i].key===e.foil))continue;
      e.cleared=now;
    }
  }
  if(r.correct)return;
  const entry=classify(row,q,r);
  r.trap=entry.tag;r.foil=entry.foil;
  if(r.mode==='warmup'||r.mode==='retry')return;
  const old=m.pairs.find(x=>x.key===k&&x.foil===entry.foil&&x.tag===entry.tag);
  const pair={key:k,qi:r.qi,...entry,n:(old?.n||0)+1,at:now,assisted:!r.independent};
  m.pairs=[pair,...m.pairs.filter(e=>e!==old)].slice(0,64);
}
function finish(st,row,a,r,s,prior,now){
  const q=row.questions[r.qi],m=profile(st);
  logPair(st,row,q,r,now);
  if(!['new','due'].includes(a.mode))return;
  const {k,p,elapsed}=prior;
  if(r.independent&&a.mode==='due'&&elapsed>=24){
    const hit=Number(r.correct);
    update(m.all,p,hit);update(m.by[k],p,hit);
    m.recent.unshift([now,k,hit,Math.round(p*100),Math.round(elapsed)]);
    m.recent.length=Math.min(24,m.recent.length);
    r.expected=Math.round(p*100);
  }
  // The original scheduling rule supplies an unscaled stability. Fit the
  // learner rate once per new interval, never multiply an old adjustment.
  const base=s.span;
  const scale=factor(m,k);
  s.base=base;
  s.span=clamp(Math.round(base*scale),24,s.weak?32:2160);
  s.due=now+s.span*H;
  r.span=s.span;r.scale=Math.round(scale*100);
}
const label=k=>categories[k]||'需要巩固';
window.PathlessMemory={factor,names,profile,capture,finish,recall,label,typo,kind};
})();

/* Pathless · original daily essays, contextual review and speech controls.
   The featured usage has a separate illustration. Transfer items stay sealed. */
(()=>{
'use strict';
const W=window,pack=W.PathlessStudyPack,E=W.PathlessTrailEngine,D=W.PathlessDepth,A=W.PathlessAtlas,M=W.PathlessMemory;
if(!D||!pack?.daily?.length)return;
const escape=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const svg=(path,extra='')=>`<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" ${extra}><path d="${path}"/></svg>`;
const icons={
  audio:svg('M3 9h4l5-4v14l-5-4H3zM16 8c2 2 2 6 0 8M19 5c4 4 4 10 0 14'),
  arrow:svg('M4 12h16m-6-6 6 6-6 6'),back:svg('m15 6-6 6 6 6'),forward:svg('m9 6 6 6-6 6'),
  check:svg('m5 12 4 4 10-10'),cross:svg('M6 6l12 12M6 18 18 6'),
  book:svg('M12 6C9 4 5 4 2 5v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-3-1-7-1-10 1v14'),
  save:svg('M6 4q0-1 1-1h10q1 0 1 1v17l-6-4-6 4z'),
  sun:svg('M3 18h18M5 21h14M6 15a6 6 0 1 1 12 0M12 3v2M3 7l2 2M21 7l-2 2M1 14h2M21 14h2')
};
const dayNumber=now=>Math.floor((now+8*3600000)/86400000);
const epoch=Date.UTC(2026,11,20)/86400000;
function entry(now,back=0){
  const day=dayNumber(now)-back,n=pack.daily.length,date=new Date(day*86400000);
  const [word,slot,lead,detail]=pack.daily[((day-epoch)%n+n)%n];
  return {day,word,row:D.families.get(word)[slot],lead,detail,
    date:date.toISOString().slice(0,10),name:(date.getUTCMonth()+1)+' 月 '+date.getUTCDate()+' 日'};
}
const byKey=new Map(pack.daily.map(x=>['d:'+x[0]+':'+x[1],x]));
const exampleFor=r=>byKey.get(r.key)?.[4];
const pronouncing={noun:'n',verb:'v',adjective:'a',adverb:'r'};
function sounds(r){
  const w=r.word.toLowerCase(),ipa=pack.ipa;
  const pair=(r.depth&&ipa[w+':'+(r.slot+1)])||ipa[w+':'+pronouncing[r.pos]]||ipa[w];
  return Array.isArray(pair)?pair:['',Object.hasOwn(pack.singleUS,w)?pack.singleUS[w]:''];
}
const heteronyms=new Set('abstract accent address attribute bow close compact compound concrete conduct conflict content contract contrast contest defense desert discount entrance extract house lead live minute moderate mouth object offense permit present produce project read recall record refuse row separate subject suspect survey tear upset use wind wound'.split(' '));
function voice(r,plain=false){
  const ipa=sounds(r),word=String(r.word);
  const phrase=heteronyms.has(word)&&r.phrase?r.phrase:word;
  return `<div class="wb-sound">${['en-GB','en-US'].map((tag,i)=>{
    const label=i?'美':'英';
    return `<button type="button" data-say6="${escape(phrase)}" data-accent="${tag}" aria-label="${label}式发音 ${escape(phrase)}" title="设备${label}式英语朗读 · ${escape(phrase)}"><b>${label}</b>${icons.audio}${ipa[i]&&!plain?'<span lang="en">/'+escape(ipa[i])+'/</span>':''}</button>`;
  }).join('')}<small role="status" aria-live="polite"></small></div>`;
}
let speaking,seq=0;
function stop(){
  seq++;
  if(speaking){W.clearTimeout?.(speaking.timer);speaking.node.removeAttribute('aria-busy');speaking.label.textContent='';W.speechSynthesis?.cancel?.();speaking=null}
}
function playVoice(button){
  stop();
  const id=seq,api=W.speechSynthesis,tag=button.dataset.accent,phrase=button.dataset.say6;
  const label=button.closest('.wb-sound').querySelector('small');
  const missing=()=>{if(seq===id)label.textContent='当前设备没有可用的'+(tag==='en-GB'?'英式':'美式')+'英语语音。'};
  if(!api?.getVoices||!W.SpeechSynthesisUtterance){missing();return}
  const run=()=>{
    if(seq!==id)return;
    const voices=api.getVoices().filter(v=>v.lang.replace('_','-').toLowerCase()===tag.toLowerCase());
    if(!voices.length){missing();return}
    // Try a second matching voice if the platform advertises an engine
    // that cannot start. Do not switch accents or replay partial speech.
    voices.sort((a,b)=>Number(!!b.localService)-Number(!!a.localService));
    const attempt=i=>{
      if(seq!==id)return;
      let started=false;
      const speech=new W.SpeechSynthesisUtterance(phrase);
      speech.lang=tag;speech.voice=voices[i];speech.rate=.86;
      speaking={node:button,label,speech};
      button.setAttribute('aria-busy','true');label.textContent='设备朗读 · '+phrase;
      const end=msg=>{
        if(id!==seq||speaking?.speech!==speech)return;
        W.clearTimeout?.(speaking.timer);
        button.removeAttribute('aria-busy');label.textContent=msg;speaking=null;
      };
      const failed=event=>{
        if(id!==seq||speaking?.speech!==speech)return;
        const retry=!started&&i===0&&voices.length>1&&!['canceled','interrupted','not-allowed'].includes(event?.error);
        end('朗读未完成，请检查设备的'+(tag==='en-GB'?'英式':'美式')+'英语语音设置。');
        if(retry)attempt(1);
      };
      speech.onstart=()=>{started=true};
      speech.onend=()=>end('');speech.onerror=failed;
      if(W.clearTimeout)speaking.timer=W.setTimeout(()=>{
        if(speaking?.speech!==speech)return;
        end('设备语音未响应，请稍后重试。');api.cancel?.();
      },12000);
      try{api.speak(speech)}catch{failed()}
    };
    attempt(0);
  };
  if(api.getVoices().length){run();return}
  label.textContent='正在检查设备语音…';
  let waited=false;
  const ready=()=>{if(waited)return;waited=true;api.removeEventListener?.('voiceschanged',ready);run()};
  api.addEventListener?.('voiceschanged',ready);W.setTimeout(ready,700);
}
function wrapWord(line,w){
  const safe=escape(line);
  return /^[a-z]+$/.test(w)?safe.replace(new RegExp('\\b'+w+'(?:s|ed|ing)?\\b','gi'),m=>'<em>'+m+'</em>'):safe;
}
function dailyHTML(today,back,active,held){
  const {word,row:r,name,lead,detail,date}=today;
  const prev=(attr,label,icon,off)=>`<button type="button" data-day6="${attr}" aria-label="${label}" title="${label}"${off?' disabled':''}>${icon}</button>`;
  return `<article class="wb-daily" aria-label="每日一词">
  <div class="wb-intro">
    <div class="wb-overline">${icons.sun}每日一词　<span lang="en">WORD OF THE DAY</span></div>
    <h3 lang="en">${escape(word)}</h3>
    <div class="wb-pos" lang="en">${escape(r.pos)}<span>·</span>${escape(r.phrase)}</div>
    ${voice(r)}
  </div>
  <div class="wb-essay">
    <div class="wb-date">${prev(1,'前一天',icons.back,back===pack.daily.length-1)}<time datetime="${date}">${name}</time>${prev(-1,'后一天',icons.forward,!back)}
      ${back?prev(0,'回到今天','今天',false):''}</div>
    <p class="wb-lead" lang="en">${wrapWord(lead,word)}</p>
    <p class="wb-body" lang="en">${wrapWord(detail,word)}</p>
    <div class="wb-actions">
      <button type="button" class="wb-more" data-more6 aria-expanded="false">${icons.book} 探索用法</button>
      <button type="button" class="wb-dict" data-lex-entry="${escape(word)}" data-sense-target="${escape(r.key)}">完整词条</button>
      ${held?'':`<button type="button" class="wb-practice" data-try6="${escape(r.key)}">${active?'继续上次练习':'换个语境试试'} ${icons.arrow}</button>`}
    </div>
  </div>
  <div class="wb-explore" hidden></div></article>`;
}
function compare(r,stage){
  const order=[r,...r.family.filter(x=>x!==r)];
  const example=exampleFor(r);
  return order.map(x=>`<section><h4>${x===r?'今日用法 · ':''}${escape(x.zh)}</h4>
      <b lang="en">${escape(x.phrase)}</b>
      <p lang="en">${x===r&&example?wrapWord(example,r.word):W.PathlessPathView.sentence(x.questions[stage],{},escape,true)}</p>
      <small>${escape(x.guide)}</small></section>`).join('');
}
function mount({host,state,active,start,expose,stale}){
  if(!host?.addEventListener)return;
  let back=0,current,day;
  const redraw=()=>{
    if(stale())return;
    current=entry(Date.now(),back);day=dayNumber(Date.now());
    host.innerHTML=dailyHTML(current,back,active(),D.hidden(state,current.row.key));
    // Only credit a future answer as independent if the learner did not
    // just encounter this reading on the visible landing page.
    if(!document.hidden&&!host.closest?.('dialog')&&!document.querySelector('dialog[open]')?.open)expose(current.row,false);
  };
  host.addEventListener('click',e=>{
    if(stale())return;
    const b=e.target.closest('button');if(!b)return;
    if(b.dataset.day6!==undefined){
      stop();const shift=Number(b.dataset.day6);
      back=shift?Math.max(0,Math.min(pack.daily.length-1,back+shift)):0;
      redraw();host.querySelector('[data-day6="'+shift+'"]')?.focus({preventScroll:true});
    }else if(b.hasAttribute('data-more6')){
      const box=host.querySelector('.wb-explore');
      box.hidden=!box.hidden;
      if(!box.hidden){box.innerHTML=compare(current.row,D.stage(state));expose(current.row,true)}
      b.setAttribute('aria-expanded',String(!box.hidden));
      b.innerHTML=icons.book+(box.hidden?' 探索用法':' 收起用法');
    }else if(b.dataset.try6&&current.row.key===b.dataset.try6){
      stop();if(!active())expose(current.row,false);
      start('family:'+current.word,current.row.key);
    }
  });
  const update=()=>{
    if(document.hidden||stale())return;
    if(dayNumber(Date.now())!==day){back=0;redraw()}
    else if(!document.querySelector('dialog[open]')?.open)expose(current.row,false);
  };
  document.addEventListener('visibilitychange',update);
  W.addEventListener('pageshow',update);
  redraw();return redraw;
}
function difficulty(r,q){
  // A transparent task estimate. No inferred percentile or exam claim.
  const tier=r.depth?(q.fresh?3:q.level+1):r.band||r.level||2;
  const cost=!q.options.length||q.fresh?1:q.type==='contrast'&&q.options.length===2?-1:0;
  const level=Math.max(1,Math.min(4,tier+cost));
  return [level,A.bands[level-1]];
}
function spentChecks(s,r){
  const tests=r.questions.flatMap((q,i)=>q.type==='transfer'?[i]:[]);
  return tests.length>0&&!s.transfer&&tests.every(i=>s.seen&(1<<i));
}
function status(s,r){
  const spent=spentChecks(s,r);
  const canTransfer=!!(r.depth||r.atlas||r.custom)&&!spent;
  const n=s.weak?0:s.transfer?3:s.delay?2:s.correct?1:0,total=canTransfer?3:2;
  const next=['独立答对','隔天独答','新句通过'];
  const title=n?next[n-1]:s.weak?'需要巩固':'等待独答';
  return `<div class="wb-mastery">
    <div><span>本义掌握度</span> <b>${n} / ${total}</b></div>
    <div class="wb-meter" aria-label="${title}">${next.slice(0,total).map((label,i)=>`<i class="${n>i?'earned':''}" title="${label}"></i>`).join('')}</div>
    <strong>${title}</strong></div>${spent?'<p class="wb-note">新句已练完，暂缺新的迁移验证。本义按两项回忆表现记录。</p>':''}`;
}
const priorities=['降低','自动','优先'];
function frequency(word){
  const rank=pack.lex[word.toLowerCase()]?.[0];
  return rank?'第 '+rank.toLocaleString('en-US')+' 位':'暂无排名';
}
function priorityButtons(key,priority){
  return priorities.map((label,i)=>`<button type="button" data-trail="priority6" data-val="${i-1}" data-priority-key="${escape(key)}" aria-pressed="${i-1===priority}">${label}</button>`).join('');
}
function contextSettings({r,q,st,s,timestamp}){
  const priority=st.priority6?.[r.key]||0,[n,level]=difficulty(r,q);
  return `<details class="wb-settings"><summary><span>学习优先级 <b data-current6>${priorities[priority+1]}</b></span>
   <span>题目难度 <b>${level}</b></span><span>词频 <b>${frequency(r.word)}</b></span></summary>
   <div class="wb-settings-body"><div role="group" aria-label="学习优先级" class="wb-priority">${priorityButtons(r.key,priority)}</div>
    <p>同一义项达到复习时间后，优先项排在前面，降低项靠后。改动不影响本轮成绩。</p>
    <p>难度 ${n} / 4 · 按语境档位和题型估算。词频参考站内 ECDICT 的 COCA 词头排名，数字越小越常见，不区分义项。</p>
    <p>独立答对 ${s.correct} / ${s.correct+s.miss}　·　辅助 ${s.help} 次　·　订正 ${s.tries} 次</p>
    <p>掌握度按独立答对、至少隔一天独答${(r.depth||r.atlas||r.custom)&&!spentChecks(s,r)?'和新句验证':''}记录。需要巩固时重新积累。</p>
    <p>下次复习 · ${timestamp(s.due)}</p></div></details>`;
}
function choices(a,q,r){
  const d=a.result;
  if(!q.options.length){
    return `<div class="wb-typed"><div><small>你的答案</small><b>${escape(d.unknown?'暂时不会':d.given)}</b></div>
      <div><small>参考答案</small><b>${escape(r.word)}</b></div></div>`;
  }
  return `<ul class="wb-results">${a.order.map((id,i)=>{
    const right=id===0,mine=!d.unknown&&id===d.given;
    return `<li class="${right?'wb-correct':mine?'wb-wrong':''}"><span class="wb-idx">${right?icons.check:mine?icons.cross:'ABCD'[i]}</span>
      <span lang="en">${escape(q.options[id])}</span>
      ${right||mine?'<small>'+(mine&&right?'已选 · 正确':mine?'你的选择':'正确答案')+'</small>':''}</li>`;
  }).join('')}</ul>${d.unknown?'<p class="wb-note">本题选择了「暂时不会」。</p>':''}`;
}
function explanation(r,q,d){
  const line=byKey.get(r.key);
  if(r.depth){
    const scene=r.samples[q.fresh?(d.stage??0):q.level===0?1:0];
    // Show one non-reserved example, excluding the exact pair of sentences
    // queued for an immediate correction.
    const excerpt=line?line[3]:'';
    const other=q.type==='contrast'?r.samples[q.level]:scene;
    const same=(!d.correct||!d.independent)&&d.mode!=='retry'&&q.type!=='contrast';
    return `<p class="wb-meaning" lang="en">${line?wrapWord(line[2],r.word):escape(r.def)}</p>
      <p class="wb-gloss">${escape(r.zh)}　<b lang="en">${escape(r.phrase)}</b></p>
      ${excerpt?'<p class="wb-detail" lang="en">'+wrapWord(excerpt,r.word)+'</p>':''}
      <p class="wb-explain">${escape(r.guide)}</p>
      ${same||q.type==='contrast'||excerpt?'':`<blockquote lang="en">${wrapWord(other.plain,r.word)}</blockquote>`}`;
  }
  const def=`<p class="wb-meaning" lang="en">${escape(r.def)}</p>
    <p class="wb-gloss">${escape(r.zh)}${r.phrase?'　<b lang="en">'+escape(r.phrase)+'</b>':''}</p>`;
  const completed=r.atlas&&q.type!=='collocation'&&q.type!=='context'?q.why:'';
  const note=r.atlas?q.detail||((q.type==='context'&&r.noted||q.type==='collocation')?q.why:''):q.why;
  const guidance=r.atlas&&!note&&!completed?contextGuide(r,q):'';
  return def+(note?'<p class="wb-explain">'+escape(note)+'</p>':'')+
    (completed?'<blockquote lang="en">'+wrapWord(completed,r.word)+'</blockquote>':'')+
    (guidance?'<p class="wb-explain">'+guidance+'</p>':'')+
    (r.custom&&r.guide?'<p class="wb-detail">'+escape(r.guide)+'</p>':'');
}
function contextGuide(r,q){
  const before=q.text.split('{')[0].trim().split(/\s+/).slice(-3).join(' ');
  const after=(q.text.split('}')[1]||'').trim().split(/\s+/).slice(0,4).join(' ');
  const part=[before,r.word,after].filter(Boolean).join(' ');
  const using={noun:'看看它指代什么人或事物。',verb:'找出谁做这个动作，动作又影响了谁。',adjective:'留意它描述的是谁或什么。',adverb:'想想它怎样改变动作或程度。'};
  return '再读 <b lang="en">'+escape(part)+'</b>。'+(using[r.pos]||'把英文释义放回句子，再读一次。');
}
function correction(r,q,d){
  let text='';
  if(d.cueHit!==undefined)text+=`<p class="wb-note">${d.cueHit?'你标的词就在关键线索里。':'也可以从标出的「'+escape(q.clue)+'」判断这个意思。'}</p>`;
  if(q.type==='contrast'&&r.depth)text+=`<p class="wb-note">判断依据 · <b lang="en">${escape(r.samples[q.level].clue)}</b></p>`;
  const peer=r.depth?D.index.get(d.foil):d.foil?.startsWith('a:')?A.index.get(d.foil.slice(2)):null;
  if(!d.correct&&peer){
    const scene=peer.depth?peer.samples[q.level===3?(d.stage??0):q.level]:null;
    const comparison=scene?W.PathlessPathView.sentence(peer.questions[q.level===3?(d.stage??0):q.level],{},escape,true):wrapWord(peer.example,peer.word);
    text+=`<div class="wb-compare"><b>${escape(M.label(d.trap))} · 你选的是「${escape(peer.zh)}」</b>
      <p lang="en">${escape(peer.phrase||peer.word)}${!scene?' · '+escape(peer.def):''}</p>
      <p lang="en">${comparison}</p></div>`;
  }else if(!d.correct&&!d.unknown&&q.type==='collocation'){
    text+='<p class="wb-note">把你选的 <b lang="en">'+escape(q.options[d.given])+'</b> 换成 <b lang="en">'+escape(q.options[0])+'</b>，连起来读一遍。</p>';
  }else if(!d.correct&&!d.unknown&&!q.options.length){
    const raw=E.normal(d.given);
    let i=0;while(i<r.word.length&&r.word[i]===raw[i])i++;
    text+=' <p class="wb-note">'+(i===r.word.length?'词尾多了字母':'从第 '+(i+1)+' 个字母开始检查')+' · '+escape(r.word.slice(0,i))+'<mark>'+escape(r.word.slice(i))+'</mark></p>';
  }else if(q.trap&&d.given===1)text+='<p class="wb-note">'+escape(q.trap)+'</p>';
  return text;
}
function review({state:st,r,q,a,run,title,result,btn,timestamp}){
  const s=st.stats[r.key],d=a.result;
  const next=run.retry.length||run.seen.length<run.goal?'下一题':'查看本轮结果';
  const nextBtn=btn('next',next+icons.arrow,'','tr-btn wb-next');
  const ok=d.correct,pinned=st.pins.includes(r.key);
  const pending=!d.correct||!d.independent;
  const schedule=a.mode==='warmup'?'提前练习 · 原排期不变':a.mode==='retry'?'订正单独记录':a.study?'辅助练习 · 接下来换题巩固':pending?'稍后将换题订正':'已记录独立作答';
  return `<div class="wb-review">
    <div class="wb-ribbon">
      <div class="wb-result ${ok?'':'wb-miss'}" role="status"><span>${ok?icons.check:icons.cross}</span>
      <div><strong>${escape(result)}</strong><small>${schedule}</small></div></div>${nextBtn}
    </div>
    <div class="wb-panes">
      <section class="wb-question" aria-label="原题与选择">${title}${choices(a,q,r)}${correction(r,q,d)}</section>
      <aside class="wb-entry" aria-label="本题词义精讲">
        <div class="wb-title"><h2 lang="en">${escape(r.word)}</h2>
          ${btn('pin',icons.save+(pinned?'已收藏':'收藏义项'),r.key,'tr-link wb-pin'+(pinned?' wb-saved':''))}</div>
        <div class="wb-label">${escape(r.pos||'')}${r.focus6?' · 熟词僻义':''}</div>
        ${voice(r)}${status(s,r)}
        ${explanation(r,q,d)}
        <div class="wb-links">
          ${btn('dictionary',icons.book+' 完整词条',r.word,'tr-link')}
          <span>复习 · ${timestamp(s.due)}</span>
        </div>${contextSettings({r,q,st,s,timestamp})}
        ${d.expected!=null?`<small class="wb-note">答前估计 ${d.expected}%　·　间隔系数 ${(d.scale/100).toFixed(2)}×</small>`:''}
      </aside>
    </div>
  </div>`;
}
function setPriority(st,key,value){
  if(!Object.hasOwn(st.stats,key)||![-1,0,1].includes(value))return false;
  const priorities=st.priority6??={};
  if(value)priorities[key]=value;
  else delete priorities[key];
  return true;
}
document.addEventListener('click',e=>{
  const b=e.target.closest?.('[data-say6]');
  if(b)playVoice(b);
});
W.PathlessReview={review,entry,mount,voice,stop,playVoice,exampleFor,sounds,frequency,difficulty,dailyHTML,compare,priorityButtons,setPriority,priorities};
})();

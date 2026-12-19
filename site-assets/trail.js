(() => {
'use strict';
const W=window,E=W.PathlessTrailEngine,teacher=W.PathlessRole==='teacher',landing=W.PathlessEntry==='landing';
const html=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const btn=(id,t,v='',cls='')=>`<button type="button" class="${cls}" data-trail="${id}" data-val="${html(v)}">${t}</button>`;
const art=`<svg class="tr-art" viewBox="0 0 380 230" aria-hidden="true" fill="none">
 <circle cx="218" cy="124" r="104" fill="#28605d"/><circle cx="209" cy="128" r="119" stroke="#8ad7c1" stroke-dasharray="2 8"/>
 <path d="M9 162Q113 85 157 144Q228 225 373 122L380 224H8Z" fill="#29776d"/>
 <path d="M0 197Q117 156 205 190T380 160V230H0Z" fill="#4cb098"/>
 <g transform="translate(95 57) rotate(-13 110 66)"><rect width="184" height="119" rx="12" fill="#092d34" opacity=".55" y="8"/>
 <rect width="184" height="119" rx="12" fill="#bee5d3"/><path d="M17 20H167M17 34H132M17 48H159M17 62H100" stroke="#287668" stroke-width="3"/></g>
 <g transform="translate(144 42) rotate(9 94 72)"><rect y="7" width="176" height="132" rx="13" fill="#092d34" opacity=".4"/>
 <rect width="176" height="132" rx="13" fill="#fffdf3"/><path d="M18 20H53M121 20H157M18 111H156" stroke="#aec9ba" stroke-width="3" stroke-linecap="round"/>
 <text x="20" y="90" font-family="Georgia,serif" font-size="68" font-style="italic" fill="#173d41">Aa</text>
 <path d="m114 71 10 11 24-29" stroke="#128374" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></g>
 <path d="M89 29q1 24 25 25-24 1-25 25-1-24-25-25 24-1 25-25M330 20q2 13 15 15-13 2-15 15-2-13-15-15 13-2 15-15M316 141q2 20 22 22-20 2-22 22-2-20-22-22 20-2 22-22" fill="#ffce70"/>
 <path d="M74 230Q148 197 234 210T317 184" stroke="#e4f5ba" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 14"/></svg>`;
const launch=()=>W.PathlessReadingStudio?.open();
if(landing)return;
const hub=document.querySelector(teacher?'.teacher-hub':'.student-hub');
if(!hub)return;
const slot=document.createElement('div');slot.className='tr-home';
const old=hub.querySelector('a[href^="/classroom"]');
const lessonHref=old?.getAttribute('href')||'/classroom?role='+(teacher?'teacher':'student');
if(old)old.replaceWith(slot);else hub.prepend(slot);
if(teacher){
  slot.innerHTML=`<div class="tr-grid"><div class="tr-hero">${art}<div><div class="tr-kicker">PATHLESS / TEACHING</div>
  <h2>准备下一节课</h2><p>核对材料，布置练习，再根据真实作答安排复讲。</p>
  <a href="${lessonHref}" class="tr-btn tr-light">课堂作业与讲评</a></div></div>
  <div class="tr-side"><div class="tr-kicker">READING STUDIO</div><h3>双篇精读</h3><p>先在原文中找证据，再用一篇陌生材料验证推理。教师试做不计入学生成绩。</p>${btn('read','预览阅读课','','tr-btn')}</div></div>`;
  slot.querySelector('button').onclick=launch;
  return;
}
const A=W.PathlessAtlas,coach=W.PathlessAtlasView,D=W.PathlessDepth,P=W.PathlessPathView,R=W.PathlessReview;
let dailyRefresh;
const lib=E.library(W.PathlessTransferBank||[],W.PathlessTopicGroups||[]),index=new Map(lib.map(r=>[r.key,r]));
const key='pathless-manual-self-trail-v3';
let state=E.fresh(),warning='',stale=false,readOnly=false;
try{
  const stored=E.unpack(W.PathlessStorage.getItem(key));
  if(stored?.v===3&&stored.stats&&Array.isArray(stored.pins)&&Array.isArray(stored.recent)){
    state=stored;
    if(state.round?.current&&!index.has(state.round.current.key))state.round=null;
  }
}catch{readOnly=true;warning='此前的学习进度无法读取，已暂停写入。请刷新或检查浏览器存储。'}
const timestamp=t=>new Date(t).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false});
const counts=(n,t)=>`<div><strong>${n}</strong><span>${t}</span></div>`;
const label={sense:'同词辨义',contrast:'义项对照',cloze:'选词填空',context:'语境辨义',collocation:'搭配补全',transfer:'新语境验证',recall:'英文回忆'};
const reason={new:'新义项',due:'到期复习',retry:'变式订正',warmup:'提前练习'};
const view=document.createElement('dialog');view.id='tr-dialog';view.setAttribute('aria-label','我的语境训练');document.body.append(view);
const signed=W.__PATHLESS_BOOT__?.signedIn;
let page='play',filter='all',query='',limit=35;
function persist(){
  if(stale||readOnly)return;
  try{W.PathlessStorage.setItem(key,E.pack(state));warning=''}catch{warning='进度仅留在当前窗口，保存失败。'}
}
const lists=W.PathlessWordLists?.editor({lib,state,view,html,btn,show,persist,start,busy:openSession});
const listTitle=scope=>state.lists.find(x=>'list:'+x.id===scope)?.name;
const readingIds={street:'p:spare-extra',market:'p:scarce-supply',signal:'p:plausible-believable'};
W.PathlessReadingWords={
  get(id){
    const r=index.get(readingIds[id]);
    return !stale&&r?{word:r.word,saved:state.pins.includes(r.key)}:null;
  },
  pin(id){
    const key=readingIds[id];
    if(stale||!index.has(key))return false;
    if(!state.pins.includes(key))state.pins.unshift(key);
    E.expose(state,[key],Date.now());persist();return !warning;
  }
};
function openSession(){return state.round&&!state.round.finished}
document.addEventListener('pathless-atlas-looked-up',e=>{
  if(stale||!A||!index.get(e.detail)?.atlas)return;
  E.expose(state,[e.detail,...(D?.families.get(index.get(e.detail).word)||[]).map(r=>r.key)],Date.now());persist();
});
function home(){
  const s=E.summary(state,lib,Date.now()),active=openSession(),n=active?state.round.answers.length:0;
  const rs=W.PathlessReadingStudio?.summary();
  const cue=active?'已提交 '+n+' 题，继续上次的进度。':s.due?'有 '+s.due+' 个义项到期，优先用新问题复习。':'读英文，选释义。答错或猜对的词会换一道题再问。';
  slot.innerHTML=`<div class="tr-grid"><section class="tr-hero">${art}<div><div class="tr-kicker">TODAY / 语境挑战</div>
   <h2>${active?'继续这一轮':s.due?'先复习到期词义':'今天，从 5 个词开始'}</h2><p>${cue}</p><div class="tr-actions">
   ${btn('start',active?'继续练习':'开始练习','','tr-btn tr-light')}${P?btn('path','分层训练 · 一词多义','','tr-btn tr-glass'):A?btn('atlas','词汇进阶 · '+A.rows.length.toLocaleString('en-US'),'','tr-btn tr-glass'):btn('choose','选词与进度','','tr-btn tr-glass')}</div></div></section>
   <section class="tr-side"><div class="tr-kicker">READING STUDIO</div><h3>双篇精读</h3>
   <p>先判断，再点选原文证据。换一篇文章，检验能否独立读懂。</p>
   <div class="tr-actions">${btn('read',rs?.attempted?'继续阅读':'开始阅读','','tr-btn')}<span>${rs?.completed||0} / ${rs?.total||3} 篇主文</span></div></section></div>
   <div class="tr-bars">${counts(s.count,'已练义项')+counts(s.weak,'需巩固')+counts(s.due,'到期')+counts(s.verified,'新语境通过')}
   ${btn('lists','我的词表','','tr-btn tr-pale')}<a href="${lessonHref}" class="tr-btn tr-pale">我的课堂作业</a></div>
   ${A||!active&&s.count?`<div class="tr-reminder">${P?btn('atlas','词汇进阶 · '+A.rows.length.toLocaleString('en-US'),'','tr-link'):''}${A?btn('choose','选词与进度','','tr-link'):''}<span>${s.due?'已到复习时间 · '+s.due+' 个义项':isFinite(s.next)?'下次复习 · '+timestamp(s.next):'原创语境 · 分级训练'}</span>
     <div>${state.round?.finished?btn('recap','查看上轮结果','','tr-link'):''}${!active&&s.count?btn('journal','错题与进度','','tr-link'):''}</div></div>`:''}`;
}
function tag(t,c=''){return `<span class="tr-tag ${c}">${html(t)}</span>`}
function sentence(q,feedback){
  const text=html(q.text).replace(/\{([^{}]+)\}/g,'<mark>$1</mark>').replace(/_{3,}/g,'______');
  return feedback&&q.clue?text.replace(html(q.clue),m=>'<span class="tr-clue">'+m+'</span>'):text;
}
function options(a,q){
  return a.order.map((id,i)=>btn('answer',`<b>${'ABCD'[i]}</b><span>${html(q.options[id])}</span>`,id,'tr-option')).join('');
}
function progress(run){
  return `<div class="tr-steps" aria-label="目标 ${run.goal} 个词义">${Array.from({length:run.goal},(_,i)=>{
    const v=run.answers.filter(a=>a.mode!=='retry')[i];
    return '<i class="'+(v?(v.correct&&v.independent?'ok':'help'):i===run.seen.length-1?'here':'')+'"></i>';
  }).join('')}</div>`;
}
function play(){
  const run=state.round;
  if(!run||run.finished)return finish();
  const a=run.current,r=index.get(a.key),q=r.questions[a.qi],done=a.result,mayHelp=a.mode!=='due';
  const intro={sense:'高亮词在这里是什么意思？',contrast:'哪一句里的 '+html(r.word)+' 符合下方释义？',cloze:'根据英文释义和语境选词填空。',context:'高亮词在这里是什么意思？',collocation:'哪个选项能补全搭配？',transfer:r.depth?'换一个陌生的语境，选出高亮词的意思。':q.fresh?'在未见过的句子里写出原词。':'换一个场景，判断高亮词的意思。',recall:r.atlas?'根据语境和英文释义写出原词。':'根据英文释义，回忆上次学过的词。'};
  const why=a.study?'你刚看过这个义项，本题记为有帮助的练习。':r.atlas?coach.decision(r,state.stats[r.key],a):a.mode==='due'?'上次练习已过复习间隔，本题不提供提示。':a.mode==='warmup'?'这次提前练习不改变独立成绩或下次复习时间。':
    a.mode==='retry'?'刚才答错或使用了帮助，换个角度再试一次。':r.depth?'同一个词的不同用法各自安排复习。读完句子，再选择符合语境的解释。':r.custom?'本题来自精选义项，接下来的难度会随作答调整。':'来自「'+r.source+'」主题词库，延迟回忆会要求拼写。';
  const title=(run.scope==='focus6'?'<div class="tr-kicker tr-set-label">熟词僻义专项</div>':listTitle(run.scope)?'<div class="tr-kicker tr-set-label">'+html(listTitle(run.scope))+'</div>':'')+`<div class="tr-line"><div>${tag(a.revisit?'旧场景复习':label[q.type])} ${tag(a.study?'看过释义':reason[a.mode],'soft')} ${r.depth?tag(D.stages[D.stage(state)].title,'soft'):r.atlas?tag(A.bands[r.band-1],'soft'):''}</div><span>${a.mode==='retry'?'巩固练习':run.seen.length+' / '+run.goal}</span></div>
  ${progress(run)}<p class="tr-ask">${intro[q.type]}</p><p class="tr-sentence" lang="en">${r.depth?P.sentence(q,a,html,done):sentence(q,done)}</p>${r.depth&&q.clue&&!done?'<p class="dv-help">可点选一个英文单词，标出你的判断依据。此项不计分。</p>':''}${q.gloss&&(!done||R)?`<div class="a4-gloss"><span>${html(r.pos)}${q.letters?' · '+q.letters+' 个字母':''}</span><b lang="en">${html(q.gloss)}</b></div>`:''}`;
  if(done){
    const right=q.options[0]||r.word,picked=done.unknown?'暂时不会':q.options.length?q.options[done.given]:done.given;
    const alternate=done.correct&&!q.options.length&&E.normal(done.given)!==E.normal(r.word);
    const result=done.correct?alternate?'答对了，另一种拼写也成立':(a.study?'看过释义后答对':a.guess?(a.mode==='retry'||a.mode==='warmup'?'猜对了':'猜对了，稍后再练'):a.hint?'提示后答对':a.mode==='retry'?'订正通过':'答对了'):'再看看句子里的线索';
    if(R)return R.review({state,r,q,a,run,title,result,btn,timestamp});
    const same=r.custom&&lib.find(x=>x.custom&&x.word===r.word&&x.key!==r.key);
    return title+`<div class="tr-feedback ${done.correct?'':'miss'}" role="status"><div class="tr-line"><strong>${result}</strong>${btn('pin',state.pins.includes(a.key)?'已收藏':'收藏义项',a.key,'tr-link')}</div>
      ${done.correct?'':'<p>你的选择　'+html(picked)+'</p>'}<div class="tr-right" lang="en">${alternate?html(done.given)+' / ':''}${html(right)}</div>
      <p>${html(q.why)}</p>${r.atlas?coach.feedback(r,q,done,html):''}${P&&(r.atlas||r.depth)?P.feedback(r,q,done,html):''}${q.trap&&done.given===1?'<p class="tr-trap">容易混淆的地方　'+html(q.trap)+'</p>':''}</div>
      <div class="tr-mini"><div><b>${html(r.word)}</b> <span>${html(r.pos||'')}　${html(r.zh)}</span></div>${r.phrase?'<div lang="en">'+html(r.phrase)+'</div>':''}</div>
      <div class="tr-line tr-next"><details><summary>再看一步</summary><p>${html(r.depth?r.def:r.guide)}</p>${same?'<p>另一个义项 · '+html(same.def)+'（'+html(same.zh)+'）</p>':''}
      <p>复习时间 · ${timestamp(state.stats[r.key].due)}</p>${btn('dictionary',r.atlas?'查看词条':'查完整词条',r.word,'tr-link')}</details>
      ${btn('next',run.retry.length||run.seen.length<run.goal?'下一题':'查看本轮结果','','tr-btn')}</div>`;
  }
  return title+`<div class="tr-options">${q.options.length?options(a,q):
    '<form id="tr-form"><input type="text" id="tr-recall" required maxlength="100" placeholder="输入原词或短语" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="英文答案"><button class="tr-btn">提交</button></form>'}</div>
    ${a.hint?'<p class="tr-hint">'+html(q.hint)+'</p>':''}
    <div class="tr-line tr-tools"><div class="tr-actions">${mayHelp&&!a.hint?btn('hint','给我提示','','tr-link'):''}
    ${btn('unknown','暂时不会','','tr-link')}</div><label><input id="tr-guess" type="checkbox" ${a.guess?'checked':''}> 我在猜</label></div>
    <details class="tr-reason"><summary>为什么练这道题？</summary><p>${html(why)} 选「我在猜」或使用提示后，答对也不会增加独立成绩。</p>${r.depth&&a.mode!=='retry'?btn('pause5','这题有疑问，跳过并暂停此义项',r.key,'tr-link'):r.atlas&&a.mode!=='retry'?btn('hold','这题有疑问，跳过并暂停此词',r.word,'tr-link'):''}</details>`;
}
// Use one renderer for original answers, corrections, and the recent journal.
function reviewItem(a,r){
  const q=r.questions[a.qi];
  if(!q)return '';
  const picked=a.unknown?'暂时不会':a.given===undefined?'':q.options.length?q.options[a.given]:a.given;
  const trap=q.trap&&a.given===1;
  return `<div class="tr-example"><p lang="en">${r.depth?P.sentence(q,a,html,true):sentence(q,true)}</p>
    ${picked?`<p class="tr-picked">我的答案 · ${html(picked)}</p>`:''}
    <p class="tr-key">参考答案 · ${html(q.options[0]||r.word)}</p>
    <p>${html(q.why)}</p>${P&&(r.depth||r.atlas)?P.feedback(r,q,a,html):''}${q.detail?'<p>'+html(q.detail)+'</p>':''}${trap?`<p>${html(q.trap)}</p>`:''}</div>`;
}
function feedbackTag(a){
  if(a.mode==='warmup')return '提前练习';
  if(a.mode==='retry')return a.correct?'变式通过':'变式仍错';
  if(!a.independent)return a.study?'看过释义':a.hint?'用过提示':'猜测作答';
  if(a.mode==='due')return a.correct?'到期答对':'到期答错';
  return a.correct?'独立正确':'首答错误';
}
function journal(){
  const events=state.recent.filter(a=>index.has(a.key));
  const solo=events.filter(x=>x.independent);
  const first=solo.filter(x=>x.mode==='new'),late=solo.filter(x=>x.mode==='due');
  const helped=events.filter(x=>!x.independent&&['new','due'].includes(x.mode));
  const ratio=xs=>xs.length?xs.filter(x=>x.correct).length+'/'+xs.length:'暂无';
  const missed=events.filter(a=>!a.correct||helped.includes(a));
  const schedule=Object.entries(state.stats).filter(([k])=>index.has(k)&&!A?.held(state,k)&&!D?.hidden(state,k)).sort((a,b)=>a[1].due-b[1].due);
  return `<div class="tr-line"><h2>错题与进度</h2>${P?btn('path','分层训练','','tr-link'):''}${btn('choose','选词与进度','','tr-link')}</div>
    <p class="tr-note">最近 ${events.length} 次作答，最多保留 50 次。首答和到期复习只统计独立作答，订正不重复加分。</p>
    <div class="tr-bars">${counts(ratio(first),'独立首答')+counts(ratio(late),'到期独立答对')+counts(helped.length,'辅助作答')}</div>
    <h3>接下来复习</h3>
    <ol class="tr-schedule">${schedule.slice(0,5).map(([k,s])=>`<li><b lang="en">${html(index.get(k).word)}</b>
      <span>${s.weak?'需巩固':'间隔复习'}</span><span>${s.due<=Date.now()?'已到期':timestamp(s.due)}</span></li>`).join('')}</ol>
    <div class="tr-line"><h3>错答和辅助练习</h3>${schedule.some(([,s])=>s.weak)?btn('start','巩固弱项','weak','tr-btn tr-pale'):''}</div>
    <p class="tr-note">${missed.length?'按时间倒序排列。重新答对后也会保留原记录。':'这段记录里没有错答或辅助练习。'}</p>
    ${missed.map(a=>{
      const r=index.get(a.key),q=r.questions[a.qi];if(!q)return '';
      return `<details class="tr-evidence" data-sense="${html(a.key)}" data-foil="${html(a.foil||'')}"><summary><b lang="en">${html(r.word)}</b>
        <span>${timestamp(a.at)} · ${label[q.type]}</span>${tag(feedbackTag(a),'soft')}</summary>
        <p>${html(r.zh)} · ${html(r.def)}</p>${reviewItem(a,r)}
        <p>目前 · ${E.stage(state.stats[a.key])}</p></details>`;
    }).join('')}`;
}
function finish(){
  const answered=state.round?.answers||[],original=answered.filter(x=>['due','new'].includes(x.mode));
  const solo=original.filter(x=>x.independent),retries=answered.filter(x=>x.mode==='retry');
  const scope=state.round?.scope||'smart',path=P&&D.scopes(scope),advanced=A&&['atlas','novel','focus','notes','repair','band:1','band:2','band:3','band:4'].includes(scope);
  const set=listTitle(scope),next=set&&E.candidates(state,lib,Date.now(),state.round.scope).length;
  return `<div class="tr-kicker">ROUND REVIEW ${set?' / '+html(set):''}</div><h2>这一轮，学到了什么？</h2>
   <div class="tr-bars">${counts(solo.length?solo.filter(x=>x.correct).length+'/'+solo.length:'无','独立答对')+counts(original.length-solo.length,'辅助作答')+counts(retries.length?retries.filter(x=>x.correct).length+'/'+retries.length:'无','变式订正')}</div>
   ${state.round?.skipped?`<p class="tr-note">有 ${state.round.skipped} 个词因疑问跳过，未计分。可在分层训练或词汇进阶中恢复。</p>`:''}<p class="tr-note">提前练习单独记录。订正通过后，仍会安排延迟独立复习。</p>
   ${answered.filter(x=>x.mode!=='retry').map(a=>{
     const r=index.get(a.key);if(!r)return '';
     const re=retries.find(x=>x.key===r.key);
     return `<details class="tr-evidence" data-sense="${html(a.key)}" data-foil="${html(a.foil||'')}"><summary><b>${html(r.word)}</b><span>${html(r.zh)}</span>${tag(feedbackTag(a),a.independent&&a.correct?'':'soft')}</summary>
       <p>${html(r.def)}</p>${reviewItem(a,r)}
       ${re?`<h4>${feedbackTag(re)}</h4>${reviewItem(re,r)}`:''}
       <p>${E.stage(state.stats[a.key])} · 下次 ${timestamp(state.stats[a.key].due)}</p>
       ${btn('pin',state.pins.includes(a.key)?'已收藏':'收藏义项',a.key,'tr-link')}</details>`;
   }).join('')}
   <div class="tr-actions tr-next">${path?btn('path','返回分层训练','','tr-btn')+(['depth','focus6'].includes(scope)?btn('start','再来一轮',scope,'tr-btn tr-pale'):btn('families','浏览义项','','tr-link')):set?(next?btn('start','继续这份词表',state.round.scope,'tr-btn'):'')+btn('lists','返回我的词表','','tr-btn tr-pale'):btn('start',scope==='repair'?'回到进阶训练':'再来一轮',scope==='repair'?'atlas':advanced?scope:'','tr-btn')}${advanced?btn('atlas','查看学习计划','','tr-link'):''}${btn('read','用短文试试','','tr-btn tr-pale')}${btn('choose','查看词库','','tr-link')}</div>`;
}
function results(){
  const term=E.normal(query);
  const active=openSession()&&!state.round.current?.result?state.round.current:null;
  const matches=lib.filter(x=>x.key!==active?.key&&(!active||E.normal(x.word)!==E.normal(index.get(active.key)?.word))&&(filter==='all'||x.atlas&&(filter==='atlas'||filter==='band:'+x.band||filter==='notes'&&x.noted||filter==='focus'&&x.phrase||filter==='novel'&&x.extra)||filter==='saved'&&state.pins.includes(x.key)||filter==='seen'&&state.stats[x.key]||filter==='curated'&&x.custom||filter===x.topic)&&(!term||E.normal([x.word,x.zh,x.def,x.phrase,...(x.aliases||[])].join(' ')).includes(term)));
  if(term)matches.sort((a,b)=>Number(E.normal(b.word)===term)-Number(E.normal(a.word)===term)||Number(!!b.atlas)-Number(!!a.atlas));
  const box=view.querySelector('#tr-items');if(!box)return;
  box.innerHTML=`<p class="tr-note">${matches.length} 个义项 · ${active?'当前题的义项已暂时隐藏。':'提前练习不改变复习时间。'}</p>`+matches.slice(0,limit).map(r=>{
    const s=state.stats[r.key];
    const spent=r.custom&&!s?.transfer&&r.questions.every((q,i)=>q.type!=='transfer'||(s?.seen&(1<<i)));
    return `<details class="tr-evidence" data-sense="${html(r.key)}"><summary><b>${html(r.word)}</b><span>${html(r.source)}</span>${tag(E.stage(s),s?.weak?'soft':'')}</summary>
    <p>${html(r.zh)}</p><p lang="en">${html(r.def)}${r.phrase?' · '+html(r.phrase):''}</p>
    <p>${html(r.source)}${r.atlas?' · 辨义、填空与拼写'+(r.extra?'、新句验证':'')+(r.phrase?'、搭配':'')+(r.noted?'、线索精讲':''):r.depth?' · 同词辨义、义项对照与新句验证':r.custom?' · 语境、搭配与两次新场景验证':' · 语境与拼写回忆'}</p>
    ${r.depth?'<p lang="en">'+html(r.samples[D.stage(state)].plain)+'</p>':r.atlas?'<p lang="en">'+html(r.example)+'</p>':''}
    ${r.atlas&&s?.bad?'<p>待巩固 · '+A.labels.filter((_,i)=>s.bad&(1<<i)).join('、')+'</p>':''}
    ${spent?'<p>两个新场景均已见过。后续复习只更新延迟回忆。</p>':''}
    ${s?'<p>独立答对 '+s.correct+' / '+(s.correct+s.miss)+' · 辅助作答 '+s.help+' · 订正 '+s.tries+' 次<br>下次复习 '+timestamp(s.due)+'</p>':''}
    <div class="tr-actions">${btn('pin',state.pins.includes(r.key)?'取消收藏':'收藏义项',r.key,'tr-link')}${r.depth&&D.hidden(state,r.key)?btn('release5','恢复练习',r.key,'tr-link'):A?.held(state,r.key)?btn('release','恢复练习',r.word,'tr-link'):!openSession()?btn('single','练这个词',r.key,'tr-btn tr-pale'):''}</div></details>`;
  }).join('')+(matches.length>limit?btn('more','显示更多','','tr-link'):'');
}
function evidence(){
  const e=W.PathlessVocabEngine;
  if(!e)return '';
  const rows=e.report('self').filter(x=>x.total);
  if(!rows.length)return '';
  return '<details class="tr-evidence"><summary>各项能力的作答记录</summary><p>含站内词汇练习。独立答对数只与独立作答数比较，课堂作业另计。</p>'+
     rows.map(x=>'<div class="tr-line tr-dim"><strong>'+html(x.label)+'</strong><span>独立 '+x.independent+'/'+(x.independent+x.incorrect)+' · 辅助作答 '+(x.assisted+x.assistedIncorrect)+' · 重测 '+x.retry+'</span></div>').join('')+'</details>';
}
function choose(){
  const tabs=[['all','全部义项'],...(A?[['atlas','词汇进阶 · 全部'],['focus','进阶 · 搭配专项'],['notes','进阶 · 线索精讲'],['novel','进阶 · 双语境'],...A.bands.map((t,i)=>['band:'+(i+1),'进阶 · '+t])]:[]),['curated','精选多场景'],['seen','练习记录'],['saved','我的收藏'],...W.PathlessTopicGroups.map(t=>[String(t.id),t.title])];
  const s=E.summary(state,lib,Date.now());
  return `<div class="tr-kicker">WORD LIBRARY</div><div class="tr-line"><h2>我的词义库</h2>${btn('lists','我的词表','','tr-btn tr-pale')}</div>
   <div class="tr-bars">${counts(s.count,'练过')+counts(s.weak,'需巩固')+counts(s.due,'今日到期')+counts(s.verified,'新语境通过')}</div>
   ${evidence()}${A?btn('atlas','词汇进阶计划','','tr-link'):''}${!openSession()&&state.recent.length?btn('journal','错题与进度','','tr-link'):''}<div class="tr-actions">${openSession()?btn('start','继续上次练习','','tr-btn'):btn('start','智能选词','','tr-btn')+btn('start','复习收藏','pins','tr-btn tr-pale')+btn('start','巩固弱项','weak','tr-btn tr-pale')}</div>
   <p class="tr-note">${openSession()?'先完成当前轮次，再开始其他练习。':'展开查看义项，或选择主题后按组练习。'}</p>
   <div class="tr-search"><input type="search" id="tr-query" placeholder="查单词、搭配、释义" aria-label="搜索词义" value="${html(query)}"><select aria-label="选择主题" id="tr-topic">${tabs.map(([v,t])=>' <option value="'+html(v)+'" '+(filter===v?'selected':'')+'>'+html(t)+'</option>').join('')}</select></div>
   <div id="tr-scope"></div><div id="tr-items"></div>`;
}
function topicButton(){
  const code=A&&/^(atlas|band:[1-4]|focus|novel|notes)$/.test(filter)?filter:filter==='curated'?'core':/^\d+$/.test(filter)?'topic:'+filter:'';
  view.querySelector('#tr-scope').innerHTML=!openSession()&&code&&!query?btn('start',code==='focus'?'开始搭配专项':code==='notes'?'开始线索精讲':'练习当前分组',code,'tr-btn tr-pale'):'';
}
function show(reset=true){
  const context={state,btn,html,active:openSession()};
  const body=page==='path'?P.render(context):page==='families'?P.families(context):page==='atlas'?coach.render({state,btn,html,active:openSession()}):page==='journal'?journal():page==='choose'?choose():page==='lists'?'<div class="tr-kicker">WORD LISTS</div>'+lists.render():play();
  const expanded=R&&page==='play'&&state.round?.current?.result;
  view.innerHTML=`<div class="tr-shell${expanded?' wb-shell':''}"><div class="tr-line tr-top"><span><b>Pathless</b>　词汇练习</span>${btn('close','返回学习空间','','tr-link')}</div>
   <div class="tr-stage" tabindex="-1"><div id="tr-alert" role="status">${html(warning)}</div>${body}</div>
   <div class="tr-foot">${signed?'使用当前账号进度 · 同步状态见学习空间':'访客进度保存在此浏览器'} · ${page==='play'?'选择题可用 A–D，Enter 继续':'不同义项分开记录'}</div></div>`;
  if(!view.open)view.showModal();
  if(page==='choose'){results();topicButton()}
  if(reset){view.scrollTop=0;view.querySelector('.tr-stage').focus({preventScroll:true})}
}
function notify(msg){const el=view.querySelector('#tr-alert');if(el)el.textContent=msg}
function start(scope='smart',only){
  if(!openSession()&&!E.start(state,lib,Date.now(),scope,only)){
    page=P&&D.scopes(scope)?'path':'choose';show();notify(scope==='pins'?'还没有收藏，展开词条即可收藏。':scope==='weak'?'暂时没有需要巩固的义项。':'当前范围没有新题或到期题，请换一组。');return;
  }
  page='play';persist();show();
}
function submit(value){
  if(readOnly||stale)return;
  const r=E.answer(state,lib,value,Date.now());if(!r)return;
  persist();
  if(r.mode!=='warmup'){
    const e=W.PathlessVocabEngine,row=index.get(r.key);
    try{
      e.record('self',e.registerTrail(row,row.questions[r.qi]),{correct:r.correct,unknown:r.unknown,retry:r.mode==='retry',assisted:r.hint||r.guess||r.study});
    }catch{warning='本轮已计分，综合记录暂未更新。'}
  }
  show();
}
function bFocus(id,v){view.querySelector('[data-trail="'+id+'"][data-val="'+v+'"]')?.focus({preventScroll:true})}
function action(ev){
  const b=ev.target.closest('[data-trail]');if(!b||stale)return;
  const id=b.dataset.trail,v=b.dataset.val||'',a=state.round?.current;
  if(id.startsWith('list-')&&id!=='list-library'){lists.action(id.slice(5),v);return}
  switch(id){
    case 'path':if(P){page='path';show();persist()}break;
    case 'families':if(P&&!openSession()){page='families';show()}break;
    case 'dv-filter':case 'dv-page':{
      const input=view.querySelector('#dv-query');if(!input)break;
      if(id==='dv-filter')input.value=v;
      view.querySelector('#dv-catalog').innerHTML=P.catalog({state,html,btn},input.value,id==='dv-page'?Number(v):0);
      view.scrollTop=0;input.focus({preventScroll:true});break;
    }
    case 'route':if(D?.setStage(state,Number(v))){persist();show(false);bFocus(id,v)}break;
    case 'pair5':{
      if(openSession()||!P)break;
      const pair=state.memory5?.pairs[Number(v)],r=D.index.get(pair?.key),other=D.index.get(pair?.foil);
      if(!r||!other||r.word!==other.word||!state.stats[r.key]||D.hidden(state,r.key))break;
      // A self-selected pair is a warm-up, even when it is due.
      if(!E.start(state,lib,Date.now(),'family:'+r.word,r.key))break;
      const c=state.round.current;
      c.qi=D.select(state,r,{...state.stats[r.key],foil:other.slot},Date.now(),true);
      // A resolved confusion no longer has a stored foil. E.start may
      // therefore have shuffled a longer question before we selected this pair.
      c.order=c.order.filter(i=>i<r.questions[c.qi].options.length);
      page='play';persist();show();break;
    }
    case 'cue5':if(a&&!a.result&&index.get(a.key)?.depth&&index.get(a.key).questions[a.qi]?.clue){
      if(a.evidence===Number(v))delete a.evidence;else a.evidence=Number(v);
      for(const node of view.querySelectorAll('.dv-cue'))node.setAttribute('aria-pressed',String(Number(node.dataset.val)===a.evidence));
      persist();
    }break;
    case 'atlas':if(A){page='atlas';show()}break;
    case 'browse':page='choose';limit=35;query='';filter=v;show();break;
    case 'mode':case 'goal':{
      if(id==='mode'&&/^(auto|[1-4])$/.test(v))A.model(state).mode=v;
      if(id==='goal'&&[5,10,15].includes(Number(v)))A.model(state).goal=Number(v);
      persist();show(false);
      view.querySelector('[data-trail="'+id+'"][data-val="'+v+'"]')?.focus({preventScroll:true});break;
    }
    case 'release5':if(D?.index.has(v)){delete D.settings(state).hidden[v];persist();show(false)}break;
    case 'pause5':case 'hold':{
      if(!A||!a||a.result||a.mode==='retry')break;
      if(id==='pause5'){
        if(!D?.index.has(v)||a.key!==v)break;
        D.settings(state).hidden[v]=true;
      }else{
        if(a.key!=='a:'+v)break;
        const m=A.model(state);m.held??={};m.held[v]=a.qi+1;
      }
      // Dismissing a new scene reveals it, even without a score.
      const prev=state.stats[a.key];if(prev&&index.get(a.key).questions[a.qi]?.fresh)prev.seen|=1<<a.qi;
      const run=state.round;run.skipped=(run.skipped||0)+1;run.current=null;
      E.advance(state,lib,Date.now());persist();show();break;
    }
    case 'release':if(A?.held(state,'a:'+v)){delete A.model(state).held[v];persist();show(false)}break;
    case 'recap':if(state.round?.finished){page='play';show()}break;
    case 'journal':if(!openSession()){page='journal';show()}break;
    case 'lists':page='lists';lists.clear();show();break;
    case 'list-library':lists.clear();page='choose';show();break;
    case 'read':view.close();launch();break;
    case 'dictionary':W.PathlessLexicon?.open(v,a?.key?.startsWith('d:')?a.key:'');break;
    case 'close':view.close();break;
    case 'start':start(v||'smart');break;
    case 'single':start('smart',v);break;
    case 'choose':page='choose';show();break;
    case 'more':limit+=35;results();break;
    case 'hint':if(a&&!a.result&&a.mode!=='due'){a.hint=true;persist();const old=view.querySelector('#tr-recall')?.value;show(false);if(old)view.querySelector('#tr-recall').value=old}break;
    case 'answer':submit(Number(v));break;
    case 'unknown':submit(null);break;
    case 'priority6':{
      const target=b.dataset.priorityKey;
      if(R&&a?.result&&target===a.key&&R.setPriority(state,target,Number(v))){
        persist();const owner=b.closest('.wb-settings');
        for(const toggle of owner.querySelectorAll('[data-trail="priority6"]'))toggle.setAttribute('aria-pressed',String(toggle===b));
        owner.querySelector('[data-current6]').textContent=R.priorities[Number(v)+1];
      }
      break;
    }
    case 'next':R?.stop();if(E.advance(state,lib,Date.now())){persist();show()}break;
    case 'pin':{
      const removing=state.pins.includes(v);
      state.pins=removing?state.pins.filter(x=>x!==v):[v,...state.pins];persist();
      if(b.classList?.contains('wb-pin')){
        b.classList.toggle('wb-saved',!removing);b.lastChild.textContent=removing?'收藏义项':'已收藏';
      }else b.textContent=removing?'收藏义项':'已收藏，点击取消';
      if(filter==='saved'&&page==='choose')results();break;
    }
  }
}
view.addEventListener('click',action);slot.addEventListener('click',action);
view.addEventListener('submit',e=>{if(e.target.id==='tr-form'){e.preventDefault();submit(view.querySelector('#tr-recall').value)}});
view.addEventListener('input',e=>{
  if(e.target.id==='dv-query')view.querySelector('#dv-catalog').innerHTML=P.catalog({state,html,btn},e.target.value);
  if(e.target.id==='tr-query'){query=e.target.value;limit=35;results();topicButton()}
  if(e.target.id==='tr-guess'&&state.round?.current){state.round.current.guess=e.target.checked;persist()}
});
view.addEventListener('toggle',e=>{
  if(!e.target.open)return;
  const {sense:key,foil,family}=e.target.dataset||{};
  const keys=[key,foil].filter(k=>index.has(k));
  if(family&&D?.families.has(family))keys.push('a:'+family,...D.families.get(family).map(r=>r.key));
  if(keys.length){E.expose(state,keys,Date.now());persist()}
},true);
view.addEventListener('change',e=>{if(page==='lists'){lists.change(e.target);return}if(e.target.id==='tr-topic'){filter=e.target.value;limit=35;results();topicButton()}});
view.addEventListener('keydown',e=>{
  if(e.repeat||e.ctrlKey||e.altKey||e.metaKey||page!=='play'||e.target.matches('input,select,textarea'))return;
  const k=e.key.toUpperCase();
  if(k==='ENTER'&&!e.target.matches('button,summary')&&view.querySelector('[data-trail=next]')){e.preventDefault();view.querySelector('[data-trail=next]').click()}
  else if(/^[ABCD]$/.test(k)){e.preventDefault();view.querySelectorAll('.tr-option')['ABCD'.indexOf(k)]?.click()}
});
view.addEventListener('close',()=>{R?.stop();lists?.clear();if(page==='lists')view.replaceChildren();if(!stale){home();dailyRefresh?.()}});
W.addEventListener('storage',e=>{
  if(e.key==='pl-classroom-refresh'){stale=true;view.close();view.replaceChildren();slot.innerHTML='<p>账号状态已变化，请刷新后继续。</p>'}
});
document.addEventListener('close',e=>{if(e.target.id==='pl-rs'&&!stale)home()},true);
home();
// Older launchers mount during DOMContentLoaded. Preserve them below today's work.
W.addEventListener('DOMContentLoaded',()=>{
  const page=document.getElementById('student');
  if(page&&page.contains(hub))page.prepend(hub);
},{once:true});
const studio=new URLSearchParams(location.search).get('studio');
if(studio==='words'||studio==='read'||studio==='lists'||studio==='atlas'||studio==='path'||studio==='focus'){
  // Reload of a completed deep link must not create a fresh round silently.
  const current=new URL(location.href);current.searchParams.delete('studio');
  history.replaceState(null,'',current.pathname+current.search+current.hash);
  if(studio==='focus'&&P&&W.PathlessStudyPack?.focusCount)start('focus6');else if(studio==='path'&&P){page='path';show();persist()}else if(studio==='atlas'&&A){page='atlas';show()}else if(studio==='words')start();else if(studio==='lists'){page='lists';show()}else launch();
}
if(R)dailyRefresh=R.mount({
  host:document.querySelector('.ur-daily-word .lex-discovery'),state,active:openSession,start,stale:()=>stale,
  expose(r,all){
    const keys=[...(all?r.family:[r]).map(x=>x.key),'a:'+r.word];
    const now=Date.now();
    if(keys.some(k=>!(state.exposed[k]>now+29*60000))){E.expose(state,keys,now);persist()}
  }
});
})();

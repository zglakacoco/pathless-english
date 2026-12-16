// IGCSE 经济学课包 + Wondering 整合一期 (2026-12-12):
// - 36 lessons of rewritten Wondering-style content (pack-content.json: hook + paged
//   blocks, pure English incl. titles) rendered paged, one idea per step
//   (2026-12-16, Claude spec; expanded long-scroll kept for teachers/review);
//   keyTerms/conceptChecks/vocabPractice stay in pack-lessons.json.
// - Tap-any-word card: Chinese gloss + one-line English definition + pronounce +
//   [完整词条] [Explain: 130 pre-generated term cards, pack-explains.json]
//   [还不熟，加入复习]. Graceful degradation when a word has no entry.
// - Per-lesson word-capture archive + lesson-end word cards; concept wrong-question
//   ledger; mixed 今日复习 queue (review-queue.js pure logic, PathlessMastery stays
//   the scheduling source of truth). XP awarded silently (no XP/streak UI yet).
// Storage keys (all pathless-manual-<learner>-*, sync + account isolation as before):
//   -pack-v1 progress, -capture-v1 archive, -concept-v1 ledger, -xp-v1,
//   -pack-page-v1 paged-lesson step/answers.
(()=>{
'use strict';
if(window.PathlessEntry!=='student')return;
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function el(parent,tag,txt='',cls=''){const a=document.createElement(tag);if(txt)a.textContent=txt;if(cls)a.className=cls;parent?.append(a);return a}
const shuffle=a=>a.map(x=>[x,Math.random()]).sort((x,y)=>x[1]-y[1]).map(x=>x[0]);
const RQ=()=>window.PathlessReviewQueue||null;

// ---------- storage / learner / mastery (all guarded: every global is optional) ----------
const store=()=>{try{return window.PathlessStorage||window.localStorage}catch{return window.localStorage}};
const learner=()=>{try{return window.PathlessStudents?.selected?.()||'self'}catch{return 'self'}};
const key=suffix=>'pathless-manual-'+learner()+'-'+suffix;
function readJson(k,fallback){try{const v=JSON.parse(store().getItem(k));return v??fallback}catch{return fallback}}
function writeJson(k,v){try{store().setItem(k,JSON.stringify(v))}catch{}}
const progress=()=>readJson(key('pack-v1'),{lessons:{}});
const saveProgress=p=>writeJson(key('pack-v1'),p);
function mrec(word,event,source='econ-pack'){if(!word)return;try{window.PathlessMastery?.record?.(word,event,source)}catch{}}
function masteryAll(){
  try{if(window.PathlessMastery?.all)return window.PathlessMastery.all()}catch{}
  return readJson(key('mastery-v1'),{});
}
function masteryState(word){
  try{if(window.PathlessMastery?.state)return window.PathlessMastery.state(word)}catch{}
  const r=masteryAll()[word];if(!r||!(r.l||r.r||r.w))return null;
  if(r.b>=4&&r.due>Date.now())return 0;if(r.w>r.r||r.due<=Date.now())return 2;return 1;
}
const stateLabel=s=>s===null?'新词':['已掌握','学习中','待巩固'][s];
function openLex(w){if(!w)return;try{window.PathlessLexicon?.open?.(w)}catch{}}

// ---------- capture archive / concept ledger / xp ----------
function capture(lessonId,label,word,flag){
  const rq=RQ();if(!rq||!word)return;
  const archive=rq.captureWord(readJson(key('capture-v1'),null),lessonId,label,String(word).toLowerCase(),flag,Date.now());
  writeJson(key('capture-v1'),archive);
}
const captureArchive=()=>readJson(key('capture-v1'),{v:1,ctx:{}});
function conceptAnswer(lessonId,check,right){
  const rq=RQ();if(!rq||!check?.id)return;
  const ledger=readJson(key('concept-v1'),{});
  // Legacy entries keyed lessonId#<index> pointed into the old 3-question sets;
  // those questions were replaced wholesale 2026-12-15, so the records are
  // invalid and pruned on first write (release note must disclose this).
  for(const k of Object.keys(ledger))if(k.includes('#'))delete ledger[k];
  const id=check.id;
  const entry=rq.applyConceptResult(ledger,id,{src:'econ-pack',lessonId,qid:id},right,Date.now());
  if(entry){ledger[id]=entry;writeJson(key('concept-v1'),ledger)}
}
function awardXp(amount){
  const rq=RQ();if(!rq)return;
  let state=rq.awardXp(readJson(key('xp-v1'),null),amount,Date.now());
  state=rq.maybeEarnFreeze(state,Date.now());
  writeJson(key('xp-v1'),state);
}

// ---------- sound (Web Audio synth, ported from the approved reference demo) ----------
let AC=null,soundOn=true;
try{soundOn=window.localStorage.getItem('pathless-pack-sound')!=='off'}catch{}
function ac(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch{}}if(AC&&AC.state==='suspended')AC.resume();return AC}
function tone(f0,f1,t0,dur,type,vol){
  if(!soundOn)return;const c=ac();if(!c)return;
  const o=c.createOscillator(),g=c.createGain(),st=c.currentTime+t0;
  o.type=type||'sine';o.frequency.setValueAtTime(f0,st);
  o.frequency.exponentialRampToValueAtTime(Math.max(f1,1),st+dur);
  g.gain.setValueAtTime(vol||.12,st);g.gain.exponentialRampToValueAtTime(.0001,st+dur);
  o.connect(g).connect(c.destination);o.start(st);o.stop(st+dur+.03);
}
const sfx={
  tap:()=>tone(660,880,0,.07,'sine',.05),
  right:()=>{tone(784,784,0,.12,'sine',.1);tone(1047,1047,.09,.16,'sine',.1)},
  wrong:()=>tone(196,174,0,.18,'sine',.05),
  done:()=>{[523,659,784,1047].forEach((f,i)=>tone(f,f,i*.1,.22,'sine',.1))},
};
function soundToggle(parent){
  const b=el(parent,'button',soundOn?'🔊 音效开':'🔇 音效关','btn secondary pk-sound');b.type='button';
  b.onclick=()=>{soundOn=!soundOn;try{window.localStorage.setItem('pathless-pack-sound',soundOn?'on':'off')}catch{}b.textContent=soundOn?'🔊 音效开':'🔇 音效关';if(soundOn)sfx.tap()};
  return b;
}
function speak(text){
  if(!('speechSynthesis' in window))return false;
  speechSynthesis.cancel();
  const u=new SpeechSynthesisUtterance(text);u.lang='en-US';u.rate=.85;speechSynthesis.speak(u);
  return true;
}


// ---------- answer feedback bar (Claude spec, Huddo #132649) ----------
// Bottom sheet: verdict colour + icon, one-line judgement, explanation
// (clamped to 3 lines with an expand toggle), full-width continue button.
// It reserves page padding while open and scrolls the question up so the
// options are never covered; mobile height caps at 1/3 of the screen.
let fbBar=null,fbContinueFn=null;
function ensureFeedbackBar(){
  if(fbBar)return fbBar;
  fbBar=document.createElement('div');fbBar.className='pk-feedback';fbBar.hidden=true;
  fbBar.setAttribute('role','status');fbBar.setAttribute('aria-live','polite');
  document.body.append(fbBar);
  document.addEventListener('keydown',e=>{
    if(!fbBar||fbBar.hidden||e.key!=='Enter')return;
    const t=e.target;
    if(t&&(/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)||t.isContentEditable))return;
    if(t&&t.classList?.contains('pk-feedback-continue'))return; // native click
    e.preventDefault();fbContinueFn?.();
  });
  return fbBar;
}
function hideFeedback(){
  if(fbBar)fbBar.hidden=true;
  fbContinueFn=null;
  document.body.classList.remove('pk-fb-open');
}
function showFeedback({right,why,anchor,continueLabel='继续',onContinue}){
  const bar=ensureFeedbackBar();
  bar.className='pk-feedback '+(right?'right':'wrong');
  bar.replaceChildren();
  const head=el(bar,'div','','pk-feedback-head');
  el(head,'span',right?'✓':'✕','pk-feedback-icon');
  el(head,'b',right?'答对了':'再想想');
  if(why){
    const whyEl=el(bar,'div',why,'pk-feedback-why');
    requestAnimationFrame(()=>{
      if(whyEl.scrollHeight>whyEl.clientHeight+2){
        const more=el(bar,'button','展开解析','pk-feedback-more');more.type='button';
        more.onclick=()=>{
          const open=whyEl.classList.toggle('open');
          more.textContent=open?'收起解析':'展开解析';
        };
        bar.insertBefore(more,bar.querySelector('.pk-feedback-continue'));
      }
    });
  }
  const btn=el(bar,'button',continueLabel,'btn pk-feedback-continue');btn.type='button';
  fbContinueFn=()=>{hideFeedback();onContinue?.()};
  btn.onclick=()=>fbContinueFn?.();
  bar.hidden=false;
  document.body.classList.add('pk-fb-open');
  // push the question up if the bar would cover the options
  requestAnimationFrame(()=>{
    if(!anchor?.getBoundingClientRect)return;
    const overlap=anchor.getBoundingClientRect().bottom-bar.getBoundingClientRect().top;
    if(overlap>0)window.scrollBy?.({top:overlap+12,behavior:'smooth'});
  });
}
// Settle a set of option buttons: correct highlighted, chosen pops when
// right and shakes (<=300ms) when wrong. Reduced-motion handled in CSS.
function markOptions(btns,correctText,chosen,right){
  btns.forEach(x=>{
    x.disabled=true;
    x.style.background=x.textContent===correctText?'#cdf1dd':x===chosen?'#ffe0d6':'white';
    if(x.textContent===correctText)x.classList.add('pk-opt-correct');
  });
  if(chosen)chosen.classList.add(right?'pk-opt-pop':'pk-opt-shake');
}

// ---------- pack data ----------
let packData=null,contentData=null,explainsData=null,packPromise=null;
const byId=new Map(),explainByTerm=new Map();
function fetchJson(url){return fetch(url).then(r=>r.ok?r.json():null).catch(()=>null)}
function loadPack(){
  if(packData)return Promise.resolve(packData);
  return packPromise||(packPromise=Promise.all([
    fetchJson('/pack-lessons.json'),fetchJson('/pack-content.json'),fetchJson('/pack-explains.json')
  ]).then(([pack,content,explains])=>{
    packData=pack&&Array.isArray(pack.lessons)?pack:null;
    contentData=content&&content.lessons?content.lessons:{};
    explainsData=explains&&Array.isArray(explains.explains)?explains.explains:[];
    if(packData)for(const l of packData.lessons)byId.set(l.id,l);
    for(const x of explainsData)explainByTerm.set(String(x.term||'').toLowerCase(),x);
    return packData;
  }));
}
const UNITS=[
  ['1','The Basic Economic Problem'],
  ['2','The Allocation of Resources'],
  ['3','Microeconomic Decision Makers'],
  ['4','Macroeconomics: Government and the Whole Economy'],
  ['5','Living Standards and Economic Development'],
  ['6','International Trade and Globalisation']
];
const lessonNo=id=>{const m=String(id).match(/-l(\d+)$/);return m?+m[1]:0};
const lessonLabel=l=>'Economics L'+lessonNo(l.id)+' · '+l.titleEn;

// ---------- topic questions (built lazily: topic-vocab*.js load after this script) ----------
let topicCache=null;
function topicMap(){
  if(topicCache)return topicCache;
  const m=new Map();
  for(const g of window.PathlessTopicGroups||[])for(const w of g.words||[]){
    const k=String(w.word||'').toLowerCase();if(k&&!m.has(k))m.set(k,w);
    for(const a of w.aliases||[]){const ak=String(a).toLowerCase();if(ak&&!m.has(ak))m.set(ak,w)}
  }
  topicCache=m;return m;
}

// ---------- lemmatizer (my-reading.js pattern, simplified candidate rules) ----------
const irregular={went:'go',gone:'go',took:'take',taken:'take',made:'make',saw:'see',seen:'see',came:'come',got:'get',gotten:'get',gave:'give',given:'give',found:'find',thought:'think',told:'tell',became:'become',left:'leave',felt:'feel',brought:'bring',began:'begin',begun:'begin',kept:'keep',held:'hold',wrote:'write',written:'write',stood:'stand',heard:'hear',meant:'mean',met:'meet',ran:'run',paid:'pay',sat:'sit',spoke:'speak',spoken:'speak',lay:'lie',led:'lead',grew:'grow',grown:'grow',lost:'lose',fell:'fall',fallen:'fall',sent:'send',built:'build',understood:'understand',drew:'draw',drawn:'draw',broke:'break',broken:'break',spent:'spend',rose:'rise',risen:'rise',drove:'drive',driven:'drive',bought:'buy',wore:'wear',worn:'wear',chose:'choose',chosen:'choose',taught:'teach',caught:'catch',fought:'fight',sought:'seek',children:'child',men:'man',women:'woman',people:'person',feet:'foot',teeth:'tooth',mice:'mouse',better:'good',best:'good',worse:'bad',worst:'bad'};
let lexIndex=null;const shards={};
fetch('/lexicon-index.json').then(r=>r.ok?r.json():null).then(l=>{if(Array.isArray(l))lexIndex=new Set(l.map(x=>String(x).toLowerCase()))}).catch(()=>{});
function shard(c){return shards[c]||(shards[c]=fetch('/lexicon-'+c+'.json').then(r=>r.ok?r.json():{}).catch(()=>({})))}
async function lexEntry(w){if(!/^[a-z]/.test(w))return null;try{return (await shard(w[0]))[w]||null}catch{return null}}
function known(w){return !!(lexIndex&&lexIndex.has(w))||topicMap().has(w)}
function lemma(raw){
  const t=String(raw||'').toLowerCase().replace(/[’']s$/,'').replace(/[’]/g,"'");
  if(irregular[t])return irregular[t];
  if(known(t))return t;
  const c=[];
  if(/ies$/.test(t))c.push(t.slice(0,-3)+'y');
  if(/es$/.test(t))c.push(t.slice(0,-2));
  if(/s$/.test(t))c.push(t.slice(0,-1));
  if(/ied$/.test(t))c.push(t.slice(0,-3)+'y');
  if(/ed$/.test(t)){c.push(t.slice(0,-2),t.slice(0,-1));if(/(.)\1ed$/.test(t))c.push(t.slice(0,-3))}
  if(/ing$/.test(t)){c.push(t.slice(0,-3),t.slice(0,-3)+'e');if(/(.)\1ing$/.test(t))c.push(t.slice(0,-4))}
  if(/ier$|iest$/.test(t))c.push(t.replace(/i(er|est)$/,'y'));
  if(/er$|est$/.test(t)){c.push(t.replace(/(er|est)$/,''),t.replace(/(r|st)$/,''));if(/(.)\1(er|est)$/.test(t))c.push(t.replace(/.(er|est)$/,''))}
  if(/ly$/.test(t))c.push(t.slice(0,-2),t.slice(0,-3)+'le');
  return c.find(known)||t;
}

// ---------- page shell + entry card ----------
const page=document.createElement('section');page.id='econ-pack';page.className='page';
document.querySelector('main')?.append(page);
function openPack(view){
  if(window.go)window.go('econ-pack');
  page.replaceChildren();el(page,'p','正在加载课包…','pk-loading');
  loadPack().then(d=>{
    if(!d){page.replaceChildren();el(page,'p','课包数据加载失败，请稍后再试。','pk-loading');return}
    if(view==='review')renderReview();else renderBrowse();
  });
}
window.PathlessPack={open:()=>openPack(),openReview:()=>openPack('review')};
let inited=false;
function init(){
  if(inited)return;
  const anchor=$('#subjectChoices');if(!anchor)return;
  inited=true;
  const entry=document.createElement('div');entry.className='econ-entry pk-entry';
  entry.innerHTML='<div><div class="eyebrow" style="color:#a8d7ce">IGCSE ECONOMICS · COURSEBOOK PACK</div><h3>经济学课包 · 章节精读</h3><p>按教材 36 章编写的纯英文分级课文：点词小卡、术语 Explain、生词卡与今日复习，进度记入全站熟练度档案。</p></div><div class="pk-tools"><button class="btn secondary" id="pkReview" type="button">今日复习</button><button class="btn" id="pkOpen" type="button">打开课包 · 36 课</button></div>';
  anchor.after(entry);
  entry.querySelector('#pkOpen').onclick=()=>openPack();
  entry.querySelector('#pkReview').onclick=()=>openPack('review');
}
init();if(!inited)addEventListener('DOMContentLoaded',init);

// ---------- browse view ----------
function dueCounts(){
  const rq=RQ();if(!rq)return null;
  try{return rq.buildQueue(masteryAll(),readJson(key('concept-v1'),{}),Date.now()).counts}catch{return null}
}
function renderBrowse(){
  const d=packData,prog=progress();
  hideWordCard();hideFeedback();page.classList.remove('pk-paged');
  page.replaceChildren();
  const hero=el(page,'div','','pk-hero');
  el(hero,'div','IGCSE ECONOMICS · 学科课包','eyebrow');
  el(hero,'h2','经济学课包：用英语学经济学');
  el(hero,'p','课文按教材章节与术语原创编写（'+(d.source||'Cambridge IGCSE Economics Coursebook')+'），纯英文内容。点任意单词看小卡，术语有 Explain 讲解；查过的词和答错的概念题会进入今日复习。');
  const doneCount=d.lessons.filter(l=>prog.lessons?.[l.id]?.done).length;
  el(hero,'div','课包进度：已完成 '+doneCount+' / '+d.lessons.length+' 课','pk-progress');
  const bar=el(page,'div','','pk-topbar');
  const back=el(bar,'button','← 返回学科能力','btn secondary');back.type='button';back.onclick=()=>{if(window.go)window.go('subjects')};
  const counts=dueCounts();
  const dueTotal=counts?counts.vocabDue+counts.conceptDue:0;
  const reviewBtn=el(bar,'button',dueTotal?'今日复习 · '+dueTotal+' 题到期':'今日复习','btn');reviewBtn.type='button';
  reviewBtn.onclick=renderReview;
  el(bar,'span','','spacer');
  soundToggle(bar);
  for(const [num,en] of UNITS){
    const ids=(d.units&&d.units[num])||d.lessons.filter(l=>l.id.startsWith('econ-u'+num+'-')).map(l=>l.id);
    if(!ids.length)continue;
    const sec=el(page,'section','','pk-unit');
    const head=el(sec,'div','','pk-unit-head');
    el(head,'span','UNIT '+num,'pk-unit-no');
    el(head,'h3',en);
    const uDone=ids.filter(id=>prog.lessons?.[id]?.done).length;
    el(head,'span',uDone+' / '+ids.length+' done','pk-unit-count');
    const list=el(sec,'div','','pk-lessons');
    for(const id of ids){
      const l=byId.get(id);if(!l)continue;
      const st=prog.lessons?.[id];
      const row=el(list,'button','','pk-lesson-row');row.type='button';
      el(row,'span','LESSON '+lessonNo(id),'pk-lno');
      const mid=el(row,'span');
      el(mid,'b',l.titleEn);
      el(mid,'small',l.chapterRef);
      const savedStep=pageStateAll()[id];
      const inProgress=!st?.done&&savedStep&&(savedStep.step>0||Object.keys(savedStep.answers||{}).length);
      el(row,'span',st?.done?'✓ 已完成 · 概念题 '+st.conceptRight+'/'+st.conceptTotal:inProgress?'进行中 · 第 '+((savedStep.step||0)+1)+'/'+countSteps(l)+' 页':'未开始','pk-status'+(st?.done?' done':''));
      row.onclick=()=>{sfx.tap();renderLesson(l)};
    }
  }
  page.scrollIntoView?.();
}

// ---------- inline text: **term** highlights + tap-any-word ----------
function appendInline(parent,text,lesson){
  String(text||'').split(/\*\*(.+?)\*\*/g).forEach((part,i)=>{
    if(i%2===1){
      const s=el(parent,'span',part,'pk-termhl');
      s.title='点看术语卡';
      s.onclick=ev=>{ev.stopPropagation();openTermCard(part,lesson,s)};
    }else appendTokens(parent,part,lesson);
  });
}
function appendTokens(div,text,lesson){
  let last=0;
  for(const m of String(text).matchAll(/[A-Za-z][A-Za-z’'-]*/g)){
    if(m.index>last)div.append(document.createTextNode(text.slice(last,m.index)));
    const s=el(div,'span',m[0],'pk-w');
    const raw=m[0];
    s.onclick=ev=>{ev.stopPropagation();openWordCard(raw,lesson,s)};
    last=m.index+m[0].length;
  }
  if(last<text.length)div.append(document.createTextNode(text.slice(last)));
}

// ---------- lesson view: paged (default) + expanded (long scroll) ----------
// Paged mode (Claude spec, Huddo #132649): one idea per step, progress dots on
// top, fixed BACK/NEXT at the bottom, a step with a concept check cannot be
// left via NEXT until the check is answered (challenges may be skipped).
// Tail sequence: key terms -> vocab practice -> challenge steps -> summary.
// Completion still needs only the 4 in-lesson checks. Expanded mode is the
// old long-scroll view for teachers/review; both share answers + page state.
// Per-learner state: pathless-manual-<learner>-pack-page-v1
//   {lessonId:{step,answers:{qid:right},skipped:[qid],finished,at}}
// Resume: an unfinished lesson reopens at the saved step with answered checks
// restored. A finished lesson (reached the summary step) reopens fresh at
// step 0 for a redo; 重做本课 on the summary does the same on demand.
const pageStateAll=()=>readJson(key('pack-page-v1'),{});
function saveLessonState(lesson,state){
  const all=pageStateAll();
  all[lesson.id]={step:state.step||0,answers:state.answers||{},skipped:[...(state.skipped||[])],finished:!!state.finished,at:Date.now()};
  writeJson(key('pack-page-v1'),all);
}
function resetLesson(lesson){const all=pageStateAll();delete all[lesson.id];writeJson(key('pack-page-v1'),all);renderLesson(lesson,'paged')}
// Step count mirrors buildSteps below (browse "进行中 · 第 x/y 页" label).
function countSteps(lesson){
  const content=contentData?.[lesson.id];
  const checks=lesson.conceptChecks||[];
  let n=1; // intro
  if(content?.pages?.length){
    for(const pg of content.pages){
      n+=1;
      const placed=pg.check==null?[]:(Array.isArray(pg.check)?pg.check:[pg.check]);
      n+=Math.max(0,placed.length-1); // extra checks get their own step
    }
  }else{
    n+=1+checks.filter(c=>c.position!=='end-of-lesson').length;
  }
  if(lesson.keyTerms?.length||lesson.crossLinks?.length)n+=1;
  n+=1; // vocab practice
  n+=checks.filter(c=>c.position==='end-of-lesson').length;
  n+=1; // summary
  return n;
}
function renderLesson(lesson,mode='paged'){
  hideWordCard();hideFeedback();
  page.replaceChildren();
  const content=contentData?.[lesson.id];
  // capture: key terms join this lesson's word cards even if never tapped
  for(const t of lesson.keyTerms||[])capture(lesson.id,lessonLabel(lesson),t.term,4);
  const checks=lesson.conceptChecks||[];
  const saved=pageStateAll()[lesson.id]||{};
  const alreadyDone=!!progress().lessons?.[lesson.id]?.done;
  const fresh=alreadyDone&&saved.finished;
  const answers=fresh?{}:{...(saved.answers||{})};
  const skipped=new Set(fresh?[]:(saved.skipped||[]));
  const checkState={
    answers,skipped,step:0,finished:false,completed:false,
    answered:0,right:0,inAnswered:0,
    inTotal:checks.filter(c=>c.position!=='end-of-lesson').length
  };
  for(const c of checks){
    if(c.id in answers){checkState.answered++;if(answers[c.id])checkState.right++;if(c.position!=='end-of-lesson')checkState.inAnswered++}
  }
  if(fresh)saveLessonState(lesson,checkState);
  const summaryHost=document.createElement('div');summaryHost.className='pk-summary';
  const completeOpts={scroll:mode!=='paged',onRedo:()=>resetLesson(lesson)};
  const onAnswer=()=>{saveLessonState(lesson,checkState);maybeCompleteLesson(lesson,checkState,summaryHost,completeOpts)};
  // top bar
  const bar=el(page,'div','','pk-topbar');
  const back=el(bar,'button','← 返回课包目录','btn secondary');back.type='button';back.onclick=()=>{hideFeedback();renderBrowse()};
  el(bar,'span','','spacer');
  const modeBtn=el(bar,'button',mode==='paged'?'整课展开':'分页阅读','btn secondary');modeBtn.type='button';
  modeBtn.title=mode==='paged'?'老师/复习用：整课长滚动展开':'回到一页一步的分页阅读';
  modeBtn.onclick=()=>renderLesson(lesson,mode==='paged'?'expanded':'paged');
  soundToggle(bar);
  const toSubjects=el(bar,'button','学科能力','btn secondary');toSubjects.type='button';toSubjects.onclick=()=>{hideFeedback();if(window.go)window.go('subjects')};

  // ---- section builders shared by both modes ----
  const buildIntro=host=>{
    const head=el(host,'div','','pk-head');
    el(head,'div',lesson.chapterRef,'pk-ref');
    el(head,'h2',lesson.titleEn);
    el(head,'span','分级 '+lesson.band,'pk-band');
    if(content?.hook){
      const hook=el(host,'div','','pk-hook');
      el(hook,'div','🎯 THINK FIRST','pk-hook-label');
      const hp=el(hook,'p');appendInline(hp,content.hook,lesson);
    }
    el(host,'p','点任意单词看小卡；黄色标出的是本课术语，点开有 Explain 讲解。','pk-hint');
  };
  const buildTerms=host=>{
    if(lesson.keyTerms?.length){
      el(host,'h3','本课术语 · Key terms','pk-sec-title');
      const grid=el(host,'div','','pk-terms');
      for(const t of lesson.keyTerms){
        const c=el(grid,'article','','pk-term');c.dataset.term=String(t.term||'').toLowerCase();
        el(c,'b',t.term);
        if(t.glossCn)el(c,'div',t.glossCn,'pk-gloss');
        el(c,'p',t.defEn||'');
        const row=el(c,'div','','pk-term-actions');
        if(explainByTerm.has(String(t.term).toLowerCase())){
          const b=el(row,'button','Explain 讲解','btn secondary pk-open');b.type='button';
          b.onclick=()=>openTermCard(t.term,lesson,b,true);
        }
        if(!/\s/.test(String(t.term||'').trim())){
          const b=el(row,'button','打开完整词条','btn secondary pk-open');b.type='button';
          b.onclick=()=>{mrec(lemma(t.term),'lookup');capture(lesson.id,lessonLabel(lesson),t.term,1);openLex(String(t.term).toLowerCase())};
        }
      }
    }
    if(lesson.crossLinks?.length){
      el(host,'h3','跨课回指 · 本课复现的前课术语','pk-sec-title');
      const chips=el(host,'div','','pk-chips');
      for(const x of lesson.crossLinks){
        const b=el(chips,'button','','pk-chip');b.type='button';
        b.innerHTML='<b>'+esc(x.term)+'</b>'+(x.note?'<small>'+esc(x.note)+'</small>':'');
        b.onclick=()=>{const target=byId.get(x.fromLesson);if(target)renderLesson(target,mode)};
      }
    }
  };
  const buildVocab=host=>{
    el(host,'h3','词汇练习 · Vocab practice','pk-sec-title');
    const prac=el(host,'div');el(prac,'p','正在准备练习…','pk-loading');
    buildPractice(prac,lesson);
  };
  const challengeIdx=checks.map((c,i)=>c.position==='end-of-lesson'?i:-1).filter(i=>i>=0);
  const buildSummary=host=>{
    host.append(summaryHost);
    if(checkState.inAnswered>=checkState.inTotal&&checkState.inTotal>0){
      maybeCompleteLesson(lesson,checkState,summaryHost,{...completeOpts,restored:true});
    }else if(!summaryHost.children.length){
      el(summaryHost,'p','完成课内的概念检查后，这里会汇总本课生词卡。','pk-hint');
    }
  };

  if(mode!=='paged'){
    // ---- expanded: the pre-pagination long scroll, same answers/feedback ----
    page.classList.remove('pk-paged');
    buildIntro(page);
    if(content?.pages?.length){
      content.pages.forEach(pg=>{
        const sec=el(page,'section','','pk-page');
        if(pg.heading)el(sec,'h3',pg.heading,'pk-page-heading');
        for(const block of pg.blocks||[])renderBlock(sec,block,lesson);
        const placed=pg.check==null?[]:(Array.isArray(pg.check)?pg.check:[pg.check]);
        for(const ci of placed)if(checks[ci])renderConceptCheck(sec,lesson,ci,checkState,{onAnswer});
      });
    }else{
      const card=el(page,'div','','pk-card');
      for(const p of String(lesson.text||'').split(/\n\s*\n|\n/).map(s=>s.trim()).filter(Boolean)){
        const div=el(card,'div','','pk-para');appendInline(div,p,lesson);
      }
      el(page,'h3','概念检查 · Concept checks','pk-sec-title');
      checks.forEach((c,i)=>{if(c.position!=='end-of-lesson')renderConceptCheck(page,lesson,i,checkState,{onAnswer})});
    }
    buildTerms(page);
    buildVocab(page);
    if(challengeIdx.length){
      el(page,'h3','课末挑战 · Challenge (optional)','pk-sec-title');
      el(page,'p','两道复合场景题，可以跳过；答错会进入今日复习。','pk-hint');
      for(const ci of challengeIdx)renderConceptCheck(page,lesson,ci,checkState,{onAnswer});
    }
    buildSummary(page);
    window.scrollTo?.(0,0);
    return;
  }

  // ---- paged ----
  page.classList.add('pk-paged');
  const steps=[]; // {build(host), gateChecks:[checkIdx]} — gate = answered or skipped
  steps.push({build:buildIntro,gateChecks:[]});
  if(content?.pages?.length){
    for(const pg of content.pages){
      const placed=pg.check==null?[]:(Array.isArray(pg.check)?pg.check:[pg.check]);
      steps.push({gateChecks:placed.slice(0,1),build:host=>{
        const sec=el(host,'section','','pk-page');
        if(pg.heading)el(sec,'h3',pg.heading,'pk-page-heading');
        for(const block of pg.blocks||[])renderBlock(sec,block,lesson);
        if(placed[0]!=null&&checks[placed[0]])renderConceptCheck(sec,lesson,placed[0],checkState,{onAnswer,onContinue:()=>goStep(checkState.step+1)});
      }});
      // A page carrying two checkpoints (6 lessons): the second check gets
      // its own step so every step holds at most one check (Claude spec).
      for(const ci of placed.slice(1)){
        steps.push({gateChecks:[ci],build:host=>{
          el(host,'h3','One more check','pk-page-heading');
          if(checks[ci])renderConceptCheck(host,lesson,ci,checkState,{onAnswer,onContinue:()=>goStep(checkState.step+1)});
        }});
      }
    }
  }else{
    steps.push({gateChecks:[],build:host=>{
      const card=el(host,'div','','pk-card');
      for(const p of String(lesson.text||'').split(/\n\s*\n|\n/).map(s=>s.trim()).filter(Boolean)){
        const div=el(card,'div','','pk-para');appendInline(div,p,lesson);
      }
    }});
    checks.forEach((c,i)=>{
      if(c.position==='end-of-lesson')return;
      steps.push({gateChecks:[i],build:host=>renderConceptCheck(host,lesson,i,checkState,{onAnswer,onContinue:()=>goStep(checkState.step+1)})});
    });
  }
  if(lesson.keyTerms?.length||lesson.crossLinks?.length)steps.push({build:buildTerms,gateChecks:[]});
  steps.push({build:buildVocab,gateChecks:[]});
  for(const ci of challengeIdx){
    steps.push({gateChecks:[ci],build:host=>{
      el(host,'h3','课末挑战 · Challenge (optional)','pk-sec-title');
      el(host,'p','复合场景题，可以跳过；答错会进入今日复习。','pk-hint');
      renderConceptCheck(host,lesson,ci,checkState,{onAnswer,onContinue:()=>goStep(checkState.step+1),onSkip:()=>refreshNav()});
    }});
  }
  steps.push({build:buildSummary,gateChecks:[]});

  const dots=el(page,'div','','pk-dots');dots.setAttribute('aria-label','本课进度');
  const dotEls=steps.map(()=>el(dots,'span','','pk-dot'));
  const stepHost=el(page,'div','','pk-steps');
  const stepEls=steps.map(s=>{
    const sec=el(stepHost,'section','','pk-step');sec.hidden=true;
    s.build(sec);
    return sec;
  });
  const nav=el(page,'div','','pk-pagenav');
  const backBtn=el(nav,'button','← BACK','btn secondary');backBtn.type='button';
  const navLabel=el(nav,'span','','pk-pagenav-label');navLabel.setAttribute('role','status');
  const nextBtn=el(nav,'button','NEXT →','btn');nextBtn.type='button';
  const gateOpen=i=>steps[i].gateChecks.every(ci=>{
    const c=checks[ci];return !c||(c.id in checkState.answers)||checkState.skipped.has(c.id);
  });
  function refreshNav(){
    const i=checkState.step,last=i===steps.length-1;
    backBtn.disabled=i===0;
    nextBtn.textContent=last?'返回课包目录 ✓':'NEXT →';
    nextBtn.disabled=!last&&!gateOpen(i);
    nextBtn.title=nextBtn.disabled?'先答完这道检查题':'';
    navLabel.textContent='第 '+(i+1)+' / '+steps.length+' 页'+(nextBtn.disabled?' · 答完检查题继续':'');
    dotEls.forEach((d,di)=>{d.className='pk-dot'+(di<i?' done':di===i?' now':'')});
  }
  function goStep(i){
    hideFeedback();hideWordCard();
    checkState.step=Math.max(0,Math.min(steps.length-1,i));
    if(checkState.step===steps.length-1&&checkState.inAnswered>=checkState.inTotal)checkState.finished=true;
    stepEls.forEach((s,si)=>{s.hidden=si!==checkState.step;s.classList.toggle('active',si===checkState.step)});
    saveLessonState(lesson,checkState);
    refreshNav();
    window.scrollTo?.(0,0);
  }
  backBtn.onclick=()=>{sfx.tap();goStep(checkState.step-1)};
  nextBtn.onclick=()=>{
    if(checkState.step===steps.length-1){hideFeedback();renderBrowse();return}
    if(!gateOpen(checkState.step))return;
    sfx.tap();goStep(checkState.step+1);
  };
  // resume at the saved step (fresh redo starts at 0)
  goStep(fresh?0:(saved.step||0));
}
function renderBlock(sec,block,lesson){
  if(block.type==='para'){
    const div=el(sec,'div','','pk-para');appendInline(div,block.text,lesson);
  }else if(block.type==='definition'){
    const card=el(sec,'div','','pk-defcard');
    el(card,'div','DEFINITION','pk-def-label');
    const p=el(card,'p');appendInline(p,block.text,lesson);
  }else if(block.type==='example'){
    const card=el(sec,'div','','pk-example');
    el(card,'div','EXAMPLE','pk-example-label');
    const p=el(card,'p');appendInline(p,block.text,lesson);
  }else if(block.type==='list'){
    const ul=el(sec,'ul','','pk-list');
    for(const item of block.items||[]){const li=el(ul,'li');appendInline(li,item,lesson)}
  }else if(block.type==='figure'&&block.file){
    const fig=el(sec,'figure','','pk-figure');
    const img=el(fig,'img');img.src='/'+block.file;img.alt=block.caption||lesson.titleEn;
    if(block.caption)el(fig,'figcaption',block.caption);
  }
}
function renderConceptCheck(host,lesson,idx,checkState,opts={}){
  const c=lesson.conceptChecks[idx];
  const isChallenge=c.position==='end-of-lesson';
  const card=el(host,'fieldset','','pk-check'+(isChallenge?' pk-challenge':''));
  el(card,'div',isChallenge?'CHALLENGE':'CHECK MY UNDERSTANDING','pk-check-label');
  el(card,'div',c.q,'pk-qtext');
  const correct=c.options?.[c.answer];
  const restored=c.id in checkState.answers;
  const wasSkipped=checkState.skipped.has(c.id);
  let skipBtn=null;
  const btns=shuffle([...(c.options||[])]).map(o=>{
    const b=el(card,'button',o,'opt');b.type='button';
    b.onclick=()=>{
      const right=o===correct;
      checkState.answers[c.id]=right;
      checkState.skipped.delete(c.id);
      checkState.answered++;if(right)checkState.right++;
      if(!isChallenge)checkState.inAnswered++;
      conceptAnswer(lesson.id,c,right);
      if(right)sfx.right();else sfx.wrong();
      markOptions(btns,correct,b,right);
      if(skipBtn)skipBtn.remove();
      opts.onAnswer?.();
      showFeedback({right,why:c.why,anchor:card,continueLabel:opts.onContinue?'继续 →':'继续',onContinue:opts.onContinue});
    };
    return b;
  });
  if(restored){
    // resumed attempt: show the settled state, no feedback bar, no re-answer
    const right=checkState.answers[c.id];
    btns.forEach(x=>{x.disabled=true;x.style.background=x.textContent===correct?'#cdf1dd':'white';if(x.textContent===correct)x.classList.add('pk-opt-correct')});
    if(c.why)el(card,'div',(right?'答对了。':'再看看：')+c.why,'pk-why').setAttribute('role','status');
  }else if(wasSkipped){
    btns.forEach(x=>x.disabled=true);
    el(card,'div','已跳过这道挑战。重做本课时可以再练。','pk-why').setAttribute('role','status');
  }else if(isChallenge){
    skipBtn=el(card,'button','跳过这道挑战','btn secondary pk-skip');skipBtn.type='button';
    skipBtn.onclick=()=>{
      checkState.skipped.add(c.id);
      btns.forEach(x=>x.disabled=true);
      skipBtn.remove();
      el(card,'div','已跳过。点 NEXT 继续。','pk-why').setAttribute('role','status');
      opts.onAnswer?.(); // persists the skip so the gate stays open on resume
      opts.onSkip?.();
    };
  }
}
// Completion = the in-lesson checkpoints are answered; the end-of-lesson
// challenges never block it. Answering a challenge after completion updates
// the stored score (conceptTotal = questions actually answered, 4-6).
function maybeCompleteLesson(lesson,checkState,summaryHost,opts={}){
  if(checkState.inAnswered<checkState.inTotal||checkState.inTotal===0)return;
  const p=progress();p.lessons=p.lessons||{};
  const firstTime=!checkState.completed&&!p.lessons[lesson.id]?.done;
  p.lessons[lesson.id]={done:true,conceptRight:checkState.right,conceptTotal:checkState.answered,at:Date.now()};
  saveProgress(p);
  if(checkState.completed){
    const banner=summaryHost.querySelector('.pk-done-banner');
    if(banner)banner.textContent=doneBannerText(checkState);
    return;
  }
  checkState.completed=true;
  if(firstTime)awardXp(RQ()?.XP_LESSON||10);
  if(!opts.restored)sfx.done();
  summaryHost.replaceChildren();
  const banner=el(summaryHost,'div',doneBannerText(checkState),'pk-done-banner');
  banner.setAttribute('role','status');
  renderLessonWordCards(summaryHost,lesson);
  const row=el(summaryHost,'div','','pk-summary-actions');
  const counts=dueCounts();
  const dueTotal=counts?counts.vocabDue+counts.conceptDue:0;
  const rb=el(row,'button',dueTotal?'今日复习 · '+dueTotal+' 题到期':'今日复习','btn');rb.type='button';rb.onclick=()=>{hideFeedback();renderReview()};
  const bb=el(row,'button','返回课包目录','btn secondary');bb.type='button';bb.onclick=()=>{hideFeedback();renderBrowse()};
  if(opts.onRedo){
    const redo=el(row,'button','重做本课','btn secondary');redo.type='button';
    redo.onclick=()=>{hideFeedback();opts.onRedo()};
  }
  if(opts.scroll)summaryHost.scrollIntoView?.({behavior:'smooth',block:'start'});
}
function doneBannerText(checkState){
  return '本课完成 ✓ 概念检查 '+checkState.right+' / '+checkState.answered+'。答错的概念题已进入今日复习队列，查过的词也在里面趁热巩固。';
}
// 本课生词卡: capture archive for this lesson, state from Mastery
function renderLessonWordCards(host,lesson){
  const ctx=captureArchive().ctx?.[lesson.id];
  const words=ctx?Object.entries(ctx.words||{}):[];
  if(!words.length)return;
  el(host,'h3','本课生词卡 · Words from this lesson','pk-sec-title');
  const grid=el(host,'div','','pk-terms pk-wordcards');
  const glossOf=w=>{
    const kt=(lesson.keyTerms||[]).find(t=>String(t.term).toLowerCase()===w);
    return kt?{gloss:kt.glossCn,def:kt.defEn}:null;
  };
  words.sort((a,b)=>(b[1].f&2)-(a[1].f&2)||b[1].t-a[1].t);
  for(const [w,meta] of words){
    const c=el(grid,'article','','pk-term pk-wordcard');
    const top=el(c,'div','','pk-wordcard-top');
    el(top,'b',w);
    const single=!/\s/.test(w);
    el(top,'span',single?stateLabel(masteryState(lemma(w))):'术语','pk-state');
    const g=glossOf(w);
    if(g?.gloss)el(c,'div',g.gloss,'pk-gloss');
    if(g?.def)el(c,'p',g.def);
    if(meta.f&2)el(c,'div','标过「还不熟」','pk-shaky-tag');
    c.onclick=()=>openTermCard(w,lesson,c);
  }
}

// ---------- word card (tap-any-word popover) ----------
let pop=null,popAnchor=null;
function ensurePop(){
  if(pop)return pop;
  pop=document.createElement('aside');pop.className='pk-pop';pop.hidden=true;
  pop.setAttribute('role','dialog');pop.setAttribute('aria-label','单词小卡');
  document.body.append(pop);
  // A click handler inside the card may remove its own button (e.g. Explain
  // expands and removes itself); by the time the event bubbles here the
  // target is detached and pop.contains() is false, which must not count
  // as an outside click.
  document.addEventListener('click',e=>{if(pop&&!pop.hidden&&e.target.isConnected!==false&&!pop.contains(e.target)&&e.target!==popAnchor)hideWordCard()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')hideWordCard()});
  window.addEventListener('resize',hideWordCard);
  // The card is fixed-positioned next to its anchor word; any page scroll
  // would detach it from that word, so close on scroll. Capture phase also
  // catches nested scrollers; scrolling inside the card itself is exempt.
  window.addEventListener('scroll',e=>{
    if(pop.hidden)return;
    if(e.target&&e.target.nodeType&&pop.contains(e.target))return;
    hideWordCard();
  },{capture:true,passive:true});
  return pop;
}
function hideWordCard(){if(pop)pop.hidden=true;popAnchor=null}
function positionPop(anchor){
  if(!pop||pop.hidden)return;
  const rect=anchor?.getBoundingClientRect?.();
  const pad=12,w=pop.offsetWidth,h=pop.offsetHeight;
  if(!rect){pop.style.left=Math.max(pad,(innerWidth-w)/2)+'px';pop.style.top='18%';return}
  const x=Math.max(pad,Math.min(rect.left,innerWidth-w-pad));
  const below=rect.bottom+9;
  const y=below+h<=innerHeight-pad?below:Math.max(pad,rect.top-h-9);
  pop.style.left=x+'px';pop.style.top=y+'px';
}
function findKeyTerm(lesson,text){
  const key=String(text||'').toLowerCase();
  return (lesson?.keyTerms||[]).find(t=>String(t.term).toLowerCase()===key)||
    [...byId.values()].flatMap(l=>l.keyTerms||[]).find(t=>String(t.term).toLowerCase()===key)||null;
}
function openTermCard(term,lesson,anchor,showExplain){
  const kt=findKeyTerm(lesson,term);
  showWordCard({display:String(term),key:String(term).toLowerCase(),lesson,anchor,kt,showExplain:!!showExplain});
}
function openWordCard(raw,lesson,anchor){
  const w=lemma(raw);
  const kt=findKeyTerm(lesson,w)||findKeyTerm(lesson,raw);
  showWordCard({display:raw,key:w,lesson,anchor,kt,showExplain:false});
}
// Closed-class function words: tapping one still opens the card, but it must
// not enter the capture archive or the review queue — a `lookup` event makes
// a word due today, so the/like-style taps flooded 今日复习 (Claude review
// 2026-12-13). Key terms are exempt (none are function words, but the term
// card path stays authoritative). 还不熟 still force-enqueues any word.
const FUNCTION_WORDS=new Set(('the a an and or but if then else when while although though because since unless until so as than that which who whom whose what where why how '+
'all any both each few more most other some such no nor not only own same too very can will just should now '+
'i me my we our you your he him his she her it its they them their this these those there here '+
'be am is are was were been being have has had having do does did doing would could shall may might must '+
'of at by for with about against between into through during before after above below to from up down in out on off over under again further once '+
'like per via upon among within without across behind beyond plus except also either neither whether quite almost already still yet ever never always often sometimes').split(' '));
async function showWordCard({display,key,lesson,anchor,kt,showExplain}){
  ensurePop();popAnchor=anchor||null;
  // No tap sound on word lookup (Claude review); answer/feedback sounds stay.
  const single=!/\s/.test(key);
  const functionWord=single&&!kt&&FUNCTION_WORDS.has(key);
  // capture + lookup bookkeeping. Lookup = due today, so skip it for function
  // words and for words already mastered (state 0): a casual tap must not
  // drag a mastered word back into today's queue. Capture (provenance +
  // lesson-end word cards) still records mastered/content words.
  if(lesson&&!functionWord)capture(lesson.id,lessonLabel(lesson),key,1);
  if(single&&!functionWord&&masteryState(key)!==0)mrec(key,'lookup');
  const explain=explainByTerm.get(key)||(kt?explainByTerm.get(String(kt.term).toLowerCase()):null);
  pop.replaceChildren();
  const top=el(pop,'div','','pk-pop-top');
  const head=el(top,'div');
  el(head,'div',kt?kt.term:key,'pk-pop-word');
  if(display&&display.toLowerCase()!==key&&!kt)el(head,'div','原文词形：'+display,'pk-pop-form');
  const glossEl=el(head,'div',kt?.glossCn||'','pk-pop-gloss');
  const close=el(top,'button','×','pk-pop-close');close.type='button';close.setAttribute('aria-label','关闭小卡');
  close.onclick=hideWordCard;
  const defEl=el(pop,'div',kt?.defEn||'','pk-pop-def');
  const ipaEl=el(pop,'div','','pk-pop-ipa');
  const explainHost=el(pop,'div','','pk-pop-explain');
  const renderExplain=()=>{
    explainHost.replaceChildren();
    if(!explain)return;
    el(explainHost,'div','EXPLAIN · 讲解','pk-pop-label');
    if(explain.hookCn)el(explainHost,'p',explain.hookCn);
    if(explain.analogyCn)el(explainHost,'p',explain.analogyCn);
    if(explain.whyCn)el(explainHost,'p',explain.whyCn);
    if(explain.exampleEn)el(explainHost,'p',explain.exampleEn,'pk-pop-example');
  };
  if(showExplain)renderExplain();
  const actions=el(pop,'div','','pk-pop-actions');
  const speakBtn=el(actions,'button','🔊 发音','btn secondary');speakBtn.type='button';
  speakBtn.onclick=()=>{if(!speak(kt?kt.term:key))speakBtn.textContent='当前浏览器不支持发音'};
  if(explain&&!showExplain){
    const b=el(actions,'button','Explain 讲解','btn secondary');b.type='button';
    b.onclick=()=>{renderExplain();b.remove();positionPop(popAnchor)};
  }
  if(single){
    const b=el(actions,'button','完整词条','btn secondary');b.type='button';
    b.onclick=()=>{hideWordCard();openLex(key)};
  }
  const shaky=el(actions,'button','还不熟，加入复习','btn');shaky.type='button';
  shaky.onclick=()=>{
    if(lesson)capture(lesson.id,lessonLabel(lesson),key,2);
    if(single)mrec(key,'wrong');
    shaky.textContent='✓ 已加入今日复习';shaky.disabled=true;
    sfx.tap();
  };
  const note=el(pop,'div','','pk-pop-note');
  pop.hidden=false;
  positionPop(anchor);
  // fill gloss/definition from lexicon/topic when not a key term
  if(!kt&&single){
    const topic=topicMap().get(key);
    if(topic){glossEl.textContent=topic.meaning||'';defEl.textContent=topic.definition||''}
    const entry=await lexEntry(key);
    if(pop.hidden||popAnchor!==anchor)return;
    if(entry){
      const t=entry.t?.[0];
      if(t){if(!defEl.textContent)defEl.textContent=t[0]||'';if(!glossEl.textContent)glossEl.textContent=t[1]||''}
      if(entry.i)ipaEl.textContent=entry.i;
      if(!defEl.textContent&&entry.definitions?.[0])defEl.textContent=entry.definitions[0][1]||'';
    }
    if(!defEl.textContent&&!glossEl.textContent){
      defEl.textContent='词库暂无这个词的词条。';
      note.textContent='仍可发音，或点「还不熟」把它收进今日复习。';
    }
    positionPop(anchor);
  }else if(!single&&!kt){
    defEl.textContent='这个词组暂无术语卡。';
  }
}

// ---------- vocab practice (my-reading question pairing) ----------
async function buildPractice(host,lesson){
  try{if(window.PathlessBackfill)await window.PathlessBackfill.load()}catch{}
  host.replaceChildren();
  const tm=topicMap();
  const plan=[];
  for(const vp of lesson.vocabPractice||[]){
    const w=String(vp.word||'').toLowerCase();if(!w)continue;
    const qs=tm.get(w)?.questions||window.PathlessBackfill?.reading?.(w)||[];
    const pref=['definition','synonym','fill'];
    const picked=pref.map(k=>qs.find(x=>x.kind===k)).filter(Boolean).slice(0,vp.count||2);
    plan.push({word:w,qs:picked});
  }
  for(const pp of lesson.pendingPractice||[]){
    const w=String(pp.word||'').toLowerCase();if(!w)continue;
    plan.push({word:w,qs:[],reason:pp.reason||''});
  }
  if(!plan.length){el(host,'p','本课暂无词汇练习。','pk-score');return}
  let done=0,ok=0;const total=plan.reduce((n,p)=>n+Math.max(1,p.qs.length),0);
  const score=el(host,'div','','pk-score');score.setAttribute('role','status');
  const upd=()=>{score.textContent='已做 '+done+' / '+total+' · 对 '+ok};upd();
  const tick=right=>{done++;if(right)ok++;upd()};
  for(const item of plan){
    if(item.qs.length)for(const q of item.qs)renderQuestion(host,item.word,q,tick);
    else renderSelfCheck(host,lesson,item,tick);
  }
}
// Word header above a vocab question: show it only when the target word is
// NOT among the options. For definition/fill items the word itself is the
// answer option, so a header leaks it (Claude review 2026-12-13); for
// synonym items the answer is a different word and the header names what is
// being asked. Self-check cards always keep the header (recall needs it).
function showWordHeader(word,q){
  const w=String(word||'').trim().toLowerCase();
  return ![q.answer,...(q.distractors||[])].some(o=>String(o).trim().toLowerCase()===w);
}
function renderQuestion(host,word,q,tick){
  const card=el(host,'fieldset');
  if(showWordHeader(word,q))el(card,'strong',word);
  if(q.passage)el(card,'blockquote',String(q.passage).replace(/[{}]/g,''));
  el(card,'div',q.prompt||'','pk-qtext');
  const opts=shuffle([...new Set([q.answer,...(q.distractors||[])])]);
  const btns=opts.map(o=>{
    const b=el(card,'button',o,'opt');b.type='button';
    b.onclick=()=>{
      const right=o===q.answer;
      mrec(word,right?'right':'wrong');
      if(right)sfx.right();else sfx.wrong();
      tick(right);
      markOptions(btns,q.answer,b,right);
      if(q.explanation)el(card,'div',(right?'答对了。':'再看看：')+q.explanation,'pk-why').setAttribute('role','status');
    };
    return b;
  });
}
async function renderSelfCheck(host,lesson,item,tick){
  const card=el(host,'fieldset');
  el(card,'strong',item.word);
  const body=el(card,'div','','pk-qtext');
  const kt=(lesson.keyTerms||[]).find(t=>{
    const term=String(t.term||'').toLowerCase();
    return term===item.word||term.startsWith(item.word)||item.word.startsWith(term);
  });
  if(kt){
    body.textContent=(kt.defEn||'')+(kt.glossCn?'（'+kt.glossCn+'）':'');
  }else{
    body.textContent='正在加载导读…';
    const x=await lexEntry(item.word);
    body.textContent=x?.licensedGuide?.opening||x?.g?.[0]||x?.t?.[0]?.[0]||'这个词暂时没有导读，点正文里的词可以看小卡。';
  }
  const row=el(card,'div','','pk-selfrow');
  const yes=el(row,'button','我认识');yes.type='button';
  const no=el(row,'button','还不熟');no.type='button';
  const pick=r=>{
    mrec(item.word,r?'right':'wrong');
    if(!r)capture(lesson.id,lessonLabel(lesson),item.word,2);
    if(r)sfx.right();else sfx.wrong();
    tick(r);
    yes.disabled=no.disabled=true;
    (r?yes:no).style.background=r?'#cdf1dd':'#ffe0d6';
  };
  yes.onclick=()=>pick(true);no.onclick=()=>pick(false);
  el(card,'div','这个词的练习题还在补充中，先用术语卡 / 导读自查。','pk-reason');
}

// ---------- 今日复习: mixed vocab + concept queue ----------
function vocabSourceLabel(item){
  const archive=captureArchive();
  for(const [ctxId,ctx] of Object.entries(archive.ctx||{})){
    if(ctx.words?.[item.word]){
      const lesson=byId.get(ctxId);
      return 'Vocabulary · '+(lesson?lesson.titleEn:(ctx.label||'Economics pack'));
    }
  }
  const src={ 'econ-pack':'Economics pack','my-reading':'我的精读','review':'复习队列' }[item.source];
  return 'Vocabulary · '+(src||'词库复习');
}
async function renderReview(){
  hideWordCard();hideFeedback();page.classList.remove('pk-paged');
  page.replaceChildren();
  const bar=el(page,'div','','pk-topbar');
  const back=el(bar,'button','← 返回课包目录','btn secondary');back.type='button';back.onclick=renderBrowse;
  el(bar,'span','','spacer');
  soundToggle(bar);
  el(page,'h2','今日复习 · Today\'s review','pk-review-title');
  const rq=RQ();
  if(!rq){el(page,'p','复习队列模块未加载，请刷新页面再试。','pk-loading');return}
  try{if(window.PathlessBackfill)await window.PathlessBackfill.load()}catch{}
  const {queue,counts}=rq.buildQueue(masteryAll(),readJson(key('concept-v1'),{}),Date.now(),{limit:20,conceptRatio:0.3});
  const host=el(page,'div');
  if(!queue.length){
    el(host,'div','今日已清 ✓ 没有到期的词汇或概念题。去读一课新课文，查过的词会自动进来。','pk-done-banner');
    const b=el(host,'button','去课包目录','btn');b.type='button';b.onclick=renderBrowse;
    return;
  }
  el(host,'p','本轮 '+queue.length+' 题（词汇 '+counts.vocabInQueue+' · 概念 '+counts.conceptInQueue+'），到期共 '+(counts.vocabDue+counts.conceptDue)+' 题。答对的词会按间隔推迟，答错的明天再来。','pk-score');
  let i=0,right=0;
  const progressEl=el(host,'div','','pk-review-progress');progressEl.setAttribute('role','status');
  const cardHost=el(host,'div');
  const showNext=()=>{
    progressEl.textContent='第 '+(i+1)+' / '+queue.length+' 题 · 已对 '+right;
    cardHost.replaceChildren();
    const item=queue[i];
    if(item.type==='concept')renderReviewConcept(cardHost,item,finish);
    else renderReviewVocab(cardHost,item,finish);
  };
  const finish=ok=>{
    if(ok){right++;awardXp(rq.XP_CORRECT||2)}
    i++;
    if(i>=queue.length){
      progressEl.textContent='本轮完成';
      cardHost.replaceChildren();
      sfx.done();
      el(cardHost,'div','本轮复习完成 ✓ 对 '+right+' / '+queue.length+'。'+(right===queue.length?'全对，记得很牢。':'答错的已经排进下一轮，间隔复习会把它们带回来。'),'pk-done-banner');
      const row=el(cardHost,'div','','pk-summary-actions');
      const again=el(row,'button','再来一轮','btn');again.type='button';again.onclick=renderReview;
      const bb=el(row,'button','返回课包目录','btn secondary');bb.type='button';bb.onclick=renderBrowse;
    }else showNext();
  };
  showNext();
  window.scrollTo?.(0,0);
}
function reviewShell(host,label){
  const card=el(host,'fieldset','','pk-review-card');
  el(card,'div',label,'pk-source-label');
  return card;
}
function nextButton(card,label,fn){
  const b=el(card,'button',label,'btn pk-next');b.type='button';b.onclick=fn;return b;
}
function renderReviewConcept(host,item,finish){
  const lesson=byId.get(item.lessonId);
  const c=lesson?.conceptChecks?.find(x=>x.id===item.qid);
  const card=reviewShell(host,'Concept · '+(lesson?lesson.titleEn:'Economics pack'));
  if(!c){
    el(card,'div','这道概念题的数据已更新，本轮跳过。','pk-qtext');
    nextButton(card,'下一题',()=>finish(true));
    return;
  }
  el(card,'div',c.q,'pk-qtext');
  const correct=c.options?.[c.answer];
  const btns=shuffle([...(c.options||[])]).map(o=>{
    const b=el(card,'button',o,'opt');b.type='button';
    b.onclick=()=>{
      const right=o===correct;
      conceptAnswer(item.lessonId,c,right);
      if(right)sfx.right();else sfx.wrong();
      markOptions(btns,correct,b,right);
      showFeedback({right,why:c.why,anchor:card,continueLabel:'下一题',onContinue:()=>finish(right)});
    };
    return b;
  });
}
function renderReviewVocab(host,item,finish){
  const word=item.word;
  const card=reviewShell(host,vocabSourceLabel(item));
  const tm=topicMap();
  const qs=tm.get(word)?.questions||window.PathlessBackfill?.reading?.(word)||[];
  const q=['definition','synonym','fill'].map(k=>qs.find(x=>x.kind===k)).find(Boolean);
  if(q){
    // Conditional header (see showWordHeader): hidden when the word is among
    // the options, shown otherwise. Self-check branch below keeps it always.
    if(showWordHeader(word,q))el(card,'strong',word);
    if(q.passage)el(card,'blockquote',String(q.passage).replace(/[{}]/g,''));
    el(card,'div',q.prompt||'','pk-qtext');
    const opts=shuffle([...new Set([q.answer,...(q.distractors||[])])]);
    const btns=opts.map(o=>{
      const b=el(card,'button',o,'opt');b.type='button';
      b.onclick=()=>{
        const right=o===q.answer;
        mrec(word,right?'right':'wrong','review');
        if(right)sfx.right();else sfx.wrong();
        markOptions(btns,q.answer,b,right);
        showFeedback({right,why:q.explanation,anchor:card,continueLabel:'下一题',onContinue:()=>finish(right)});
      };
      return b;
    });
  }else{
    // no servable question (gap word / multiword): self-check card
    el(card,'strong',word);
    const body=el(card,'div','想一想这个词的意思，再点开核对。','pk-qtext');
    const reveal=el(card,'button','显示释义','btn secondary');reveal.type='button';
    const row=el(card,'div','','pk-selfrow');row.hidden=true;
    const yes=el(row,'button','我认识');yes.type='button';
    const no=el(row,'button','还不熟');no.type='button';
    reveal.onclick=async()=>{
      reveal.remove();row.hidden=false;
      const kt=findKeyTerm(null,word);
      if(kt){body.textContent=(kt.defEn||'')+(kt.glossCn?'（'+kt.glossCn+'）':'');return}
      const topic=topicMap().get(word);
      if(topic){body.textContent=(topic.definition||'')+(topic.meaning?'（'+topic.meaning+'）':'');return}
      const x=await lexEntry(word);
      body.textContent=x?.t?.[0]?.[0]||x?.licensedGuide?.opening||'词库暂无这个词的释义，凭印象自查即可。';
      if(x?.t?.[0]?.[1])body.textContent+='（'+x.t[0][1]+'）';
    };
    const pick=r=>{
      if(!/\s/.test(word))mrec(word,r?'right':'wrong','review');
      if(r)sfx.right();else sfx.wrong();
      yes.disabled=no.disabled=true;
      (r?yes:no).style.background=r?'#cdf1dd':'#ffe0d6';
      nextButton(card,'下一题',()=>finish(r));
    };
    yes.onclick=()=>pick(true);no.onclick=()=>pick(false);
  }
}
})();

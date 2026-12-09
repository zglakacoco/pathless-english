// IGCSE 经济学课包 (pack spec v1.2): graded lesson readings aligned to the coursebook.
// Browse 6 units / 36 lessons, read with tap-any-word lookup (shared PathlessMastery ledger),
// term cards, figures, per-lesson vocab practice from the in-site banks, authored concept
// checks, and cross-lesson links. Progress lives under pathless-manual-<learner>-pack-v1.
(()=>{
'use strict';
if(window.PathlessEntry!=='student')return;
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function el(parent,tag,txt='',cls=''){const a=document.createElement(tag);if(txt)a.textContent=txt;if(cls)a.className=cls;parent?.append(a);return a}
const shuffle=a=>a.map(x=>[x,Math.random()]).sort((x,y)=>x[1]-y[1]).map(x=>x[0]);

// ---------- storage / learner / mastery (all guarded: every global is optional) ----------
const store=()=>{try{return window.PathlessStorage||window.localStorage}catch{return window.localStorage}};
const learner=()=>{try{return window.PathlessStudents?.selected?.()||'self'}catch{return 'self'}};
const pkey=()=>'pathless-manual-'+learner()+'-pack-v1';
function progress(){try{return JSON.parse(store().getItem(pkey()))||{lessons:{}}}catch{return {lessons:{}}}}
function saveProgress(p){try{store().setItem(pkey(),JSON.stringify(p))}catch{}}
function mrec(word,event){if(!word)return;try{window.PathlessMastery?.record?.(word,event,'econ-pack')}catch{}}
function openLex(w){if(!w)return;try{window.PathlessLexicon?.open?.(w)}catch{}}

// ---------- pack data ----------
let packData=null,packPromise=null;const byId=new Map();
function loadPack(){
  if(packData)return Promise.resolve(packData);
  return packPromise||(packPromise=fetch('/pack-lessons.json').then(r=>r.ok?r.json():null).catch(()=>null).then(d=>{
    packData=d&&Array.isArray(d.lessons)?d:null;
    if(packData)for(const l of packData.lessons)byId.set(l.id,l);
    return packData;
  }));
}
const UNITS=[
  ['1','The basic economic problem','基本经济问题'],
  ['2','The allocation of resources','资源配置'],
  ['3','Microeconomic decision-makers','微观经济决策者'],
  ['4','Government and the macroeconomy','政府与宏观经济'],
  ['5','Economic development','经济发展'],
  ['6','International trade and globalisation','国际贸易与全球化']
];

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
function openPack(){
  if(window.go)window.go('econ-pack');
  page.replaceChildren();el(page,'p','正在加载课包…','pk-loading');
  loadPack().then(d=>{if(d)renderBrowse();else{page.replaceChildren();el(page,'p','课包数据加载失败，请稍后再试。','pk-loading')}});
}
window.PathlessPack={open:openPack};
let inited=false;
function init(){
  if(inited)return;
  const anchor=$('#subjectChoices');if(!anchor)return;
  inited=true;
  const entry=document.createElement('div');entry.className='econ-entry pk-entry';
  entry.innerHTML='<div><div class="eyebrow" style="color:#a8d7ce">IGCSE ECONOMICS · COURSEBOOK PACK</div><h3>经济学课包 · 章节精读</h3><p>按教材 36 章编写的分级课文：点词查词条、术语卡、词汇练习与概念检查，进度记入全站熟练度档案。</p></div><div class="pk-tools"><button class="btn" id="pkOpen" type="button">打开课包 · 36 课</button></div>';
  anchor.after(entry);
  entry.querySelector('#pkOpen').onclick=openPack;
}
init();if(!inited)addEventListener('DOMContentLoaded',init);

// ---------- browse view ----------
function renderBrowse(){
  const d=packData,prog=progress();
  page.replaceChildren();
  const hero=el(page,'div','','pk-hero');
  el(hero,'div','IGCSE ECONOMICS · 学科课包','eyebrow');
  el(hero,'h2','经济学课包：用英语学经济学');
  el(hero,'p','课文按教材章节与术语原创编写（'+esc(d.source||'Cambridge IGCSE Economics Coursebook')+'）。读课文时点任意单词即可查词条并收进生词本；每课配词汇练习和概念检查。');
  const doneCount=d.lessons.filter(l=>prog.lessons?.[l.id]?.done).length;
  el(hero,'div','课包进度：已完成 '+doneCount+' / '+d.lessons.length+' 课','pk-progress');
  const bar=el(page,'div','','pk-topbar');
  const back=el(bar,'button','← 返回学科能力','btn secondary');back.type='button';back.onclick=()=>{if(window.go)window.go('subjects')};
  for(const [num,en,cn] of UNITS){
    const ids=(d.units&&d.units[num])||d.lessons.filter(l=>l.id.startsWith('econ-u'+num+'-')).map(l=>l.id);
    if(!ids.length)continue;
    const sec=el(page,'section','','pk-unit');
    const head=el(sec,'div','','pk-unit-head');
    el(head,'span','UNIT '+num,'pk-unit-no');
    el(head,'h3',en);
    el(head,'span',cn,'pk-unit-cn');
    const uDone=ids.filter(id=>prog.lessons?.[id]?.done).length;
    el(head,'span','已完成 '+uDone+' / '+ids.length,'pk-unit-count');
    const list=el(sec,'div','','pk-lessons');
    ids.forEach((id,i)=>{
      const l=byId.get(id);if(!l)return;
      const st=prog.lessons?.[id];
      const row=el(list,'button','','pk-lesson-row');row.type='button';
      el(row,'span','LESSON '+(i+1),'pk-lno');
      const mid=el(row,'span');
      el(mid,'b',l.titleEn);
      el(mid,'span',l.titleCn,'pk-lcn');
      el(mid,'small',l.chapterRef);
      el(row,'span',st?.done?'✓ 已完成 · 概念题 '+st.conceptRight+'/'+st.conceptTotal:'未开始','pk-status'+(st?.done?' done':''));
      row.onclick=()=>renderLesson(l);
    });
  }
  page.scrollIntoView?.();
}

// ---------- lesson view ----------
function renderLesson(lesson){
  page.replaceChildren();
  const bar=el(page,'div','','pk-topbar');
  const back=el(bar,'button','← 返回课包目录','btn secondary');back.type='button';back.onclick=renderBrowse;
  el(bar,'span','','spacer');
  const toSubjects=el(bar,'button','学科能力','btn secondary');toSubjects.type='button';toSubjects.onclick=()=>{if(window.go)window.go('subjects')};
  const head=el(page,'div','','pk-head');
  el(head,'div',lesson.chapterRef,'pk-ref');
  el(head,'h2',lesson.titleEn);
  el(head,'div',lesson.titleCn,'pk-titlecn');
  el(head,'span','分级 '+lesson.band,'pk-band');
  // reading text
  const card=el(page,'div','','pk-card');
  el(card,'p','点任意单词看词条；黄色标出的是本课术语，下方有术语卡。','pk-hint');
  const paras=String(lesson.text||'').replace(/\r/g,'').split(/\n\s*\n|\n/).map(s=>s.trim()).filter(Boolean);
  for(const p of paras){
    const div=el(card,'div','','pk-para');
    p.split(/\*\*(.+?)\*\*/g).forEach((part,i)=>{
      if(i%2===1){
        const s=el(div,'span',part,'pk-termhl');
        s.onclick=()=>termClick(part,lesson);
      }else appendTokens(div,part);
    });
  }
  // key-term cards
  if(lesson.keyTerms?.length){
    el(page,'h3','本课术语 · Key terms','pk-sec-title');
    const grid=el(page,'div','','pk-terms');
    for(const t of lesson.keyTerms){
      const c=el(grid,'article','','pk-term');c.dataset.term=String(t.term||'').toLowerCase();
      el(c,'b',t.term);
      if(t.glossCn)el(c,'div',t.glossCn,'pk-gloss');
      el(c,'p',t.defEn||'');
      if(t.entryStatus)el(c,'small',t.entryStatus);
      if(!/\s/.test(String(t.term||'').trim())){
        const b=el(c,'button','打开完整词条','btn secondary pk-open');b.type='button';
        b.onclick=()=>{mrec(lemma(t.term),'lookup');openLex(String(t.term).toLowerCase())};
      }
    }
  }
  // figure (spec v1.2: after the text, before the checks)
  if(lesson.figure?.file){
    const fig=el(page,'figure','','pk-figure');
    const img=el(fig,'img');img.src='/'+lesson.figure.file;img.alt=lesson.figure.caption||lesson.titleEn;
    if(lesson.figure.caption)el(fig,'figcaption',lesson.figure.caption);
  }
  // vocab practice
  el(page,'h3','词汇练习 · Vocab practice','pk-sec-title');
  const prac=el(page,'div');el(prac,'p','正在准备练习…','pk-loading');
  buildPractice(prac,lesson);
  // concept checks
  el(page,'h3','概念检查 · Concept checks','pk-sec-title');
  const conc=el(page,'div');
  buildConcepts(conc,lesson);
  // cross-links
  if(lesson.crossLinks?.length){
    el(page,'h3','跨课回指 · 本课复现的前课术语','pk-sec-title');
    const chips=el(page,'div','','pk-chips');
    for(const x of lesson.crossLinks){
      const b=el(chips,'button','','pk-chip');b.type='button';
      b.innerHTML='<b>'+esc(x.term)+'</b>'+(x.note?'<small>'+esc(x.note)+'</small>':'');
      b.onclick=()=>{const target=byId.get(x.fromLesson);if(target)renderLesson(target)};
    }
  }
  window.scrollTo?.(0,0);
}
function appendTokens(div,text){
  let last=0;
  for(const m of text.matchAll(/[A-Za-z][A-Za-z’'-]*/g)){
    if(m.index>last)div.append(document.createTextNode(text.slice(last,m.index)));
    const s=el(div,'span',m[0],'pk-w');
    const raw=m[0];
    s.onclick=()=>{const w=lemma(raw);mrec(w,'lookup');openLex(w)};
    last=m.index+m[0].length;
  }
  if(last<text.length)div.append(document.createTextNode(text.slice(last)));
}
function termClick(term,lesson){
  const key=String(term||'').toLowerCase();
  if(!/\s/.test(key)){mrec(lemma(key),'lookup');openLex(key)}
  const card=page.querySelector('.pk-term[data-term="'+CSS.escape(key)+'"]')||
    [...page.querySelectorAll('.pk-term')].find(c=>c.dataset.term.includes(key)||key.includes(c.dataset.term));
  if(card){card.scrollIntoView({behavior:'smooth',block:'center'});card.classList.add('flash');setTimeout(()=>card.classList.remove('flash'),1600)}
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
function renderQuestion(host,word,q,tick){
  const card=el(host,'fieldset');
  el(card,'strong',word);
  if(q.passage)el(card,'blockquote',String(q.passage).replace(/[{}]/g,''));
  el(card,'div',q.prompt||'','pk-qtext');
  const opts=shuffle([...new Set([q.answer,...(q.distractors||[])])]);
  const btns=opts.map(o=>{
    const b=el(card,'button',o,'opt');b.type='button';
    b.onclick=()=>{
      const right=o===q.answer;
      mrec(word,right?'right':'wrong');
      tick(right);
      btns.forEach(x=>{x.disabled=true;x.style.background=x.textContent===q.answer?'#cdf1dd':x===b?'#ffe0d6':'white'});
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
    body.textContent=x?.licensedGuide?.opening||x?.g?.[0]||x?.t?.[0]?.[0]||'这个词暂时没有导读，点正文里的词可以看完整词条。';
  }
  if(item.reason)el(card,'div',item.reason,'pk-reason');
  const row=el(card,'div','','pk-selfrow');
  const yes=el(row,'button','我认识');yes.type='button';
  const no=el(row,'button','还不熟');no.type='button';
  const pick=r=>{
    mrec(item.word,r?'right':'wrong');
    tick(r);
    yes.disabled=no.disabled=true;
    (r?yes:no).style.background=r?'#cdf1dd':'#ffe0d6';
  };
  yes.onclick=()=>pick(true);no.onclick=()=>pick(false);
  el(card,'div','这个词的练习题还在补充中，先用术语卡 / 导读自查。','pk-reason');
}

// ---------- concept checks (never touch Mastery) ----------
function buildConcepts(host,lesson){
  host.replaceChildren();
  const checks=lesson.conceptChecks||[];
  if(!checks.length){el(host,'p','本课暂无概念检查。','pk-score');return}
  const st={answered:0,right:0};
  const status=el(host,'div','','pk-score');status.setAttribute('role','status');
  const upd=()=>{status.textContent='已答 '+st.answered+' / '+checks.length+' · 对 '+st.right};upd();
  for(const c of checks){
    const card=el(host,'fieldset');
    el(card,'div',c.q,'pk-qtext');
    const correct=c.options?.[c.answer];
    const btns=shuffle([...(c.options||[])]).map(o=>{
      const b=el(card,'button',o,'opt');b.type='button';
      b.onclick=()=>{
        const right=o===correct;
        st.answered++;if(right)st.right++;upd();
        btns.forEach(x=>{x.disabled=true;x.style.background=x.textContent===correct?'#cdf1dd':x===b?'#ffe0d6':'white'});
        if(c.why)el(card,'div',(right?'答对了。':'再看看：')+c.why,'pk-why').setAttribute('role','status');
        if(st.answered===checks.length)completeLesson(lesson,st,host);
      };
      return b;
    });
  }
}
function completeLesson(lesson,st,host){
  const p=progress();p.lessons=p.lessons||{};
  p.lessons[lesson.id]={done:true,conceptRight:st.right,conceptTotal:(lesson.conceptChecks||[]).length,at:Date.now()};
  saveProgress(p);
  const banner=el(host,'div','本课完成 ✓ 概念检查 '+st.right+' / '+st.total+'。词汇掌握进度已记入你的熟练度档案，回到目录可以继续下一课。','pk-done-banner');
  banner.setAttribute('role','status');
  const b=el(banner,'button','返回课包目录','btn');b.type='button';b.style.marginLeft='10px';b.onclick=renderBrowse;
}
})();

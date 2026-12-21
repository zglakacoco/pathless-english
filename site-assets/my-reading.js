// 我的精读 v1: paste or upload a school passage, get personal key words, tap any word for its
// entry, and practise the key words with in-site questions. Every interaction feeds one
// per-word mastery profile (PathlessMastery) that later features can read and write.
(()=>{
const DAY=86400000,BOXES=[0,1,2,4,7,15,30];
const roster=()=>window.PathlessStudents,store=()=>window.PathlessStorage;
const learner=()=>roster()?.selected?.()||'self';

// ---------- mastery profile ----------
// key lives under pathless-manual-<learner>- so sync.js carries it with the account
const mkey=()=>'pathless-manual-'+learner()+'-mastery-v1';
function readAll(){try{return JSON.parse(store().getItem(mkey()))||{}}catch{return {}}}
function writeAll(d){try{store().setItem(mkey(),JSON.stringify(d))}catch{}}
function get(word){return readAll()[word]||{s:0,l:0,r:0,w:0,b:0,t:0,due:0}}
function record(word,event,source=''){
  if(!word)return;const all=readAll(),now=Date.now(),r=all[word]||{s:0,l:0,r:0,w:0,b:0,t:0,due:0};
  if(event==='seen')r.s++;
  else if(event==='lookup'){r.l++;r.b=Math.max(0,r.b-1);r.due=now}
  else if(event==='right'){r.r++;r.b=Math.min(BOXES.length-1,r.b+1);r.due=now+BOXES[r.b]*DAY}
  else if(event==='wrong'){r.w++;r.b=0;r.due=now}
  r.t=now;if(source)r.src=source;all[word]=r;writeAll(all);return r;
}
// 0 = known and not due, 1 = in progress, 2 = shaky or due for review, null = never met
function state(word){const r=readAll()[word];if(!r||!(r.l||r.r||r.w))return null;if(r.b>=4&&r.due>Date.now())return 0;if(r.w>r.r||r.due<=Date.now())return 2;return 1}
function label(s){return s===null?'新词':['已掌握','学习中','待巩固'][s]}
window.PathlessMastery={get,record,state,all:readAll,label};
// Bridge to the 词汇学习档案 (school-reading.js, Sites v51): its 按档案自测 also
// pulls words that 我的精读 marked shaky or due, so both features share one queue.
addEventListener('DOMContentLoaded',()=>{
  const paper=window.PathlessPaper;if(!paper||paper.__mastery)return;
  const base=paper.recommend.bind(paper);
  paper.recommend=(choices,type,dates)=>{
    const out=base(choices,type,dates),seen=new Set(out.map(q=>q.word));
    const shaky=Object.keys(readAll()).filter(w=>state(w)===2&&!seen.has(w));
    for(const w of shaky){const q=choices.filter(x=>x.word===w&&(type==='all'||x.type===type)).sort((a,b)=>(dates[a.id]||0)-(dates[b.id]||0))[0];if(q){out.push(q);seen.add(w)}if(out.length>=8)break}
    return out;
  };
  paper.__mastery=true;
});

if(window.PathlessEntry!=='student')return;
addEventListener('DOMContentLoaded',()=>{
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function el(parent,tag,txt='',cls=''){const a=document.createElement(tag);if(txt)a.textContent=txt;if(cls)a.className=cls;parent?.append(a);return a}

// ---------- word data ----------
let lexIndex=new Set(),levels=null;
const topic=new Map();
for(const g of window.PathlessTopicGroups||[])for(const w of g.words){const k=w.word.toLowerCase();if(!topic.has(k))topic.set(k,w);for(const a of w.aliases||[])if(!topic.has(a.toLowerCase()))topic.set(a.toLowerCase(),w)}
const ready=Promise.all([
  fetch('/lexicon-index.json').then(r=>r.json()).then(l=>{lexIndex=new Set(l.map(x=>x.toLowerCase()))}).catch(()=>{}),
  fetch('/word-levels.json').then(r=>r.ok?r.json():null).then(x=>{levels=x}).catch(()=>{})
]);
const shards={};
function shard(c){return shards[c]||(shards[c]=fetch('/lexicon-'+c+'.json').then(r=>r.json()).catch(()=>({})))}
async function entry(w){if(!/^[a-z]/.test(w))return null;return (await shard(w[0]))[w]||null}
const known=w=>lexIndex.has(w)||topic.has(w)||!!levelOf(w);
// word-levels.json (muse, compacted): {word:[COCA rank or 0, gaokao 0/1]}
function levelOf(w){const x=levels?.[w];if(!x)return null;return Array.isArray(x)?{rank:x[0]||null,gaokao:!!x[1]}:{rank:x.frq??x.rank??null,gaokao:!!x.gaokao}}
// fallback ranks from the topic bands when muse's table is absent
const bandRank=[0,1500,3500,6000];
function rankOf(w){const l=levelOf(w);if(l?.rank)return l.rank;const t=topic.get(w);if(t?.band)return bandRank[t.band];return null}
function gaokao(w){const l=levelOf(w);return l?!!l.gaokao:topic.has(w)}

const irregular={went:'go',gone:'go',took:'take',taken:'take',made:'make',saw:'see',seen:'see',came:'come',got:'get',gotten:'get',gave:'give',given:'give',found:'find',thought:'think',told:'tell',became:'become',left:'leave',felt:'feel',brought:'bring',began:'begin',begun:'begin',kept:'keep',held:'hold',wrote:'write',written:'write',stood:'stand',heard:'hear',meant:'mean',met:'meet',ran:'run',paid:'pay',sat:'sit',spoke:'speak',spoken:'speak',lay:'lie',led:'lead',grew:'grow',grown:'grow',lost:'lose',fell:'fall',fallen:'fall',sent:'send',built:'build',understood:'understand',drew:'draw',drawn:'draw',broke:'break',broken:'break',spent:'spend',rose:'rise',risen:'rise',drove:'drive',driven:'drive',bought:'buy',wore:'wear',worn:'wear',chose:'choose',chosen:'choose',taught:'teach',caught:'catch',fought:'fight',sought:'seek',children:'child',men:'man',women:'woman',people:'person',feet:'foot',teeth:'tooth',mice:'mouse',better:'good',best:'good',worse:'bad',worst:'bad'};
function lemma(raw){
  const t=raw.toLowerCase().replace(/[’']s$/,'').replace(/[’']/g,"'");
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
// function words from docs/key-word-selection.md
const FUNCTION=new Set(('a an the i you he she it we they me him her us them my your his its our their mine yours hers ours theirs this that these those who whom whose which what myself yourself himself herself itself ourselves themselves someone anyone everyone something anything everything one '+
'of to in on at by for with about against between into through after over before under above below from up down out off during without within along across behind beyond plus per via '+
'be am is are was were been being have has had do does did can could will would shall should may might must '+
'and but or nor so yet if when while because although though since unless until as than then thus hence however therefore moreover furthermore nevertheless meanwhile otherwise instead besides '+
'not no yes very just also too only even still already ever never always often once there here how why where all any some each every both few more most other another same such own').split(' '));

// vocab size V from personal settings; grade defaults when it is blank
function vocab(){
  const p=roster()?.byId?.(learner())||{},n=String(p.words||'').replace(/,/g,'').match(/\d+(?:\.\d+)?/g)?.map(Number);
  if(n?.length)return {v:n.reduce((a,b)=>a+b,0)/n.length,from:'设置'};
  const d=String(p.desc||'');
  // grade defaults from docs/key-word-selection.md
  const v=/高三|高考/.test(d)?4500:/高二/.test(d)?3800:/高一|高中/.test(d)?3000:/初三|中考/.test(d)?2500:/初二/.test(d)?1800:/初一|初中/.test(d)?1200:3000;
  return {v,from:d?'年级默认':'默认'};
}

// ---------- key-word selection (muse's rule + mastery) ----------
function keyWords(counts,V,cap=12){
  const rows=[];
  for(const [w,n] of counts){
    // must open in the site's dictionary, and be in muse's level table when it is loaded
    if(FUNCTION.has(w)||w.length<2||!lexIndex.has(w)&&!topic.has(w)||levels&&!levelOf(w))continue;
    const r=rankOf(w),s=state(w);
    if(s===0)continue;
    const due=s===2;
    if(!(r&&r>V||!r&&gaokao(w)||due))continue;
    // i+1: sort by (rank - V); unranked = V+1500; ≥3 occurrences −300; mastery nudges
    let score=(r||V+1500)-V;
    if(n>=3)score-=300;if(due)score-=1000;if(s===1)score-=400;
    rows.push({w,n,r,s,score});
  }
  return rows.sort((a,b)=>a.score-b.score).slice(0,cap);
}

// ---------- .docx without libraries ----------
async function docxText(buf){
  const v=new DataView(buf),u8=new Uint8Array(buf);let e=-1;
  for(let i=buf.byteLength-22;i>=Math.max(0,buf.byteLength-66000);i--)if(v.getUint32(i,true)===0x06054b50){e=i;break}
  if(e<0)throw new Error('不是有效的 .docx 文件');
  let p=v.getUint32(e+16,true);const n=v.getUint16(e+10,true);
  for(let k=0;k<n;k++){
    const method=v.getUint16(p+10,true),size=v.getUint32(p+20,true),nl=v.getUint16(p+28,true),xl=v.getUint16(p+30,true),cl=v.getUint16(p+32,true),off=v.getUint32(p+42,true);
    const name=new TextDecoder().decode(u8.subarray(p+46,p+46+nl));
    if(name==='word/document.xml'){
      const start=off+30+v.getUint16(off+26,true)+v.getUint16(off+28,true),raw=u8.subarray(start,start+size);
      let xml;
      if(method===0)xml=new TextDecoder().decode(raw);
      else{const s=new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'));xml=await new Response(s).text()}
      return xml.replace(/<w:tab\/>/g,' ').replace(/<w:br[^>]*\/>/g,'\n').replace(/<\/w:p>/g,'\n').replace(/<[^>]+>/g,'')
        .replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&amp;/g,'&');
    }
    p+=46+nl+xl+cl;
  }
  throw new Error('文件里没有找到正文');
}

// ---------- saved passages ----------
const pkey=()=>'pathless-manual-'+learner()+'-myreading-v1';
function passages(){try{return JSON.parse(store().getItem(pkey()))||[]}catch{return []}}
function savePassage(text){const t=text.trim();if(!t)return;const list=passages().filter(x=>x.text!==t);list.unshift({text:t,at:Date.now(),title:t.split('\n').find(Boolean).slice(0,40)});try{store().setItem(pkey(),JSON.stringify(list.slice(0,10)))}catch{}}

// ---------- UI ----------
el(document.head,'style').textContent=`
#myRead{margin:auto;width:min(1180px,96vw);height:93dvh;border:1px solid #bad6d2;border-radius:18px;padding:0;color:#18383d;background:#f6faf9}
#myRead::backdrop{background:#0a2636aa}
#myRead .tools{position:sticky;top:0;background:#164751;color:white;padding:12px 14px;display:flex;gap:8px;align-items:center;flex-wrap:wrap;z-index:2}
#myRead .tools strong{margin-right:auto}
#myRead button,#myLaunch{font:inherit;border-radius:10px;padding:9px 12px;border:1px solid #accac5;background:white;color:#164751;cursor:pointer}
#myRead button.primary,#myLaunch{background:#087f75;color:white;border-color:#087f75}
#myLaunch{width:100%;margin:0 auto 10px;padding:16px;font-weight:bold}
#myRead .entry{padding:22px;display:grid;gap:12px;max-width:820px;margin:auto}
#myRead textarea{width:100%;min-height:42dvh;font:17px/1.7 Georgia,serif;padding:14px;border:1px solid #bad6d2;border-radius:12px;resize:vertical}
#myRead .row{display:flex;gap:10px;flex-wrap:wrap;align-items:center}
#myRead .muted{color:#5b7a7d;font-size:14px}
#myRead .cols{display:grid;grid-template-columns:1.35fr 1fr}
#myRead .pane{padding:20px 22px;overflow:auto;height:calc(93dvh - 64px);min-width:0}
#myRead .para{font:19px/1.95 Georgia,serif;margin:0 0 1em}
#myRead .w{cursor:pointer;border-radius:4px}
#myRead .w:hover{background:#e3f1ef}
#myRead .k{background:#fff1c7;box-shadow:inset 0 -2px #e0a400;font-weight:600}
#myRead .k.s2{background:#ffe0d6;box-shadow:inset 0 -2px #d9534f}
#myRead .k.s1{background:#e6f3ff;box-shadow:inset 0 -2px #3b82c4}
#myRead .chips{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 18px}
#myRead .chip{display:flex;flex-direction:column;align-items:flex-start;text-align:left;padding:8px 10px;min-width:120px}
#myRead .chip small{color:#5b7a7d}
#myRead .tag{font-size:12px;border-radius:99px;padding:1px 8px;background:#eef5f4;color:#2b5a5f;margin-left:6px}
#myRead fieldset{background:white;border:1px solid #d3e4e2;border-radius:12px;padding:12px 14px;margin:12px 0;min-width:0}
#myRead fieldset .opt{display:block;text-align:left;width:100%;margin:6px 0;white-space:normal}
#myRead fieldset .opt:disabled{opacity:1;cursor:default}
#myRead blockquote{margin:8px 0;padding:8px 12px;border-left:3px solid #9cc9c2;background:#f6faf9;font-family:Georgia,serif}
@media(max-width:760px){#myRead .cols{display:block}#myRead .pane{height:auto;padding:14px}#myRead textarea{font-size:16px}}
`;
const host=document.querySelector('#student');if(!host)return;
const launch=el(null,'button','我的精读 · 粘贴课文或试卷，按我的词汇量挑重点词 →');launch.id='myLaunch';
const anchor=host.querySelector('#examLaunch');anchor?anchor.after(launch):host.prepend(launch);
const d=el(document.body,'dialog');d.id='myRead';d.setAttribute('aria-label','我的精读');
const top=el(d,'div','','tools');el(top,'strong','我的精读');
const backBtn=el(top,'button','换一篇');const closeBtn=el(top,'button','关闭');closeBtn.onclick=()=>d.close();
const body=el(d,'div');
let current='';

const warmupItems=[
  {
    word:'require',
    passage:'You can bring a hat if you like. We require a ticket: everyone must show one at the gate.',
    meanings:['允许','要求','推荐'], meaning:1,
    clues:['if you like','at the gate','everyone must show one'], clue:2,
    feedback:'帽子可以自选。说到票时，must show 说明每个人都必须出示，所以 require 在这里是“要求”。'
  },
  {
    word:'consider',
    passage:'The bus is cheap. The train is fast. Before we choose, let’s consider both ways to travel.',
    meanings:['考虑','取消','选择'], meaning:0,
    clues:['The bus is cheap','Before we choose','The train is fast'], clue:1,
    feedback:'Before we choose 告诉你选择还没做出。此时要考虑两个方案，所以 consider 是“考虑”。'
  },
  {
    word:'maintain',
    passage:'The room is warm now. Close the door to maintain the temperature so it stays the same.',
    meanings:['测量','提高','保持'], meaning:2,
    clues:['it stays the same','The room','Close the door'], clue:0,
    feedback:'stays the same 表示温度维持原样，所以 maintain 是“保持”。关门是动作，温度不变才是目的。'
  }
];

const transferItems={
  require:{
    passage:'Both teams require a map. Every team must carry one before it can start.',
    meanings:['分享','绘制','需要'], meaning:2,
    clues:['Both teams','must carry one','before it can start'], clue:1,
    feedback:'must carry one 表明每队都需要地图。'
  },
  consider:{
    passage:'We have time to consider the red bike and the blue bike. Let’s think about both before buying one.',
    meanings:['考虑','修理','购买'], meaning:0,
    clues:['the red bike','buying one','think about both'], clue:2,
    feedback:'think about both 说明买车前还在考虑两个选项。'
  },
  maintain:{
    passage:'We maintain our speed during the run. We go no faster and no slower.',
    meanings:['加快','保持','降低'], meaning:1,
    clues:['no faster and no slower','during the run','our speed'], clue:0,
    feedback:'no faster and no slower 说明速度保持不变。'
  }
};

function runTransfer(tasks,returnToEntry){
  let index=0, correct=0;
  function render(){
    const {word,dimension}=tasks[index], item=transferItems[word];
    body.replaceChildren();
    const box=el(body,'div','','entry');
    const title=el(box,'h3','换句再练 · '+(index+1)+' / '+tasks.length);
    title.tabIndex=-1;title.focus();
    el(box,'blockquote',item.passage);
    const group=el(box,'fieldset');
    const isMeaning=dimension==='meaning';
    el(group,'legend',isMeaning?word+' 在新句中是什么意思？':'哪处原文最能说明 '+word+' 的意思？');
    const options=isMeaning?item.meanings:item.clues;
    options.forEach((option,i)=>{
      el(group,'button',option,'opt').onclick=()=>{
        if(group.disabled)return;
        group.disabled=true;
        const ok=i===item[dimension];
        if(ok)correct++;
        const feedback=el(box,'p',(ok?'答对了。':'再读一遍。')+item.feedback);
        feedback.setAttribute('role','status');
        if(index+1<tasks.length){
          el(box,'button','下一道换句练习','primary').onclick=()=>{index++;render()};
        }else{
          el(box,'p','换句练习答对 '+correct+' / '+tasks.length+'，首轮得分单独保留。');
          el(box,'button','回到我的精读','primary').onclick=returnToEntry;
        }
      };
    });
  }
  render();
}

function startWarmup(returnToEntry){
  backBtn.hidden=false;
  backBtn.textContent='返回精读';
  backBtn.onclick=returnToEntry;
  const tasks=[];
  let index=0, meanings=0, clues=0, revised=0, finalMeanings=0;
  function render(){
    body.replaceChildren();
    const box=el(body,'div','','entry');
    const heading=el(box,'h3','读句找线索 · '+(index+1)+' / '+warmupItems.length);
    heading.tabIndex=-1;heading.focus();
    const item=warmupItems[index];
    el(box,'blockquote',item.passage);
    let firstMeaning, meaning, clue, submitted=false;
    const group=(label,options,onSelect)=>{
      const field=el(box,'fieldset');
      el(field,'legend',label);
      const buttons=options.map((option,i)=>{
        const button=el(field,'button',option,'opt');
        button.setAttribute('aria-pressed','false');
        button.onclick=()=>{
          if(submitted)return;
          buttons.forEach((btn,j)=>{
            btn.setAttribute('aria-pressed',String(i===j));
            btn.textContent=(i===j?'已选 · ':'')+options[j];
          });
          onSelect(i);
        };
        return button;
      });
      return field;
    };
    let evidence, submit;
    const senses=group('① '+item.word+' 在句中是什么意思？',item.meanings,i=>{
      meaning=i;
      if(evidence)return;
      firstMeaning=i;
      evidence=group('② 哪处原文最能支持词义判断？',item.clues,j=>{
        clue=j;
        submit.disabled=false;
      });
      el(box,'p','对照你选的线索，再读一遍句子。提交前可以改选词义或线索。');
      submit=el(box,'button','提交判断','primary');
      submit.disabled=true;
      submit.onclick=()=>{
        if(submitted || clue===undefined)return;
        submitted=true;
        senses.disabled=evidence.disabled=submit.disabled=true;
        const meaningOK=meaning===item.meaning, clueOK=clue===item.clue;
        const firstOK=firstMeaning===item.meaning;
        if(!firstOK || !meaningOK || !clueOK)tasks.push({word:item.word,dimension:firstOK && meaningOK?'clue':'meaning'});
        if(firstMeaning!==meaning)revised++;
        if(meaningOK)finalMeanings++;
        meanings+=Number(firstOK);clues+=Number(clueOK);
        const feedback=el(box,'div');
        feedback.setAttribute('role','status');
        feedback.textContent=(meaningOK?'词义正确':'词义需要再看')+' · '+(clueOK?'线索正确':'再核对线索')+'。'+item.feedback;
        const last=index===warmupItems.length-1;
        el(box,'button',last?'查看小结':'下一题','primary').onclick=()=>{
          if(!last){index++;render();return}
          body.replaceChildren();
          const end=el(body,'div','','entry'),title=el(end,'h3','热身小结');
          title.tabIndex=-1;title.focus();
          el(end,'p','首次词义判断 '+meanings+' / 3 · 原文线索 '+clues+' / 3');
          if(revised)el(end,'p','改判 '+revised+' 题 · 提交时词义正确 '+finalMeanings+' / 3');
          el(end,'p',clues<3?'下次先找表示必须、先后或变化的词，再用它核对你选的中文意思。':meanings<3?'你找到了三处线索。试着把选中的中文词义代回原句，再读一遍。':'三次判断都有原文依据。可以用自己的文章继续精读。');
          if(tasks.length){
            el(end,'button','换句再练 · '+tasks.length+' 题','primary').onclick=()=>runTransfer(tasks,returnToEntry);
          }
          el(end,'button','回到我的精读','primary').onclick=returnToEntry;
        };
      };
    });
  }
  render();
}

function entryView(){
  backBtn.hidden=true;backBtn.textContent='换一篇';body.replaceChildren();
  const box=el(body,'div','','entry');
  const {v,from}=vocab();
  const warmup=el(box,'button','先练三题 · 读句找线索');
  el(box,'div','把校内阅读、试卷或作业的英文原文贴进来。拍照的试卷，可以先在大模型对话里转成文字再贴。','muted');
  const ta=el(box,'textarea');ta.placeholder='在这里粘贴英文文章…';ta.value=current;ta.setAttribute('aria-label','英文原文');
  warmup.onclick=()=>{const draft=ta.value;startWarmup(()=>{entryView();body.querySelector('textarea').value=draft})};
  const row=el(box,'div','','row');
  const file=el(row,'input');file.type='file';file.accept='.txt,.docx,text/plain';file.setAttribute('aria-label','上传 .txt 或 .docx');
  const go=el(row,'button','生成精读','primary');
  const msg=el(row,'span','','muted');msg.setAttribute('role','status');
  el(box,'div','重点词按你的词汇量（'+Math.round(v)+'，来自'+from+'）挑选，最多 12 个。在「我的学习设置」里改词汇量，结果会跟着变。','muted');
  file.onchange=async()=>{const f=file.files[0];if(!f)return;msg.textContent='正在读取…';try{ta.value=/\.docx$/i.test(f.name)?await docxText(await f.arrayBuffer()):await f.text();msg.textContent='已读取 '+f.name}catch(e){msg.textContent=e.message||'读取失败'}};
  go.onclick=()=>{if(!/[A-Za-z]{3,}/.test(ta.value)){msg.textContent='请先粘贴英文原文';return}current=ta.value;savePassage(current);readView()};
  const recent=passages();
  if(recent.length){const r=el(box,'details');el(r,'summary','最近的精读（'+recent.length+'）');for(const p of recent){const b=el(r,'button',p.title+' · '+new Date(p.at).toLocaleDateString());b.style.cssText='display:block;margin:6px 0;text-align:left';b.onclick=()=>{current=p.text;readView()}}}
  setTimeout(()=>ta.focus(),50);
}

async function readView(){
  backBtn.hidden=false;backBtn.onclick=entryView;body.replaceChildren();el(body,'div','正在准备…','entry');
  await ready;
  if(window.PathlessBackfill)await window.PathlessBackfill.load();
  const paras=current.replace(/\r/g,'').split(/\n\s*\n|\n/).map(s=>s.trim()).filter(Boolean);
  const counts=new Map();
  for(const p of paras)for(const m of p.matchAll(/[A-Za-z][A-Za-z’'-]*/g)){const l=lemma(m[0]);counts.set(l,(counts.get(l)||0)+1)}
  const {v}=vocab(),keys=keyWords(counts,v),keySet=new Map(keys.map(k=>[k.w,k]));
  keys.forEach(k=>record(k.w,'seen','my-reading'));
  body.replaceChildren();
  const cols=el(body,'div','','cols'),left=el(cols,'div','','pane'),right=el(cols,'div','','pane');
  el(left,'div','点任意单词看词条。黄色是新重点词，红色待巩固，蓝色学习中。','muted');
  for(const p of paras){
    const div=el(left,'div','','para');let html='',last=0;
    for(const m of p.matchAll(/[A-Za-z][A-Za-z’'-]*/g)){
      html+=esc(p.slice(last,m.index));const l=lemma(m[0]),k=keySet.get(l);
      html+='<span class="w'+(k?' k'+(k.s?' s'+k.s:''):'')+'" data-w="'+esc(l)+'">'+esc(m[0])+'</span>';last=m.index+m[0].length;
    }
    div.innerHTML=html+esc(p.slice(last));
  }
  left.onclick=e=>{const s=e.target.closest('.w');if(!s)return;const w=s.dataset.w;record(w,'lookup','my-reading');if(window.PathlessLexicon)window.PathlessLexicon.open(w);refreshChips()};
  // key-word chips
  el(right,'h3',keys.length?'本篇重点词 · '+keys.length+' 个':'本篇没有超出你词汇量的重点词');
  const chips=el(right,'div','','chips');
  function refreshChips(){
    chips.replaceChildren();
    for(const k of keys){
      const b=el(chips,'button','','chip');b.innerHTML='<span>'+esc(k.w)+'<span class="tag">'+label(state(k.w))+'</span></span><small data-zh></small>';
      const t=topic.get(k.w);b.querySelector('[data-zh]').textContent=t?.meaning||'';
      if(!t)entry(k.w).then(x=>{b.querySelector('[data-zh]').textContent=x?.t?.[0]?.[1]||x?.definitions?.[0]?.[2]||''});
      b.onclick=()=>{record(k.w,'lookup','my-reading');window.PathlessLexicon?.open(k.w);refreshChips()};
    }
  }
  refreshChips();
  if(!keys.length){el(right,'p','可以在「我的学习设置」里调高词汇量，或者换一篇更难的文章。','muted');return}
  // practice
  el(right,'h3','重点词练习');
  // spec: 2 questions per key word (weaker words get the easier kinds first); gap words get a guide card
  const plan=keys.map(k=>{const qs=topic.get(k.w)?.questions||window.PathlessBackfill?.reading(k.w)||[],pref=k.s===2||k.s===null?['definition','synonym','fill']:['fill','synonym','definition'];return [k,pref.map(kind=>qs.find(x=>x.kind===kind)).filter(Boolean).slice(0,2)]});
  const score=el(right,'div','','muted');let done=0,ok=0;const total=plan.reduce((n,[,q])=>n+Math.max(1,q.length),0);
  const upd=()=>{score.textContent='已做 '+done+' / '+total+' · 对 '+ok};upd();
  for(const [k,list] of plan)for(const q of list.length?list:[null]){
    const card=el(right,'fieldset');
    if(q){
      el(card,'strong',k.w);
      if(q.passage)el(card,'blockquote',q.passage.replace(/[{}]/g,''));
      el(card,'div',q.prompt);
      const opts=[q.answer,...q.distractors].map(o=>[o,Math.random()]).sort((a,b)=>a[1]-b[1]).map(x=>x[0]);
      const btns=opts.map(o=>{const b=el(card,'button',o,'opt');b.onclick=()=>{
        const right_=o===q.answer;record(k.w,right_?'right':'wrong','my-reading');done++;if(right_)ok++;upd();
        btns.forEach(x=>{x.disabled=true;x.style.background=x.textContent===q.answer?'#cdf1dd':x===b?'#ffe0d6':'white'});
        el(card,'div',(right_?'答对了。':'再看看：')+q.explanation).setAttribute('role','status');refreshChips();
      };return b});
    }else{
      // no question yet: guide card with a self-check (muse is adding questions for these words)
      el(card,'strong',k.w);const g=el(card,'div','正在加载导读…','muted');
      entry(k.w).then(x=>{g.textContent=x?.licensedGuide?.opening||x?.g?.[0]||x?.t?.[0]?.[0]||'这个词暂时没有导读，点上面的词卡看完整词条。';g.className=''});
      const row=el(card,'div','','row');
      const yes=el(row,'button','我认识'),no=el(row,'button','还不熟');
      const pick=r=>{record(k.w,r?'right':'wrong','my-reading');done++;if(r)ok++;upd();yes.disabled=no.disabled=true;(r?yes:no).style.background=r?'#cdf1dd':'#ffe0d6';refreshChips()};
      yes.onclick=()=>pick(true);no.onclick=()=>pick(false);
      el(card,'small','这个词的练习题还在补充中，先用导读自查。','muted');
    }
  }
}
launch.onclick=()=>{d.showModal();current?readView():entryView()};
if(new URLSearchParams(location.search).has('myreading'))launch.click();
});
})();

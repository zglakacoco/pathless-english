(() => {
'use strict';
const rid=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('');
const {account,role,local}=window.CLASS_BOOT;
const T=role==='teacher', $=id=>document.getElementById(id),app=$('app'),dialog=$('dialog');
const {stages,kinds,norm,csv,issues,checkQ}=PLCore;
const h=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const btn=(op,label,value='',style='')=>`<button type="button" data-do="${op}" data-value="${h(value)}" class="${style}">${h(label)}</button>`;
const primary=(op,label,v)=>btn(op,label,v,'primary');
const tag=(s,style='')=>`<span class="tag ${style}">${h(s)}</span>`;
const input=(label,key,value='',max=150,type='input')=>`<label>${h(label)}${type==='textarea'?
  `<textarea maxlength="${max}" id="${key}">${h(value)}</textarea>`:`<input id="${key}" value="${h(value)}" maxlength="${max}" autocomplete="off">`}</label>`;
const time=t=>new Date(t).toLocaleString('zh-CN',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false});
const actionRow=html=>`<div class="actions">${html}</div>`;
const strip=(text,style='')=>`<div class="strip ${style}">${h(text)}</div>`;
const card=(title,html)=>`<section class="box"><h2>${h(title)}</h2>${html}</section>`;
const metric=(n,label)=>`<div class="metric"><b>${h(n)}</b><small>${h(label)}</small></div>`;
const art=`<svg class="art" viewBox="0 0 350 230" aria-hidden="true">
<g fill="none" stroke="#558381" opacity=".45"><circle cx="182" cy="117" r="143"/><circle cx="182" cy="117" r="117"/><circle cx="182" cy="117" r="94"/></g>
<g transform="rotate(12 190 130)"><rect x="104" y="50" width="181" height="139" rx="14" fill="#8fd2c5"/><path d="M144 70h113v91H144z" stroke="#337565" fill="none"/></g>
<g transform="rotate(-9 160 105)"><rect x="64" y="53" width="183" height="140" rx="14" fill="#06272d" opacity=".5"/><rect x="64" y="41" width="183" height="140" rx="14" fill="#fffbee"/>
<path d="M82 62h38m64 0h42M84 157h135" stroke="#c3d3c9" stroke-width="3" stroke-linecap="round"/>
<text x="86" y="135" fill="#153e40" font-family="Georgia,serif" font-size="77" font-style="italic">Aa</text>
<circle cx="212" cy="124" r="20" fill="#c2eda6"/><path d="m203 124 6 6 12-13" fill="none" stroke="#146255" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g>
<path d="M276 24q1 22 23 23-22 1-23 23-1-22-23-23 22-1 23-23M44 114q1 12 13 13-12 1-13 13-1-12-13-13 12-1 13-13" fill="#efc56d"/></svg>`;
const hero=(kicker,title,note,buttons)=>`<section class="hero">${art}<div class="content"><span class="eyebrow">${h(kicker)}</span><h1>${h(title)}</h1><p>${h(note)}</p>${actionRow(buttons)}</div></section>`;
const meter=(n,total)=>`<div class="progress"><div class="track"><i style="width:${100*n/(total||1)}%"></i></div>${n} / ${total}</div>`;
const route='/?role='+role;
$('role').textContent=T?'教师课堂':'我的课堂';
$('brand').href=$('back').href=route;
$('back').textContent=T?'返回工作台':'自主学习';
const ui={page:'home',selected:null,task:null,draft:null,attempt:null};
let data={links:[],tasks:[],profiles:[]}, timer, busy=false, locked=false, lastCheck=0;
const task=()=>data.tasks.find(t=>t.id===ui.task);
const selected=()=>data.links.find(l=>l.profile===ui.selected);
const titleFor=t=>T?data.profiles.find(r=>r.id===data.links.find(l=>l.id===t.link)?.profile)?.name:
  data.links.find(l=>l.id===t.link)?.label;
const phaseName=phase=>stages[phase]||({waiting:'等待复习',end:'本次结束'})[phase];
const empty=text=>`<p class="empty">${h(text)}</p>`;
function notify(msg){
  if(dialog.open){$('message').textContent=msg;$('message').hidden=false;$('message').scrollIntoView({block:'nearest'});return}
  clearTimeout(timer);$('toast').textContent=msg;$('toast').hidden=false;
  timer=setTimeout(()=>$('toast').hidden=true,4300);
}
function modal(title,html,buttons=''){
  dialog.innerHTML=`<div class="flow"><div class="line"><h2 id="dialogtitle">${h(title)}</h2>${btn('close','关闭','','link')}</div>${html}
    <div class="strip bad" id="message" hidden role="alert"></div>${buttons?`<div class="bar actions">${buttons}</div>`:''}</div>`;
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
}
function lock(){
  locked=true;app.style.visibility='';dialog.style.visibility='';$('toast').hidden=true;dialog.close();dialog.innerHTML='';data={links:[],tasks:[],profiles:[]};
  ui.draft=null;ui.attempt=null;ui.invite=null;ui.sub=null;
  app.innerHTML=card('请重新进入课堂',`<p>账号已变更或登录已过期。请核对当前账号。</p><a class="button" href="${route}">返回登录</a>`);
}
async function call(op,payload={}){
  if(locked)throw Error('请重新登录');
  const r=await fetch('/api/classroom?role='+role,{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({account,op,requestId:rid(),...payload}),signal:AbortSignal.timeout?.(16000)});
  if([401,412].includes(r.status))lock();
  const d=await r.json();
  if(!r.ok)throw Object.assign(Error(d.error||'暂时无法读取课堂'),{code:r.status});
  return d;
}
async function load(){
  const d=await call('list');
  if(locked)return;
  data=d;lastCheck=Date.now();
  if(T&&!data.profiles.some(p=>p.id===ui.selected))ui.selected=data.profiles[0]?.id;
  if(local)localBar();
}
function localBar(){
  const pair=account?.endsWith('-b')?'b':'a';
  $('local').hidden=false;
  $('local').innerHTML=`<b>本机演示 · 虚构账号 ${pair.toUpperCase()}</b>
  <a href="/classroom?role=${T?'student':'teacher'}">切换到${T?'学生':'教师'}</a>${btn('pair','切换账号组 '+(pair==='a'?'B':'A'),pair==='a'?'b':'a')}
  ${btn('day','模拟次日')}<span>${time(data.now)}</span>`;
}
function go(page,tid=ui.task,attempt=null){
  dialog.close();ui.page=page;ui.task=tid;ui.attempt=attempt;
  const hash=['play','report','feedback'].includes(page)?[page,tid,attempt].filter(Boolean).join('/'):'';
  history.replaceState(null,'',location.pathname+location.search+(hash?'#'+hash:''));
  draw();window.scrollTo(0,0);app.focus({preventScroll:true});
}
function draw(){
  if(locked)return;
  if(['play','report','feedback'].includes(ui.page)&&!task()){ui.page='home';dialog.close()}
  let html;
  if(ui.page==='draft'&&T)html=draftPage();
  else if(ui.page==='report')html=report(task());
  else if(ui.page==='feedback'&&!T)html=feedback(task());
  else if(ui.page==='play'&&!T)html=practice(task());
  else html=home();
  app.innerHTML=html;
}
function home(){
  const ordered=[...data.tasks].sort((a,b)=>rank(a)-rank(b)||a.created-b.created);
  function rank(t){
    if(!t.next)return 4;
    if(t.phase==='later')return 1;
    return t.history.length?0:2;
  }
  const tasks=T?ordered.filter(t=>t.link===selected()?.id):ordered;
  const next=tasks.find(t=>t.next), active=data.links.filter(l=>l.state==='active');
  const flags=tasks.reduce((n,t)=>n+t.flags.length,0);
  const select=T?`<div class="line"><h2>作业与讲评</h2><select class="studentpick" id="pick" aria-label="选择学生">${data.profiles.map(p=>`<option value="${h(p.id)}" ${ui.selected===p.id?'selected':''}>${h(p.name)}</option>`).join('')}</select></div>`:'<h2>学习记录</h2>';
  const cover=T?hero('Teaching studio  /  课堂作业','为下一节课做准备',flags?'有 '+flags+' 道题收到学生反馈，请在讲评中核对。':'从一份词表开始，跟踪学生在新语境中的独立表现。',
    primary('new','＋ 创建作业')+btn('refresh','刷新记录','','secondary')):
    hero('Today  /  今天',next?next.title:'今天的课堂',
      next?`${titleFor(next)} · ${phaseName(next.phase)} · 剩 ${next.stats[next.phase].total-next.stats[next.phase].count} 题`:
      tasks.find(t=>t.due&&t.phase==='waiting')?'本轮已完成。下次复习见下方记录。':'没有待做的课堂任务。可以先自主学习。',
      (next?primary('play',next.history.length?'继续练习':'开始练习',next.id):'<a class="button" href="/?role=student">进入自主学习</a>')+btn('refresh','刷新','','secondary'));
  const list=tasks.map(t=>{
    const a=t.stats.first;
    return `<article class="row"><div><div class="tags">${tag(phaseName(t.phase),t.phase==='end'?'good':'')}${t.flags.length?tag('有争议','warn'):''}</div>
      <h3>${h(t.title)}</h3><small>${h(titleFor(t))} · ${time(t.created)}</small>
      ${a.count===a.total?`<p class="small">首轮答对 ${a.right}/${a.total} · 独立答对 ${a.independent} 题</p>`:meter(a.count,a.total)}
      ${t.phase==='waiting'?`<small>下次验证 · ${time(t.due)}</small>`:''}</div>
      ${actionRow((!T&&t.next?primary('play','去练习',t.id):'')+btn('report',T?'查看讲评':'记录',t.id))}</article>`;
  }).join('');
  return cover+`<div class="grid"><div class="stack"><section class="box">${select}
    ${T?`<div class="metrics">${metric(tasks.length,'已布置')+metric(tasks.filter(t=>t.stats.first.count===t.stats.first.total).length,'完成首轮')+metric(flags,'待处理反馈')}</div>`:''}
    ${T&&window.PathlessLessonPlanner?PathlessLessonPlanner.html(tasks,data.profiles.find(p=>p.id===ui.selected)?.name,data.now):''}
    <div class="list">${list||empty(T?'这位学生还没有收到作业。':'收到老师的作业后，它会显示在这里。')}</div></section></div>
    <aside class="stack">${linksBox()}${card('如何看待成绩','<p class="muted">独立首答、使用提示和即时重测分别记录。隔天换个场景再答一次，才能看出理解是否稳固。</p>')}</aside></div>`;
}
function linksBox(){
  if(!T)return card('我的老师',data.links.map(l=>`<div class="row"><b>${h(l.label)}</b>${btn('unlink','解除',l.id,'tiny')}</div>`).join('')+
    '<p class="small">只有关联老师布置的作业会共享结果。</p>'+btn('join','输入邀请码'));
  const rows=data.profiles.map(p=>{
    const l=data.links.find(l=>l.profile===p.id);
    return `<div class="row"><span class="avatar">${h(p.name.slice(0,1))}</span><div><b>${h(p.name)}</b><br><small>${!l?'未关联':l.state==='active'?'已关联':l.state==='expired'?'已过期':'等待确认'}</small></div>
      ${l?btn('unlink',l.state==='active'?'解除':'撤销',l.id,'tiny'):btn('invite','邀请',p.id,'tiny')}</div>`;
  }).join('');
  const retired=data.links.filter(l=>!data.profiles.some(p=>p.id===l.profile));
  return card('学生关联',`<div>${rows||empty('请先在教师工作台创建档案并完成同步。')}${retired.map(l=>btn('unlink','解除已停用档案的关联',l.id)).join('')}</div>
    <p class="small">请将一次性邀请码私下交给对应学生。<a href="/?role=teacher#teacher">管理档案</a></p>`);
}

const sample=`word,meaning,example,phrase
charge,ask someone to pay,Some shops charge a fee for bags.,charge a fee
maintain,keep at the same level,Runners maintain a steady pace.,maintain a steady pace
attention,careful listening or watching,Please pay attention to the map.,pay attention to
pr?gress,movement toward a goal,,`;
const activeLinks=()=>data.links.filter(l=>l.state==='active'&&data.profiles.some(r=>r.id===l.profile));
function draftPage(){
  const d=ui.draft,rows=d.rows,keep=rows.filter(r=>!r.excluded),problems=keep.filter(r=>issues(r,rows).length);
  const ready=keep.filter(r=>r.confirmed&&!issues(r,rows).length).length;
  return `<div class="rail">${btn('home','← 课堂','','link')} / 备课</div>
  <div class="grid"><div class="stack"><section class="box">
  <span class="eyebrow">01 / Materials</span><h2>导入复习材料</h2>
  <p class="small">每行一词，四列依次为单词、英文释义、例句、搭配。可粘贴表格或使用 CSV，含逗号的字段请用双引号包围。最多 30 条。</p>
  <label for="drafttext">材料原文</label><textarea id="drafttext" placeholder="word,meaning,example,phrase" spellcheck="false">${h(d.raw)}</textarea>
  <div class="line">${actionRow(btn('sample','填入示例')+btn('upload','选择 CSV / TXT'))}${primary('parse','提取并匹配题库')}</div>
  <input id="csvfile" type="file" accept=".csv,.txt,.tsv" hidden>
  <small>重新提取将替换清单。仅处理文本。照片请手动转录。站内候选题须逐项确认，示例未核对学校考纲。</small></section>
  <section class="box" id="checklist"><div><span class="eyebrow">02 / Verification</span><h2>核对词表</h2></div>
  ${rows.length?`<div class="line">${tag('已确认 '+ready+' / '+keep.length,'good')}${tag('待补充 '+problems.length,problems.length?'warn':'')}${btn('confirmAll','确认已核对的完整项')}</div>
  <div class="list">${rows.map((r,i)=>{
    const errors=issues(r,rows);
    const same=rows.some(o=>o!==r&&!o.excluded&&norm(r.word)===norm(o.word));
    return `<div class="row"><div><small>${r.line?'原文第 '+r.line+' 行':'选入词条'} · ${h(r.source)}</small>
    <div class="word">${h(r.word)||'?'}</div><p>${h(r.meaning)}</p>
    <p class="miniSentence">${h(r.example)}</p><small>${h(r.phrase)}</small>
    <p>${r.excluded?tag('已排除'):errors.length?tag(errors.join('、'),'bad'):r.confirmed?tag('已确认','good'):tag('待确认','warn')}
    ${same&&!r.excluded?tag('同词，核对义项','warn'):''}</p>
    ${!r.excluded&&r.questions.first?`<small>${h(kinds[r.questions.first.kind])} · ${r.questions.retry?'有变式':'重测待补题'} · ${r.questions.later?'有延迟题':'延迟题待补'}</small>`:''}</div>
    ${actionRow((!r.excluded?btn('edit','编辑',i,'tiny')+(!errors.length?btn('confirmRow',r.confirmed?'取消确认':'确认',i,'tiny'):''):'')+btn('exclude',r.excluded?'恢复':'排除',i,'tiny'))}</div>`;
  }).join('')}</div>`:empty('请先导入词表或从题库选题。')}</section></div>
  <aside class="stack">${card('布置作业',input('作业名称','title',d.title,72)+`<label>选择已关联学生<select id="recipient"><option value="">请选择</option>${activeLinks().map(l=>`<option value="${h(l.id)}" ${d.link===l.id?'selected':''}>${h(data.profiles.find(p=>p.id===l.profile).name)}</option>`).join('')}</select></label>
  ${meter(ready,keep.length)}<p class="small">布置时随机排列选项，之后版本固定。请在预览中逐一检查题意、答案和解析。</p>
  ${!activeLinks().length?strip('请先从课堂邀请一位学生。','warn'):''}
  ${primary('preview','预览学生练习')+btn('home','返回课堂','','link')}<p class="small">草稿保留在当前页面中。刷新会清空未布置的草稿。</p>`)}
  ${card('从题库选题',`<p class="small">点选词条加入核对清单。首轮、重测、延迟题可分别编辑。</p><div class="wordbank">${data.bank.map((r,i)=>btn('addBank',r.word,i,'tiny')).join('')}</div><p class="small">同形词仅作候选。义项不一致时请手动选择或自行编写。</p>`)}</aside></div>`;
}
function parseDraft(){
  const d=ui.draft;
  const rows=csv(d.raw);
  for(const r of rows){
    const match=data.bank.find(c=>norm(c.word)===norm(r.word)&&norm(c.meaning)===norm(r.meaning));
    if(match){r.questions=JSON.parse(JSON.stringify(match.questions));r.source=match.source+' · 已匹配'}
  }
  d.rows=rows;d.parsed=d.raw;d.request=rid();draw();
  $('checklist').scrollIntoView({block:'start'});
}
function qEditor(q={},prefix='q'){
  return `<div class="formgrid"><label>题型<select id="${prefix}kind">${Object.entries(kinds).map(([k,v])=>`<option value="${k}" ${q.kind===k?'selected':''}>${v}</option>`).join('')}</select></label>
  ${input('标准答案（与选项完全一致）',prefix+'key',q.key,130)}
  <div class="span">${input('题干 · 语境题用 {目标词}，其他题用 ___',prefix+'text',q.text,600,'textarea')}</div>
  <div class="span">${input('选项以 | 分隔 · 语境 4 个，搭配 3 个，填空留空',prefix+'options',q.options?.join(' | '),550)}</div>
  ${input('线索提示',prefix+'hint',q.hint,180)+input('答题后解析',prefix+'why',q.why,400)}
  </div>`;
}
function readQ(prefix='q'){
  const v=k=>$(prefix+k).value.trim();
  return {kind:v('kind'),key:v('key'),text:v('text'),hint:v('hint'),why:v('why'),options:v('options').split('|').map(s=>s.trim()).filter(Boolean)};
}
function editRow(i,r=ui.draft.rows[i]){
  const candidate=data.bank.find(c=>norm(c.word)===norm(r.word));
  modal(r.line?'编辑第 '+r.line+' 行':'编辑选入词条',`<div class="formgrid">${input('词条','word',r.word,48)+input('英文释义','meaning',r.meaning,160)}
  <div class="span">${input('例句','example',r.example,600)}</div><div class="span">${input('搭配','phrase',r.phrase,120)}</div></div>
  ${candidate?strip('题库候选 · '+candidate.word+' / '+candidate.meaning)+btn('useBank','用候选内容替换本条',i):''}
  <p class="small">可保存未完成的编辑。清空题干即可移除可选变式。延迟验证应使用与首轮相同的题型。</p>
  ${Object.keys(stages).map(k=>`<details ${k==='first'?'open':''}><summary>${stages[k]} · ${k==='first'?'必填':'可选'}</summary>${qEditor(r.questions[k],k)}</details>`).join('')}`,
  primary('saveRow','保存，返回核对',i));
}
function readRow(i){
  const r=ui.draft.rows[i];
  for(const k of ['word','meaning','example','phrase'])r[k]=$(k).value.trim();
  r.questions={};
  for(const k of Object.keys(stages)){
    const q=readQ(k);
    if(q.text)r.questions[k]=q;
  }
  r.warning='';r.confirmed=false;r.source='教师核编';
}
const sentence=text=>h(text).replace(/\{([^{}]+)\}/g,'<mark>$1</mark>').replace(/_{3,}/g,'______');
function viewQ(q,preview=false){
  const ask={context:'高亮词在句中是什么意思？',collocation:'选择最合适的搭配。',fill:'从本次复习词表中回忆一个符合句意的原形词。'};
  return `<h3>${ask[q.kind]}</h3><p class="sentence" lang="en">${sentence(q.text)}</p>
  ${q.meaning?`<p class="muted">${h(q.meaning)}</p>`:''}
  ${q.options.length?`<div class="answers">${q.options.map((o,i)=>preview?
    `<div class="previewopt"><b>${'ABCD'[i]}</b>${h(o)}</div>`:
    `<button data-do="answer" data-value="${i}"><b>${'ABCD'[i]}</b>${h(o)}</button>`).join('')}</div>`:
    preview?'<div class="strip">输入完整单词</div>':'<form class="answerform" id="answerform"><input required maxlength="150" id="given" placeholder="输入完整单词" aria-label="填空答案" autocomplete="off" spellcheck="false"><button class="primary">提交</button></form>'}`;
}
function preview(){
  const d=ui.draft, rows=d.rows.filter(r=>!r.excluded);
  if(d.raw!==d.parsed||!rows.length||rows.some(r=>!r.confirmed||issues(r,d.rows).length))throw Error('请先提取当前材料，补充或排除疑点，再确认所有保留项。');
  if(!d.title.trim())throw Error('请填写作业名称');
  const asStudent=(r,stage)=>{
    const q=r.questions[stage];
    return viewQ({...q,meaning:stage!=='later'&&q.kind==='fill'?r.meaning:''},true);
  };
  modal('学生视角 · '+d.title,rows.map((r,i)=>`<section class="flow"><div>${tag('第 '+(i+1)+' 题')} ${tag(kinds[r.questions.first.kind])}</div>
   ${asStudent(r,'first')}<details><summary>教师核对 · 答案、解析与变式</summary>${Object.entries(stages).map(([k,label])=>{
    const q=r.questions[k];
    return q?`<div class="flow"><b>${label}</b>${k==='first'?'':asStudent(r,k)}${strip(q.key+' · '+q.why)}<small>提示 · ${h(q.hint)}</small><hr></div>`:strip(label+'待补题','warn');
   }).join('')}</details></section><hr>`).join('')+
   '<label class="actions"><input type="checkbox" id="reviewed">已核对题目、唯一答案和来源</label>',
   primary('assign','确认布置给 '+(data.profiles.find(p=>p.id===data.links.find(l=>l.id===d.link)?.profile)?.name||'所选学生'))+btn('close','返回编辑'));
}


const crumb=t=>`<div class="rail">${btn('home','← 课堂','','link')} / ${h(t.title)}</div>`;
function practice(t){
  if(!t.next)return report(t);
  const q=t.next,m=t.stats[t.phase];
  return `<div class="narrow">${crumb(t)}<article class="prompt">
   <div class="line">${tag(stages[t.phase]+' · '+kinds[q.kind],'good')}<small>${h(q.source)} · 第 ${m.count+1} 题</small></div>
   ${meter(m.count,m.total)}${viewQ(q)}
   ${t.phase==='later'?strip('延迟验证 · 本轮不提供提示。'):q.hint?strip('提示 · '+q.hint,'warn'):btn('hint','需要一点提示？','','link')}
   <p class="small">${q.options.length?'可按选项字母作答。':'按 Enter 提交。'}每次提交后保存，随时可以离开。</p></article></div>`;
}
function feedback(t){
  const a=t.history.find(a=>a.id===ui.attempt&&!a.void);
  if(!a)return report(t);
  const more=t.next&&t.phase===a.stage;
  return `<div class="narrow">${crumb(t)}<article class="prompt">
    ${tag(a.ok?'回答正确':'再想一想',a.ok?'good':'bad')} ${tag(a.help?'使用了提示':stages[a.stage])}
    <div class="word">${h(a.word)}</div><p class="miniSentence">${h(a.sentence)}</p>
    ${strip('你的答案 · '+a.given,a.ok?'good':'bad')}<p>正确答案　<b>${h(a.key)}</b></p>
    <p>${h(a.why)}</p><small>${h(a.feedback)}</small>
    <div class="line">${a.flagged?tag('已反馈给教师'):btn('flag','题目有疑问',a.id,'link')}
    ${primary(more?'play':'report',more?'下一题':'查看本轮结果',t.id)}</div>
  </article></div>`;
}
function report(t){
  const s=t.stats, valid=t.history.filter(a=>!a.void);
  const first=valid.filter(a=>a.stage==='first'), errors=first.filter(a=>!a.ok);
  const proven=a=>valid.some(v=>v.item===a.item&&v.stage==='later'&&v.kind===a.kind&&v.ok&&!v.help);
  const target=valid.find(a=>a.stage==='later'&&!a.ok)||errors.find(a=>!proven(a))||
    first.find(a=>a.help&&!proven(a))||first.find(a=>!proven(a))||errors[0]||first[0];
  function coaching(){
    if(t.flags.length)return strip('先核对学生反馈，再决定是否换题。争议处理前请暂缓判断。','warn');
    if(!target)return '<p>暂无作答证据。完成首轮后再安排讲评。</p>';
    const r=t.rows.find(r=>r.item===target.item);
    const re=valid.find(a=>a.item===r.item&&a.stage==='retry');
    const status=target.stage==='later'?'延迟验证仍错，先讲解，再换语境。':
      proven(target)?'已在新语境独立答对。下一步检查主动表达。':
      re?.ok?'当场已订正，仍待同题型独立验证。':
      target.help?'首轮使用了提示，需独立验证。':'目前证据有限，请在新语境中验证。';
    const activities={
      'charge|ask someone to pay':['They charge $2 to charge a phone here.','让学生分别用 ask for payment 和 put electricity into 替换两个 charge。哪两处线索能帮你分清词义？'],
      'maintain|keep at the same level':['The first runner sped up. The second kept the same pace.','请学生用 maintain 改写第二句，再解释为什么不适合用它描述第一位跑者的速度。'],
      'attention|careful listening or watching':['Kai paid close attention ___ how the goalkeeper moved.','请学生填介词，再把 how 从句换成一个名词短语，保留相同搭配。']
    };
    const [line,instruction]=activities[norm(r.word)+'|'+norm(r.meaning)]||[r.example,
      '先遮住目标词，让学生指出上下文线索。再用 '+r.phrase+' 写一句发生在不同地点的话。'];
    return '<p><b>'+h(r.word)+'</b> · '+h(status)+'</p><p class="miniSentence" lang="en">'+h(line)+'</p><p>'+h(instruction)+'</p>';
  }
  const row=a=>`<details class="${a.void?'voided':''}" ${(!a.ok||a.flagged)&&!a.void?'open':''}>
    <summary>${h(a.word)}　${tag(a.void?'已作废':a.ok?'正确':'错误',a.void?'':a.ok?'good':'bad')} ${tag(stages[a.stage])} ${a.help?tag('提示','warn'):''} ${a.flagged?tag('有争议','warn'):''}</summary>
    <div class="flow"><p class="small">${kinds[a.kind]} · ${time(a.at)} · v${a.version}</p>
    <p class="miniSentence">${sentence(a.question)}</p><p>作答　${h(a.given)}<br>答案　<b>${h(a.key)}</b></p>
    <p>${h(a.why)}</p>${a.feedback?strip(a.feedback,'warn'):''}
    ${a.flagged?strip('反馈 · '+(t.flags.find(e=>e.target===a.id)?.reason||''),'warn'):''}
    ${a.void?'':T?btn('replace','作废并换题',a.id,'danger'):a.flagged?'':btn('flag','题目有疑问',a.id,'link')}</div></details>`;
  const teacherName=titleFor(t);
  const stat=(m,label)=>metric(m.total?(m.count?m.right+'/'+m.count:'未参加'):'无题',label);
  return `${crumb(t)}<div class="grid"><div class="stack"><section class="box">
    <div class="line"><h2>${h(teacherName)} · ${T?'课堂讲评':'本轮结果'}</h2>${tag(phaseName(t.phase),'good')}</div>
    <div class="metrics">${stat(s.first,'首轮答对')+stat(s.retry,'即时重测')+stat(s.later,'延迟答对')}</div>
    <p class="stats-note">按已答题计分 · 首轮已答 ${s.first.count}/${s.first.total} · 独立答对 ${s.first.independent} · 提示 ${s.first.help} · 作废 ${t.voidCount}</p>
    ${t.phase==='waiting'?strip('下次无提示验证 · '+time(t.due)):''}
    ${t.phase==='later'?strip('延迟验证已到期 · 已参加 '+s.later.count+'/'+s.later.total,'warn'):''}
    ${t.missingRetry||t.missingLater?strip('待补题 · 重测 '+t.missingRetry+' 项，延迟验证 '+t.missingLater+' 项。未提供的题目不计分。','warn'):''}
    ${actionRow((t.next&&!T?primary('play',{first:'继续首轮',retry:'开始错词重测',later:'开始无提示验证'}[t.phase],t.id):'')+btn('refresh','刷新记录')+btn('home','回到课堂'))}
    </section>${card('答题证据',t.history.map(row).join('')||empty('尚未收到作答。'))}</div>
    <aside class="stack">${card('错词追踪',errors.map(a=>{
      const re=valid.find(x=>x.item===a.item&&x.stage==='retry'),late=valid.find(x=>x.item===a.item&&x.stage==='later');
      return `<div><b class="word">${h(a.word)}</b><p>${h(a.meaning)}</p><small>${re?(re.ok?'订正通过':'订正仍错'):'尚未订正'} · ${late?(late.ok?'延迟通过':'延迟仍错'):'待独立验证'}</small></div>`;
    }).join('')||empty(first.length?'首轮暂无错词。':'待首轮作答。'))}
    ${T?card('下节课建议',coaching()):card('复习方法','<p>先回忆原句，再换一个场景。没有提示时也能解释选择的理由，才是新的学习证据。</p>')}</aside></div>`;
}
function attempt(a){return task().history.find(e=>e.id===a&&!e.void)}
function showReplacement(target){
  const a=attempt(target),r=task().rows.find(r=>r.item===a.item);
  const replacement=a.word==='attention'&&a.kind==='collocation'?
    {kind:a.kind,text:'Please pay attention ___ the instructions before you begin.',options:['at','for','to'],key:'to',hint:'选择引出注意对象的介词。',why:'pay attention to 后接名词或动名词。'}:{kind:a.kind};
  modal('作废并换题',strip(a.stage==='first'?'将重置该义项的首轮及其后续轮次，保留历史并重新计算成绩。其他义项不变。':'仅作废此次变式，保留首轮和其他有效记录。学生需要完成替换题。','warn')+
    '<p>'+h(r.word)+' · '+h(r.meaning)+'</p>'+qEditor(replacement)+
    '<label class="actions"><input type="checkbox" id="checkReplacement">已核对替换题和答案，确认作废</label>',primary('replaceNow','确认换题',target));
}
async function handle(op,v){
  const d=ui.draft,t=task();
  const event={task:t?.id,revision:t?.revision};
  switch(op){
    case 'close':dialog.close();break;
    case 'pair':case 'day':{
      const res=await fetch('/__demo?'+(op==='day'?'day=1':'pair='+v),{method:'POST'});
      if(!res.ok)throw Error('演示环境不可用');
      if(op==='pair')signalChange();
      location.replace('/classroom?role='+role);break;
    }
    case 'refresh':await load();draw();notify('记录已刷新');break;
    case 'home':await load();go('home',null);break;
    case 'play':case 'report':go(op,v);break;
    case 'invite':
      modal('邀请 '+data.profiles.find(r=>r.id===v).name,input('对学生显示的教师名称','teacherlabel',local?'Ms. Lin':'',32)+
        '<p>学生只能看到你填写的教师名称。请私下发送邀请码并核实学生身份。</p>',primary('make','生成邀请码',v));break;
    case 'make':{
      const result=await call('invite',{label:$('teacherlabel').value,profile:v});
      modal('邀请已生成',`<p>有效至 ${time(result.expires)}。仅可使用一次，关闭后如需找回请撤销重建。</p><code id="code">${h(result.token)}</code>`,primary('copy','复制邀请码')+btn('close','完成'));
      await load();draw();break;
    }
    case 'copy':
      try{await navigator.clipboard.writeText($('code').textContent);notify('已复制')}
      catch{notify('请选中上方邀请码手动复制。')}break;
    case 'join':modal('关联教师',input('输入老师提供的一次性邀请码','token','',72),primary('inspect','核对教师'));break;
    case 'inspect':{
      const token=$('token').value;
      const seen=await call('inspect',{token});
      ui.invite={token,link:seen.link};
      modal('确认关联',`<h3>${h(seen.label)}</h3><p>请与老师确认名称。这位教师只能查看其布置的作业及你的作答。可以随时解除。</p>`,primary('accept','确认关联'));break;
    }
    case 'accept':await call('accept',{...ui.invite,confirm:true});ui.invite=null;await load();go('home');notify('关联成功');break;
    case 'unlink':modal('解除关联或撤销邀请',strip('双方将无法再访问本次关联的课堂任务。重新关联不会自动恢复共享。','warn'),btn('revoke','确认解除',v,'danger')+btn('close','取消'));break;
    case 'revoke':await call('revoke',{link:v});signalChange();await load();ui.draft=null;go('home');break;
    case 'fromPlan':{
      if(d&&(d.raw||d.rows.length))throw Error('已有备课草稿，请先完成草稿，或在新标签页中备课。');
      const rows=PathlessLessonPlanner.rows(data.tasks.filter(t=>t.link===selected()?.id));
      if(!rows.length||!selected())throw Error('暂无需要复讲的词义。');
      ui.draft={rows,title:'下节课 · 新语境复习',raw:'',parsed:'',link:selected().id,request:rid()};
      go('draft');notify('已提取薄弱义项，请为每条编写新题并核对。');break;
    }
    case 'new':
      if(!d)ui.draft={rows:[],title:'期末词汇复习',raw:'',link:selected()?.state==='active'?selected().id:''};
      go('draft');break;
    case 'sample':$('drafttext').value=d.raw=sample;parseDraft();break;
    case 'addBank':{
      if(d.raw && d.raw!==d.parsed)throw Error('请先提取当前材料，避免丢失改动。');
      if(d.rows.length>=30)throw Error('一次最多 30 条，请另建作业。');
      const r=JSON.parse(JSON.stringify(data.bank[v]));
      const known=d.rows.find(o=>norm(o.word)===norm(r.word)&&norm(o.meaning)===norm(r.meaning));
      if(known){
        if(!known.excluded)throw Error('该义项已在清单中。');
        known.excluded=false;known.confirmed=false;
      }else d.rows.push({...r,confirmed:false,line:0});
      d.parsed=d.raw;d.request=rid();draw();notify('已加入核对清单 · '+r.word);break;
    }
    case 'upload':$('csvfile').click();break;
    case 'parse':parseDraft();break;
    case 'edit':editRow(Number(v));break;
    case 'useBank':{
      const r=d.rows[v], match=data.bank.find(c=>norm(c.word)===norm(r.word));
      if(match)editRow(Number(v),{...r,...JSON.parse(JSON.stringify(match))});
      break;
    }
    case 'saveRow': readRow(Number(v));dialog.close();draw();break;
    case 'exclude':d.rows[v].excluded=!d.rows[v].excluded;d.rows[v].confirmed=false;draw();break;
    case 'confirmRow':d.rows[v].confirmed=!d.rows[v].confirmed;draw();break;
    case 'confirmAll':d.rows.forEach(r=>r.confirmed=!r.excluded&&!issues(r,d.rows).length);draw();break;
    case 'preview':preview();break;
    case 'assign':{
      if(!$('reviewed').checked)throw Error('请先核对题目并勾选确认。');
      if(!activeLinks().some(l=>l.id===d.link))throw Error('请返回选择已关联学生。');
      const result=await call('assign',{rows:d.rows.filter(r=>!r.excluded),title:d.title,link:d.link,requestId:d.request});
      ui.selected=data.links.find(l=>l.id===d.link)?.profile;ui.draft=null;dialog.close();await load();go('report',result.id);notify('作业已布置');break;
    }
    case 'hint':case 'answer':{
      const q=t.next;
      const given=op==='answer'?(q.options.length?q.options[Number(v)]:$('given').value.trim()):undefined;
      if(op==='answer'&&!given)throw Error('请先填写答案。');
      const marker=t.id+':'+t.revision+':'+op+':'+given;
      if(ui.sub?.marker!==marker)ui.sub={marker,id:rid()};
      const requestId=ui.sub.id;
      await call(op,{...event,item:q.item,stage:q.stage,given,requestId});
      await load();go(op==='hint'?'play':'feedback',t.id,requestId);break;
    }
    case 'flag':modal('反馈题目疑点',input('哪里有疑问？','reason','',240,'textarea'),primary('sendFlag','提交给老师',v));break;
    case 'sendFlag':await call('flag',{...event,target:v,reason:$('reason').value});dialog.close();await load();draw();notify('已反馈');break;
    case 'replace':showReplacement(v);break;
    case 'replaceNow':{
      const replacement=readQ(),a=attempt(v),msg=checkQ(replacement,a.word);
      if(msg)throw Error(msg);
      await call('replace',{...event,target:v,replacement,confirm:$('checkReplacement').checked});
      dialog.close();await load();draw();notify('已更新成绩并安排换题');break;
    }
  }
}
async function run(op,v){
  if(busy||locked)return;
  busy=true;app.setAttribute('aria-busy','true');
  try{await handle(op,v)}
  catch(err){
    if([404,409,410].includes(err.code)&&!locked){
      dialog.close();
      try{await load();draw()}catch{lock()}
    }
    notify(err.code?err.message:err.name==='TypeError'||err.name==='TimeoutError'?'操作未确认。请检查网络后重试或刷新记录。':err.message);
    if(!err.code&&err.name==='TypeError')console.error(err);
  }finally{busy=false;app.removeAttribute('aria-busy')}
}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-do]');if(b)run(b.dataset.do,b.dataset.value);
});
document.addEventListener('submit',e=>{if(e.target.id==='answerform'){e.preventDefault();run('answer')}});
document.addEventListener('input',e=>{
  if(ui.page!=='draft')return;
  if(e.target.id==='drafttext')ui.draft.raw=e.target.value;
  if(e.target.id==='title')ui.draft.title=e.target.value;
});
document.addEventListener('change',async e=>{
  if(e.target.id==='pick'){ui.selected=e.target.value;draw()}
  if(e.target.id==='recipient')ui.draft.link=e.target.value;
  if(e.target.id==='csvfile'){
    const f=e.target.files[0];if(!f)return;
    if(f.size>150000){notify('文件过大，请按 30 条分批导入。');return}
    try{const text=await f.text();if($('drafttext'))$('drafttext').value=ui.draft.raw=text}
    catch{notify('读取失败，请直接粘贴 UTF-8 文本。')}
  }
});
document.addEventListener('keydown',e=>{
  if(e.repeat||e.altKey||e.metaKey||e.ctrlKey||dialog.open||e.target.matches('input,textarea,select,button'))return;
  if(ui.page==='play'&&/^[a-d]$/i.test(e.key)){
    const b=app.querySelectorAll('.answers button')['abcd'.indexOf(e.key.toLowerCase())];
    if(b){e.preventDefault();b.click()}
  }
});
async function start(){
  if(!account){app.innerHTML=card('登录后使用课堂作业',`<p>未登录时仍可自主学习。</p><a class="button primary" href="${route}">前往账号设置</a>`);return}
  try{
    await load();
    const [page,tid,aid]=location.hash.slice(1).split('/');
    go(['play','report','feedback'].includes(page)?page:'home',tid,aid);
  }catch(err){if(!locked)app.innerHTML=card('暂时无法载入课堂',strip(err.message,'warn')+btn('refresh','重试'))}
}
async function sync(){
  if(!account||busy||locked||document.hidden)return;
  busy=true;
  const fingerprint=()=>JSON.stringify([data.profiles,data.links,data.tasks.map(t=>[t.id,t.revision,t.phase])]);
  const old=fingerprint();
  const before=task()?.revision,phase=task()?.phase,links=data.links.map(l=>l.id+l.state).join(),oldTask=ui.task;
  try{
    await load();
    if(locked)return;
    const changed=links!==data.links.map(l=>l.id+l.state).join();
    if(changed||oldTask&&(!task()||before!==task().revision||phase!==task().phase)){
      dialog.close();if(ui.draft&&changed)ui.draft.link='';draw();
    }else if(ui.page==='home'&&!dialog.open&&old!==fingerprint())draw();
    app.style.visibility='';dialog.style.visibility='';
  }catch{if(!locked&&(app.style.visibility==='hidden'||Date.now()-lastCheck>30000))lock()}
  finally{busy=false}
}
// Only a notification crosses tabs. Never store identities, drafts or answers here.
function signalChange(){try{localStorage.setItem('pl-classroom-refresh',rid())}catch{}}
window.addEventListener('storage',e=>{
  if(e.key!=='pl-classroom-refresh'||locked||!account)return;
  if(busy){lock();return}
  app.style.visibility=dialog.style.visibility='hidden';
  sync();
});
document.addEventListener('visibilitychange',()=>{
  if(!account||locked)return;
  if(document.hidden){app.style.visibility='hidden';dialog.style.visibility='hidden';$('toast').hidden=true}
  else if(busy){app.style.visibility='';dialog.style.visibility=''}else sync();
});
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
setInterval(sync,15000);
start();
})();

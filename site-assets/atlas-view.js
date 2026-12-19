(() => {
'use strict';
const A=window.PathlessAtlas;
if(!A)return;
const format=n=>Number(n).toLocaleString('en-US');
const columns=A.bands.map((_,i)=>A.rows.filter(r=>r.band===i+1).length);
const explanations=[
  '找出限定词义的动作或结果，再把英文释义代回句子。',
  '先确定空格的词性，再检查这个词能否同时符合句意和英文提示。',
  '不看选项写完整单词，再检查不发音的字母和双写。',
  '原场景里的用法能否放进这句新话里？注意动作的对象。',
  '把空格前后的几个词连起来读，记住它们怎样搭配。'
];
function render({state,btn,html,active}){
  const m=A.model(state),s=A.summary(state,Date.now()),due=s.windows[0];
  const sample=m.skills.map((a,i)=>({i,n:a[1],err:a[1]-a[0],rate:(a[1]-a[0]+1)/(a[1]+3)}))
    .filter(x=>x.n>=3&&x.err>0).sort((a,b)=>b.rate-a.rate)[0];
  const line=active?'还有一轮没有完成。先接着答，再开始下一轮。':
    due?'先复习到期词，再根据表现补入新词。':
    sample?'独立作答中，「'+A.labels[sample.i]+'」还可以提高。'+explanations[sample.i]:
    s.count?'每次只练一小组，下一轮会参考你的独立作答。':'从精选语境开始。读句子、辨词义，再试着不看选项写出这个词。';
  const band=A.bands[Math.round(A.target(m,state))-1],latest=m.events[0];
  const main=active?'继续上次练习':due?'开始复习':'开始训练';
  const ratio=(n,d)=>d?n+' / '+d:'尚未练习';
  const toggle=(id,val,current,label)=>`<button type="button" data-trail="${id}" data-val="${val}" aria-pressed="${String(current)===String(val)}">${label}</button>`;
  const totals=m.skills.reduce((t,a)=>[t[0]+a[0],t[1]+a[1],t[2]+a[2],t[3]+(a[6]||0),t[4]+a[5]],[0,0,0,0,0]);
  const held=Object.keys(m.held||{}).filter(w=>A.index.has(w));
  return `<div class="a4">
    <div class="tr-line"><div class="tr-kicker">PATHLESS　/　VOCABULARY</div>${window.PathlessPathView?btn('path','分层训练','','tr-link'):''}${btn('browse','浏览全部词头','atlas','tr-link')}</div>
    <div class="a4-banner">
      <div class="a4-eyebrow">${format(s.total)} 个英文词头　·　原创语境练习</div>
      <h2>${active?'继续上一轮':due?'有 '+due+' 个词到期':'今天练 '+m.goal+' 个词'}</h2>
      <p>${line}</p>
      <div class="tr-actions">${btn('start',main,active?'':'atlas','tr-btn')}${btn('lists','用自己的词表','','tr-link')}</div>
    </div>
    <div class="a4-grid">${[[s.count,'练过的词'],[s.weak,'需巩固'],[s.pass,'延迟答对'],[s.verified,'新句通过']].map(([n,t])=>`<div><strong>${format(n)}</strong>${t}</div>`).join('')}</div>
    ${!active&&s.weak?`<div class="tr-actions">${btn('start','薄弱词专项 · '+s.weak,'repair','tr-btn tr-pale')}
      <span class="tr-note">提前练习保留原复习日期</span></div>`:''}
    <section><div class="tr-line"><h3>下一轮</h3><span>${m.mode==='auto'?'当前建议 · '+band:'优先选词 · '+A.bands[m.mode-1]}</span></div>
      <div class="a4-setting"><b>新词难度</b><div role="group" aria-label="新词难度">${['自动',...A.bands].map((t,i)=>toggle('mode',i||'auto',m.mode,t)).join('')}</div></div>
      <div class="a4-setting"><b>一轮词数</b><div role="group" aria-label="一轮词数">${[5,10,15].map(n=>toggle('goal',n,m.goal,n+' 词')).join('')}</div></div>
      <p class="tr-note">到期优先，难度仅影响新词。答错或看过提示的词会换题型再练。调整设置不会中断进行中的练习。</p>
    </section>
    <section><div class="tr-line"><h3>按难度选词</h3><span>四档为起始分组，不对应考试等级</span></div>
       <div class="a4-levels">${columns.map((n,i)=>`<button type="button" data-trail="browse" data-val="band:${i+1}"><span>0${i+1}　${A.bands[i]}</span>
         <small>已练 ${s.levels[i]} / ${format(n)}</small><progress max="${n||1}" value="${s.levels[i]}" aria-label="${A.bands[i]}练习覆盖"></progress></button>`).join('')}</div>
       <div class="tr-actions">${A.pack.focus?btn('browse','搭配专项 · '+format(A.pack.focus),'focus','tr-btn tr-pale'):''}
       ${A.pack.notes?btn('browse','线索精讲 · '+format(A.pack.notes),'notes','tr-btn tr-pale'):''}</div>
    </section>
    <section><div class="tr-line"><h3>独立作答</h3><span>${totals[1]?'共 '+totals[1]+' 次':'等待首次作答'}</span></div>
      <p class="tr-note">答对 ${ratio(totals[0],totals[1])}　·　到期独立答对 ${ratio(totals[3],totals[4])}　·　辅助 ${totals[2]} 次</p>
      ${m.skills.map(([ok,n,help,retry,correct],i)=>`<details class="a4-skill">
       <summary><b>${A.labels[i]}</b><progress max="${n||1}" value="${ok}" aria-label="${A.labels[i]}独立答对"></progress><span>${ratio(ok,n)}　＋</span></summary>
       <p>辅助 ${help} 次　·　变式订正 ${ratio(correct,retry)}</p><p>${explanations[i]}</p></details>`).join('')}
      <p class="tr-note">这里只统计进阶词库。辅助、订正和提前练习均不增加独立成绩。新句通过要求间隔至少一天、未见该句且独立拼写正确。</p>
      ${latest&&!active?btn('journal','全站语境训练的错题与进度','','tr-link'):''}
    </section>
    <section><div class="tr-line"><h3>复习安排</h3><span>按预计到期时间统计</span></div>
      <div class="a4-windows">${s.windows.map((n,i)=>`<div><b>${n}</b><div><i style="height:${Math.round(n/Math.max(1,...s.windows)*100)}%"></i></div><small>${['已到期','24 小时内','1 至 3 天','3 至 7 天','7 天后'][i]}</small></div>`).join('')}</div>
      <details><summary>为什么这样排期？</summary><p>每个词先安排次日复习。间隔越长仍能答对，下次越晚出现。遗忘、猜测或提示会缩短间隔，仍有薄弱点时优先复习。</p>
      <p>新词推荐参考个人独立作答和题型。难度起点与遗忘曲线使用预设参数，未用大规模学生数据校准。时间取设备时钟。</p></details>
    </section>
    ${held.length?`<section><h3>待核对 · ${held.length}</h3><p>以下词已暂停出题，仅在当前学习空间标记。</p>
      ${held.map(w=>`<div class="tr-line"><b>${html(w)}</b>${btn('release','恢复练习',w,'tr-link')}</div>`).join('')}</section>`:''}
    <div class="tr-actions">${btn('start',active?'接着答':'按此计划练习',active?'':'atlas','tr-btn')}${btn('choose','返回词义库','','tr-link')}</div>
  </div>`;
}
function feedback(r,q,result,html){
  const peer=q.peers&&result.given>0?A.rows[q.peers[result.given-1]]:null;
  const compare=peer?`<p class="tr-trap">你选的是 <b lang="en">${html(peer.word)}</b>（${html(peer.zh)}）。<br><span lang="en">${html(peer.def)}</span><br>${html(peer.example)}</p>`:'';
  const meaning=q.type==='context'?'':`<p lang="en">${html(r.def)}</p>`;
  const spelling=!result.correct&&!q.options.length&&!result.unknown&&typeof result.given==='string'?spell(r.word,result.given,html):'';
  return `${q.detail?'<p>'+html(q.detail)+'</p>':''}${meaning}${compare}${spelling}${result.span?`<p class="a4-next">${result.independent?result.correct?'独立答对':'安排巩固':'本题计为辅助'} · 约 ${hours(result.span)}后复习</p>`:''}`;
}
function hours(h){return h%24===0?h/24+' 天':h<48?h+' 小时':(h/24).toFixed(1)+' 天'}
function spell(word,input,html){
  let i=0;const other=input.trim().toLowerCase();
  while(i<word.length&&word[i]===other[i])i++;
  const code=word.length===i?'词尾多了字母':'从第 '+(i+1)+' 个字母开始检查';
  return `<p class="tr-trap">${code}　<b lang="en">${html(word.slice(0,i))}<mark>${html(word.slice(i)||'✓')}</mark></b></p>`;
}
function decision(row,s,a){
  if(a.mode==='due')return '距上次计分已达到复习间隔。'+(row.questions[a.qi].fresh?'这句话之前没出现过，用来检查能否在新语境里写对。':'优先核对未通过的能力，再练新题型。');
  if(a.mode==='retry')return '这个词答错过或使用过帮助。本次变式订正单独记录。';
  if(a.mode==='warmup')return '还没到期，提前练习不会改变下次复习时间。';
  return '这是「'+A.bands[row.band-1]+'」组的新词。后续题型和难度会参考独立表现。';
}
window.PathlessAtlasView={render,feedback,decision};
})();

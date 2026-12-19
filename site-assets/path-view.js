(()=>{
'use strict';
const W=window,D=W.PathlessDepth,A=W.PathlessAtlas,M=W.PathlessMemory;
if(!D)return;
const row=k=>D.index.get(k)||(k?.startsWith('a:')?A.index.get(k.slice(2)):null);
const fmt=n=>n.toLocaleString('en-US');
const ratio=(a,n)=>n?a+' / '+n:'暂无记录';
const examples=[
 'It was too dark to read, so I switched on the light.',
 'Travel light if you want to fit everything in one small bag.',
 'The archival material sheds new light on the origins of the dispute.'
];
const art=`<svg class="dv-art" viewBox="0 0 160 150" aria-hidden="true" fill="none">
 <circle cx="83" cy="78" r="70" stroke="#a6cfc1" stroke-dasharray="2 7"/>
 <path d="M17 106Q85 97 85 19M31 123Q100 119 145 49" stroke="#87d1bb" stroke-width="1.4"/>
 <g transform="rotate(-17 80 80)"><rect x="36" y="33" width="81" height="94" rx="9" fill="#73bda7"/></g>
 <g transform="rotate(11 92 75)"><rect x="49" y="24" width="84" height="96" rx="9" fill="#fffbef"/>
 <path d="M61 39h23M61 104h52" stroke="#86b6a7" stroke-width="2.5" stroke-linecap="round"/>
 <text x="59" y="90" font-family="Georgia,serif" font-size="55" font-style="italic" fill="#194b49">Aa</text></g>
 <path d="M25 16Q27 34 43 34Q27 35 25 52Q24 35 7 34Q24 33 25 16M141 95Q142 106 153 107Q142 108 141 119Q140 108 129 107Q140 106 141 95" fill="#f7ce79"/></svg>`;
function render({state:st,btn,html,active}){
  const p=D.settings(st),m=M.profile(st),level=D.stage(st),stage=D.stages[level];
  const now=Date.now(),stats=Object.entries(st.stats).filter(([k])=>row(k)&&(k.startsWith('a:')||k.startsWith('d:'))&&!D.hidden(st,k));
  const studied=stats.filter(([k])=>k.startsWith('d:'));
  const due=stats.filter(([k,s])=>s.due<=now&&!(st.exposed[k]>now)).length;
  const weak=stats.filter(([,s])=>s.weak).length;
  const verified=studied.filter(([,s])=>s.transfer).length;
  const mastered=studied.filter(([,s])=>s.delay).length;
  const held=Object.keys(p.hidden).map(row).filter(Boolean);
  const size=A.model(st).goal;
  const mistakes=m.pairs.filter(e=>row(e.key));
  const unresolved=mistakes.filter(e=>!e.cleared);
  const btns=(id,n,label,current)=>`<button type="button" data-trail="${id}" data-val="${n}" aria-pressed="${current===n}"${active?' disabled':''}>${label}</button>`;
  const memory=`<section><div class="tr-line"><h3>我的复习间隔</h3><span>${m.all[0]} 次延迟独答</span></div>
    <p>${m.all[0]<4?'再完成 '+(4-m.all[0])+' 次间隔至少一天的到期独答，就能开始调整个人间隔。':'到期独立答对 '+ratio(m.all[1],m.all[0])+'。比预期记得牢，后续间隔会拉长。忘得快，就提前复习。'}</p>
    <div class="dv-rates">${M.names.map((name,k)=>`<div>${name}<b>${m.all[0]<4?'收集中':M.factor(m,k).toFixed(2)+'×'}</b><small>${m.by[k][0]} 次观测</small></div>`).join('')}</div>
    <details><summary>间隔是怎么算的？</summary>
    <p>只参考进阶词库与多义词训练的到期独答，排除猜测、提示、提前练习和当场订正。以预计还能记住 85% 为目标，按你的表现调整每个词义原本的复习间隔。样本少的题型更多参考个人总体表现。首次复习最早在一天后。</p>
    ${m.recent.length?`<p>最近 ${m.recent.length} 次独答，答前平均预测 ${Math.round(m.recent.reduce((n,r)=>n+r[3],0)/m.recent.length)}%，实际答对 ${Math.round(m.recent.reduce((n,r)=>n+r[2],0)*100/m.recent.length)}%。样本少时波动较大。</p>`:''}
    </details></section>`;
  return `<div class="dv">
   <div class="tr-line"><div class="tr-kicker">PATHLESS　/　分层训练</div>${btn('atlas','进阶词库 · '+fmt(A.rows.length),'','tr-link')}</div>
   <div class="dv-switch" role="group" aria-label="学习阶段">${D.stages.map((s,i)=>btns('route',i,s.title,level)).join('')}</div>
   <div class="dv-hero">${art}<div class="tr-kicker">${stage.name}　/　${fmt(D.families.size)} 个多义词</div>
   <h2>${active?'继续这一轮':'熟悉的词，新的意思'}</h2>
   <p>${active?'完成这轮后就能切换学习阶段。':stage.note}</p>
   <div class="tr-actions">${btn('start',active?'继续上次练习':'开始一词多义',active?'':'depth','tr-btn tr-light')}${!active?btn('families','浏览义项','','tr-link'):''}</div></div>
   <p class="dv-sample" lang="en"><small>例句 · ${stage.title}</small><span>${examples[level].replace('light','<b>light</b>')}</span></p>
   ${active?'':`<div class="tr-line"><span>每轮词数</span><div class="dv-switch dv-size" role="group" aria-label="每轮词数">${[5,10,15].map(n=>btns('goal',n,n,size)).join('')}</div></div>
   <div class="tr-actions">${W.PathlessStudyPack?.focusCount?btn('start','熟词僻义专项 · '+fmt(W.PathlessStudyPack.focusCount)+' 词','focus6','tr-btn tr-pale'):''}${due?btn('start','先复习到期项 · '+due,'due5','tr-btn'):''}${weak?btn('start','巩固易错项 · '+weak,'confusions','tr-btn tr-pale'):''}${btn('start','综合练习 · '+fmt(A.rows.length)+' 词','atlas','tr-link')}</div>`}
   <p class="tr-note">阶段决定首选义项、例句难度和综合练习的起点。切换后保留每个义项的进度。分层供选练参考，不代表官方考纲。</p>
   <section><div class="tr-line"><h3>义项进度</h3><span>${stage.title}已练 ${p.goals[level]} 次</span></div>
     <div class="dv-rates">${[[new Set(studied.map(([k])=>row(k).word)).size,'已练多义词'],[studied.length,'已练义项'],[mastered,'延迟答对'],[verified,'新句通过']].map(([n,t])=>`<div>${t}<b>${n}</b></div>`).join('')}</div>
     <details><summary>分题型查看独立成绩</summary>${p.skills.map(([ok,n,h,re,right],i)=>`<p>${['读句选义','读义选句','陌生语境'][i]}　${ratio(ok,n)}　·　辅助 ${h} 次　·　订正 ${ratio(right,re)}</p>`).join('')}
     <p>点选线索与标注重合　${ratio(...p.evidence)}。这项指标仅供回顾，不计分。</p></details>
   </section>
   <section><div class="tr-line"><h3>容易混在哪里</h3><span>${unresolved.length} 组待复核</span></div>
   ${active?'<p>完成本轮后可查看具体选项。</p>':mistakes.length?[...unresolved,...mistakes.filter(e=>e.cleared)].slice(0,6).map(e=>{
     const r=row(e.key),other=row(e.foil),title=e.tag==='usage'?e.foil:other?other.depth?other.zh:other.word:'';
     return `<details data-sense="${html(r.key)}" data-foil="${html(other?.key||'')}"><summary><strong>${html(r.word)}</strong>　${M.label(e.tag)} · ${e.n} 次 · ${e.cleared?'已复核':'待复核'}</summary>
       <p>${html(r.zh)} · ${html(r.phrase||r.def)}${title?'　/　曾选 '+html(title):''}${e.assisted?'（含帮助）':''}</p>
       ${r.depth&&other?.depth&&!D.hidden(st,r.key)?btn('pair5','对照这两个意思 · 不计分',m.pairs.indexOf(e),'tr-link'):''}</details>`;
   }).join(''):'<p>做错时会记录你选了哪个意思，下一次专门对照容易混淆的用法。</p>'}
   <p class="tr-note">保留最近 64 组作答记录。分类来自实际选项，具体原因由你判断。订正后还要等到期再独立验证。</p>
   ${!active&&stats.length?btn('journal','查看错题与进度','','tr-link'):''}</section>
   ${memory}
   ${held.length?'<section><h3>已暂停的义项</h3>'+held.map(r=>btn('release5','恢复 '+html(r.word+' · '+r.zh),r.key,'tr-link')).join(' ')+'</section>':''}
   </div>`;
}
function catalog({state:st,html,btn},term='',offset=0){
  const level=D.stage(st),t=term.trim().toLowerCase(),map=D.families;
  const focus=t==='熟词僻义';
  const matches=[...map.keys()].filter(w=>focus?map.get(w).some(r=>r.focus6):w.includes(t)||map.get(w).some(r=>r.zh.includes(t)||r.phrase.toLowerCase().includes(t)));
  matches.sort((x,y)=>Number(y===t)-Number(x===t)||x.localeCompare(y));
  const shown=matches.slice(offset,offset+32);
  const pages=matches.length>32?`<div class="tr-line dv-pages">${offset?btn('dv-page','上一页',offset-32,'tr-link'):''}<span>${offset+1} 至 ${offset+shown.length} / ${matches.length}</span>${offset+32<matches.length?btn('dv-page','下一页',offset+32,'tr-link'):''}</div>`:'';
  return `<p class="tr-note">${matches.length} 个词 · 展开后 30 分钟内按辅助练习记录。</p>`+pages+shown.map(w=>{
    const group=map.get(w);
    return `<div class="dv-group"><details data-family="${html(w)}"><summary><strong lang="en">${html(w)}</strong>　${group.filter(r=>st.stats[r.key]?.delay).length} / ${group.length} 延迟答对</summary>
      ${group.map(r=>`<div class="dv-item"><b>${r.slot+1}　${html(r.zh)}　·　${html(r.pos)}${r.focus6?'　<span class="dv-focus">熟词僻义</span>':''}</b>
      <p lang="en">${html(r.def)} · ${html(r.phrase)}</p><p lang="en">${sentence(r.questions[level],{},html,true)}</p>
      <small>${html(r.guide)} · ${W.PathlessTrailEngine.stage(st.stats[r.key])}</small></div>`).join('')}</details>
      ${group.some(r=>!D.hidden(st,r.key))?btn('start','练一个义项','family:'+w,'tr-link'):''}</div>`;
  }).join('')+pages;
}
function families({state:st,html,btn}){
  return `<div class="dv"><div class="tr-line"><h2>${D.stages[D.stage(st)].title} · 多义词</h2>${btn('path','返回分层训练','','tr-link')}</div>
    <div class="tr-actions">${btn('dv-filter','全部多义词','','tr-link')}${W.PathlessStudyPack?.focusCount?btn('dv-filter','熟词僻义 · '+W.PathlessStudyPack.focusCount,'熟词僻义','tr-link'):''}</div>
    <input id="dv-query" type="search" placeholder="查找单词、搭配或中文意思" aria-label="查找多义词" autocomplete="off">
    <div id="dv-catalog">${catalog({state:st,html,btn})}</div></div>`;
}
function sentence(q,a,html,done){
  if(!q.clue)return html(q.text);
  if(done){
    const start=q.text.indexOf('{')<q.offset?q.offset+2:q.offset;
    return (html(q.text.slice(0,start))+'<span class="tr-clue">'+html(q.clue)+'</span>'+html(q.text.slice(start+q.clue.length))).replace(/\{([^{}]+)\}/g,'<mark>$1</mark>');
  }
  return q.text.replace(/\{[^{}]+\}|[a-zA-Z]+(?:['’\-][a-zA-Z]+)*|[^a-zA-Z{]+/g,(word,offset)=>
    word[0]==='{'?'<mark>'+html(word.slice(1,-1))+'</mark>':/^[A-Za-z]/.test(word)?
      `<button type="button" data-trail="cue5" data-val="${offset}" aria-pressed="${a.evidence===offset}" class="dv-cue">${html(word)}</button>`:html(word));
}
function feedback(r,q,a,html){
  const other=row(a.foil);
  let extra='';
  if(r.depth&&q.type==='contrast')extra='<p>判断依据 · '+html(r.samples[q.level].clue)+'</p>';
  if(a.cueHit!==undefined)extra+='<p>'+(a.cueHit?'你标的词就在关键线索里。':'也可以看看标出的「'+html(q.clue)+'」，比较两处线索。')+'</p>';
  if(a.trap){
    const sample=other?.depth?other.samples[q.level===3?(a.stage??0):q.level]:null;
    const note=sample?`<p>你选的是「${html(other.zh)}」，常见搭配是 <b lang="en">${html(other.phrase)}</b>。</p>
      <p lang="en">${sentence(other.questions[q.level===3?(a.stage??0):q.level],{},html,true)}</p>`:a.trap==='near'?'<p>两个单词的拼写很接近。先核对不同的字母，再比较词义。</p>':a.trap==='usage'?'<p>把正确选项和前后的词连读，再放回整句话里。</p>':a.trap==='spelling'?'<p>按读音拆成几段，再核对缺漏或顺序不同的字母。</p>':
      a.trap==='blank'?'<p>下次先找动作对象，再看这个词在句中作什么成分。</p>':'';
    extra+=`<div class="dv-compare"><b>${M.label(a.trap)}</b>${note}</div>`;
  }
  if(a.span&&r.depth)extra+=`<p class="dv-when">${a.expected!=null?'答前估计 '+a.expected+'%　·　':''}${a.scale!==100?'间隔系数 '+(a.scale/100).toFixed(2)+'×　·　':''}${a.span>=48?'约 '+(a.span/24).toFixed(1)+' 天':a.span+' 小时'}后复习</p>`;
  return extra;
}
W.PathlessPathView={render,catalog,families,sentence,feedback};
})();

// Same first screen on the public landing page and in both workspaces.
// This miniature is a self-contained, unscored example. No learner data.
(() => {
  'use strict';
  const hero=document.querySelector('#home .hero');
  if(!hero)return;
  hero.classList.add('tr-landing');
  const h=hero.querySelector('h1'),p=hero.querySelector('.entry-copy p');
  if(h)h.innerHTML='读懂一句话，<br>再换个场景试试。';
  if(p)p.textContent='从语境里学词，从原文中找证据。老师可以根据作业里的错因，安排下一节课。';
  const links=hero.querySelectorAll('.entry-card');
  if(links[0])links[0].querySelector('p').textContent='开始一轮词汇练习，或用双篇精读检验理解。';
  if(links[1])links[1].querySelector('p').textContent='关联学生、准备作业、查看错词和下节课建议。';
  const metrics=hero.querySelector('.entry-metrics');
  if(metrics){
    // Count raw topic entries here. Some of them are filtered from adaptive practice.
    const topics=window.PathlessTopicGroups||[];
    const atlas=window.PathlessAtlas;
    const n=(atlas?.rows.length||topics.reduce((sum,g)=>sum+g.words.length,0)).toLocaleString('en-US');
    metrics.innerHTML=`<span><b>${topics.length}</b> 词汇主题</span><span><b>${n}</b> ${atlas?'进阶词头':'主题词条'}</span><span><b>6</b> 篇分级短文</span>`;
  }
  const j=hero.querySelector('#demoJump');
  if(j){
    j.classList.add('secondary');
    if(window.PathlessDepth)j.insertAdjacentHTML('beforebegin','<a class="btn tr-now" href="/?role=student&studio=path">分层训练</a>');
    else if(window.PathlessAtlas)j.insertAdjacentHTML('beforebegin','<a class="btn tr-now" href="/?role=student&studio=atlas">词汇进阶</a>');
    j.insertAdjacentHTML('beforebegin','<a class="btn tr-now" href="/?role=student&studio=words">体验 5 词挑战</a>');
    j.textContent='观看导览';
  }
  const trials=[
    {
      scene:'On the pitch',icon:'2 : 2',
      line:'The final whistle blew with both teams on two goals. The match ended in a {draw}.',
      clue:'both teams on two goals',
      choices:['a narrow win','a game with no winner','a goal in the last minute'],key:1,
      why:'终场时两队各进两球，比分相同。end in a draw 表示以平局结束。',
      traps:['哪怕只赢一球，也得有一方进球更多。','','final whistle 说明比赛结束了，进球时间并没有交代。']
    },
    {
      scene:'At the museum',icon:'× 3',
      line:'The tiny museum hopes its new dinosaur exhibit will {draw} visitors. It wants three times as many people through the doors this summer.',
      clue:'three times as many people',
      choices:['attract more people','sketch the guests','count the people inside'],key:0,
      why:'博物馆希望暑期客流增至三倍。新展览的作用是吸引人来参观。draw a crowd 也用这个意思。',
      traps:['','画一幅肖像时可以说 draw a visitor。这里让游客前来的是恐龙展。','统计人数可以验证效果，但新展览本身不会负责计数。']
    },
    {
      scene:'In the lab',icon:'A / B',
      line:'Only one plant grew faster. Before we {draw} a conclusion about the new soil, we need to repeat the test.',
      clue:'repeat the test',
      choices:['make a diagram','choose new materials','reach a judgment'],key:2,
      why:'只观察到一株植物长得更快，还需要重复实验。draw a conclusion 指根据证据得出结论。',
      traps:['画图可以说 draw a diagram，这里 draw 后面的名词是 conclusion。','研究对象已经确定，接下来要判断新土壤是否有效。','']
    }
  ];
  const section=document.createElement('section');
  section.className='tr-puzzle';section.setAttribute('aria-label','一词三境体验');
  hero.after(section);
  let step=0,pick=null,points=0;
  const render=(focus=false)=>{
    const q=trials[step],done=pick!==null,last=step===trials.length-1;
    const line=q.line.replace('{draw}','<mark>draw</mark>').replace(q.clue,done?`<u>${q.clue}</u>`:q.clue);
    const letters='ABC';
    const feedback=done?`<div class="tr-sample-feedback" role="status" tabindex="-1">
      <small>${pick===q.key?'答对了':'再看看画线的线索'}</small>
      <h3 lang="en">${letters[q.key]}　${q.choices[q.key]}</h3>
      <p>${q.why}</p>${pick!==q.key?`<p>${q.traps[pick]}</p>`:''}
      ${last?`<div class="tr-sample-end"><b>${points} / 3</b><button type="button" data-draw="again">再试一次</button><a href="/?role=student&studio=read">进入双篇精读 →</a></div>`:
      '<button type="button" data-draw="next">换个场景 →</button>'}</div>`:'';
    section.innerHTML=`<div class="tr-sample-text">
      <div class="tr-sample-brow"><span>一词三境　0${step+1} / 03</span><span>${q.scene}　${q.icon}</span></div>
      <p lang="en">${line}</p><small>首页体验 · 不计入学习记录</small></div>
      <div class="tr-sample-quiz">${done?feedback:`<h2 tabindex="-1">这里的 draw 是什么意思？</h2>
        ${q.choices.map((value,i)=>`<button type="button" data-draw="${i}" lang="en"><b>${letters[i]}</b>${value}</button>`).join('')}`}</div>`;
    if(focus){
      const target=section.querySelector('[tabindex]');
      target.focus({preventScroll:true});
      const bounds=section.getBoundingClientRect();
      if(bounds.top<82||bounds.bottom>window.innerHeight)section.scrollIntoView({block:'start'});
    }
  };
  section.addEventListener('click',e=>{
    const button=e.target.closest('[data-draw]');
    if(!button||!section.contains(button))return;
    const id=button.dataset.draw;
    if(id==='next'&&pick!==null&&step<trials.length-1){step++;pick=null}
    else if(id==='again'&&step===trials.length-1){step=0;points=0;pick=null}
    else if(pick===null&&/^[0-2]$/.test(id)){
      pick=Number(id);if(pick===trials[step].key)points++;
    }else return;
    render(true);
  });
  render();
})();

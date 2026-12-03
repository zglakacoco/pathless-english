// UI refresh helpers: keep anchored content clear of the sticky header.
(()=>{
  const root=document.documentElement;
  const header=document.querySelector('header');
  if(!header)return;
  const sync=()=>root.style.setProperty('--header-h',Math.ceil(header.getBoundingClientRect().height)+'px');
  sync();
  if('ResizeObserver' in window)new ResizeObserver(sync).observe(header);
  else window.addEventListener('resize',sync);
})();

// Homepage: four sections — hero with the two entrances, the walkthrough video, how learning works, the educator.
(()=>{
  const home=document.getElementById('home');
  const hero=home?.querySelector('.hero');
  if(!hero||home.dataset.refreshed)return;
  home.dataset.refreshed='1';
  const el=(tag,cls,html)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(html!=null)n.innerHTML=html;return n};

  // 1. Hero: drop the English eyebrows, keep the headline, numbers and both entrances.
  hero.classList.add('ur-hero');
  hero.querySelectorAll('.eyebrow').forEach(e=>e.remove());
  const lead=hero.querySelector('.entry-copy p');
  if(lead)lead.textContent='在真实语境里学词，用多种题型验证是否真的会用；老师根据每次练习调整下一步。';
  const demoJump=hero.querySelector('#demoJump');
  if(demoJump)demoJump.textContent='▶ 40 秒看懂 Pathless';
  const cards=hero.querySelectorAll('.entry-card');
  if(cards[0])cards[0].querySelector('h3').textContent='我是学生 / 家长';
  if(cards[1])cards[1].querySelector('h3').textContent='我是老师';

  // 2. Walkthrough video directly under the hero.
  const demo=document.getElementById('pathless-demo');
  if(demo){
    demo.classList.add('ur-demo');
    demo.querySelector('.demo-text .eyebrow')?.remove();
    const h2=demo.querySelector('.demo-text h2');if(h2)h2.innerHTML='第一次来？<br>40 秒看懂怎么用。';
    const p=demo.querySelector('.demo-text p');if(p)p.textContent='从选择身份、查词、做题、看解析，到老师备课，一遍走完。';
  }

  // 3. How learning works: replaces the methodology, comparison and programs blocks.
  const old=[...home.children].filter(n=>n!==hero&&n!==demo);
  const [method,compare,programs,educator]=old;
  const how=el('section','ur-how',`
    <div class="ur-head"><h2>怎么学</h2><p>一个词，从遇见到会用，分三步。</p></div>
    <ol class="ur-steps">
      <li><b>1</b><h3>在语境里遇见</h3><p>读真实文章和例句，随手查词：导读、义项、例句和易混提示都在一页。</p></li>
      <li><b>2</b><h3>换着题型验证</h3><p>词义、语境、搭配、拼写、听音……答错先看解析，再换一种题型复测。</p></li>
      <li><b>3</b><h3>按时复习</h3><p>按遗忘规律安排复习；老师看到薄弱点，调整下一节课。</p></li>
    </ol>
    <div class="ur-layers"><span class="ur-layers-label">精读课的六层训练</span><span>篇章理解</span><span>词汇精讲</span><span>语法知识</span><span>长难句</span><span>阅读题</span><span>知识迁移</span></div>
    <div class="ur-actions"></div>`);
  const actions=how.querySelector('.ur-actions');
  const startLearn=el('a','btn','开始英语学习');startLearn.href='/?role=student#student';
  actions.append(startLearn);
  const readingDemo=compare?.querySelector('#compareGo');
  if(readingDemo){readingDemo.classList.add('secondary');readingDemo.textContent='看一节精读课示例';actions.append(readingDemo)}
  demo?(demo.after(how)):hero.after(how);

  // 4. The educator, with the About and teacher-workspace links kept.
  if(educator){
    const cardsEd=educator.querySelectorAll(':scope > *');
    const bio=cardsEd[0];
    const edu=el('section','ur-educator',`<div><h2>关于老师</h2><p></p></div><div class="ur-actions"></div>`);
    const bioText=bio?.querySelector('p')?.textContent||'';
    edu.querySelector('p').textContent=bioText;
    const edActions=edu.querySelector('.ur-actions');
    educator.querySelectorAll('button,a').forEach((b,i)=>{b.classList.toggle('secondary',i>0);if(i===0)b.textContent='了解老师';edActions.append(b)});
    how.after(edu);
  }
  [method,compare,programs,educator].forEach(n=>n&&n.classList.add('ur-retired'));
})();

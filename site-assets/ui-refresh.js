// UI refresh helpers: keep anchored content clear of the sticky header.
(()=>{
  const root=document.documentElement;
  const header=document.querySelector('header');
  if(!header)return;
  const sync=()=>{const pinned=/sticky|fixed/.test(getComputedStyle(header).position);root.style.setProperty('--header-h',(pinned?Math.ceil(header.getBoundingClientRect().height):0)+'px')};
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
  if(demoJump)demoJump.textContent='▶ 1 分钟看懂 Pathless';
  const cards=hero.querySelectorAll('.entry-card');
  if(cards[0])cards[0].querySelector('h3').textContent='我是学生 / 家长';
  if(cards[1])cards[1].querySelector('h3').textContent='我是老师';

  // 2. Walkthrough video directly under the hero.
  const demo=document.getElementById('pathless-demo');
  if(demo){
    demo.classList.add('ur-demo');
    demo.querySelector('.demo-text .eyebrow')?.remove();
    const h2=demo.querySelector('.demo-text h2');if(h2)h2.innerHTML='第一次来？<br>1 分钟看懂怎么用。';
    const p=demo.querySelector('.demo-text p');if(p)p.textContent='从选择身份、查词、做题、看解析，到老师备课，一遍走完。';
    const steps=demo.querySelector('.demo-text ol');if(steps)steps.innerHTML='<li>选择学生或老师入口</li><li>顶部查词，读导读和义项</li><li>换着题型自测，答完看解析</li><li>老师查看档案、准备下一课</li>';
    const note=demo.querySelector('.demo-note');if(note)note.textContent='英文配音 · 中英字幕 · 真实界面 · 示例数据';
    const cap=demo.querySelector('.demo-caption span');if(cap)cap.textContent='Pathless English · 1 分钟功能导览';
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

// English learning: a word search at the top, one vocabulary-lab entry, quieter empty stats.
(()=>{
  const page=document.getElementById('student');
  const hub=page?.querySelector('.student-hub');
  if(!hub||hub.dataset.refreshed)return;
  hub.dataset.refreshed='1';

  // Word search with suggestions from the learner lexicon index.
  const search=document.createElement('form');
  search.className='ur-search';search.setAttribute('role','search');
  search.innerHTML='<label class="ur-search-box"><span aria-hidden="true">⌕</span><input type="search" name="q" placeholder="查一个词，例如 consider" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" aria-label="查词" lang="en"></label><button class="btn" type="submit">查词</button><ul class="ur-suggest" role="listbox" hidden></ul>';
  const input=search.querySelector('input'),list=search.querySelector('.ur-suggest');
  let words=null;
  const loadWords=()=>words||(words=fetch('/lexicon-index.json').then(r=>r.ok?r.json():[]).catch(()=>[]).then(a=>{const seen=new Set(a);for(const r of window.PathlessAtlas?.rows||[])if(!seen.has(r.word)){seen.add(r.word);a.push(r.word)}for(const r of window.PathlessOfflineDictionary||[])if(/^[a-z][a-z' -]*$/.test(r[0])&&!seen.has(r[0])){seen.add(r[0]);a.push(r[0])}return a}));
  const openWord=w=>{w=(w||'').trim();if(!w)return;list.hidden=true;window.PathlessLexicon?.open(w)};
  input.addEventListener('focus',loadWords,{once:true});
  input.addEventListener('input',async()=>{
    const q=input.value.trim().toLowerCase();
    if(!q){list.hidden=true;return}
    const all=await loadWords();
    const starts=all.filter(w=>w.startsWith(q)).slice(0,6);
    list.replaceChildren(...starts.map(w=>{const li=document.createElement('li');li.setAttribute('role','option');li.lang='en';li.textContent=w;li.onmousedown=e=>{e.preventDefault();input.value=w;openWord(w)};return li}));
    list.hidden=!starts.length;
  });
  input.addEventListener('blur',()=>setTimeout(()=>list.hidden=true,120));
  search.onsubmit=async e=>{e.preventDefault();const q=input.value.trim().toLowerCase();const all=await loadWords();openWord(window.PathlessAtlas?.index.has(q)||all.includes(q)?q:(all.find(w=>w.startsWith(q))||q))};
  hub.querySelector('.role-hub-head')?.after(search);

  // Daily word: keep it, but as a slim line under the search instead of a separate card.
  const dailyWord=page.querySelector('.lex-discovery')?.parentElement;
  if(dailyWord&&dailyWord!==page){dailyWord.classList.add('ur-daily-word');search.after(dailyWord)}

  // One vocabulary-lab entry: the training camp becomes a shortcut tile; the dark banner goes.
  const camp=page.querySelector('.vocab-shortcut');
  const campButton=camp?.querySelector('button');
  const shortcuts=hub.querySelector('.role-shortcuts');
  if(camp&&campButton&&shortcuts){
    const tile=document.createElement('button');tile.type='button';tile.className='role-shortcut';
    tile.innerHTML='<strong>词汇训练营</strong><span>语境、释义、拼写与听力</span>';
    tile.onclick=()=>campButton.click();
    shortcuts.prepend(tile);
    camp.classList.add('ur-retired');
  }
  page.querySelector('.practice-banner')?.classList.add('ur-retired');

  // Stats: hide until there is something to show.
  const kpis=page.querySelector('.practice-kpis');
  if(kpis){
    const update=()=>{const first=kpis.querySelector('strong,b,.kpi-value,h3');const n=parseInt((kpis.innerText.match(/\d+/)||['0'])[0],10);kpis.classList.toggle('ur-empty',!n)};
    update();new MutationObserver(update).observe(kpis,{subtree:true,childList:true,characterData:true});
  }
})();

// Answering: after a choice, bring the explanation into view and mark score changes.
(()=>{
  let lastTap=0;
  document.addEventListener('pointerdown',()=>{lastTap=Date.now()},true);
  document.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')lastTap=Date.now()},true);
  const feedbackSel='.ctx-feedback,.v-feedback,.subject-feedback,.ec-feedback,.practice-explainer,#quiz .feedback';
  const seen=new WeakSet();
  const reveal=el=>{
    if(Date.now()-lastTap>1500||!el.offsetHeight||!el.textContent.trim())return;
    // Tidy doubled punctuation such as "答案。。" or "magazine.。".
    for(const n of el.childNodes)if(n.nodeType===3&&/[。.！？!?]。/.test(n.data))n.data=n.data.replace(/([。.！？!?])。/g,'$1');
    // Bring the feedback AND the following next button into view, so students can tap 下一题 without scrolling.
    const scope=el.closest('#testStage,.v-quiz,.ctx-card,.daily-round,.subject-quiz,.ec-quiz,#quiz')||el.parentElement;
    const next=[...scope.querySelectorAll('button')].find(b=>!b.hidden&&b.offsetHeight&&/下一题|查看本轮|下一步|继续/.test(b.textContent)&&(el.compareDocumentPosition(b)&Node.DOCUMENT_POSITION_FOLLOWING));
    const top=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h'))||0;
    const r=el.getBoundingClientRect(),bottom=Math.max(r.bottom,next?next.getBoundingClientRect().bottom:0);
    let dy=0;
    if(bottom>innerHeight-12)dy=bottom-innerHeight+16;
    if(r.top-dy<top+8)dy=r.top-top-8;
    if(Math.abs(dy)>4)scrollBy({top:dy,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
    el.classList.remove('ur-pop');void el.offsetWidth;el.classList.add('ur-pop');
  };
  new MutationObserver(muts=>{
    for(const m of muts){
      const t=m.target.nodeType===1?m.target:m.target.parentElement;
      const fb=t?.closest?.(feedbackSel)||(t?.querySelector?.(feedbackSel));
      if(fb)requestAnimationFrame(()=>reveal(fb));
      const rank=t?.closest?.('.daily-rank')||t?.querySelector?.('.daily-rank');
      if(rank&&!seen.has(rank)){seen.add(rank);if(Date.now()-lastTap<4000){rank.classList.add('ur-pop')}}
    }
  }).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['hidden','class']});
})();

// English-only eyebrow labels add little for students: drop them, keep the Chinese half of mixed ones.
(()=>{
  const tidy=root=>root.querySelectorAll('.eyebrow').forEach(e=>{
    if(e.dataset.urTidy)return;e.dataset.urTidy='1';
    const text=e.textContent.trim();
    if(!/[\u4e00-\u9fff]/.test(text)){e.classList.add('ur-hidden');return}
    const zh=text.split(/\s*·\s*/).filter(p=>/[\u4e00-\u9fff]/.test(p)).join(' · ');
    if(zh&&zh!==text)e.textContent=zh;
  });
  tidy(document);
  new MutationObserver(m=>m.forEach(r=>r.addedNodes.forEach(n=>n.nodeType===1&&tidy(n)))).observe(document.body,{childList:true,subtree:true});
})();

// Subjects: the advanced scenario practice sits after the course entries, not above the page title.
(()=>{
  const page=document.getElementById('subjects');
  const notice=page?.querySelector(':scope>.notice');
  const anchor=page?.querySelector('.econ-entry')||page?.querySelector('.subject-grid');
  if(notice&&anchor)anchor.after(notice);
})();

// Sub-pages opened directly (vocab, context-lab, econ-studio) highlight their parent in the main nav.
(()=>{
  const parentOf={'context-lab':'student',vocab:'student','econ-studio':'subjects','econ-pack':'subjects',reading:'teacher'};
  const mark=()=>{
    const id=document.querySelector('.page.active')?.id;const parent=parentOf[id];
    if(!parent)return;
    document.querySelectorAll('header nav [data-page]').forEach(b=>{const on=b.dataset.page===parent;b.classList.toggle('active',on);on?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current')});
  };
  mark();
  const main=document.querySelector('main');
  if(main)new MutationObserver(mark).observe(main,{subtree:true,attributes:true,attributeFilter:['class']});
})();

// 英语学习: label the secondary practice tiles so the 3-question challenge reads as the default path.
(()=>{
  const put=()=>{const g=document.querySelector('#student .role-shortcuts');if(!g||g.previousElementSibling?.classList.contains('ur-more-label'))return!!g;const l=document.createElement('p');l.className='ur-more-label';l.textContent='想换个练法？训练营练拼写和听力，专项自测按题型逐个验证，词汇库复习学过的词。';g.before(l);return true};
  if(!put()){const mo=new MutationObserver(()=>{if(put())mo.disconnect()});mo.observe(document.body,{childList:true,subtree:true});setTimeout(()=>mo.disconnect(),8000)}
})();

// First visit with no vocabulary size yet: open 我的学习设置 and say why, so題目 can match the student's level.
(()=>{
  const go=()=>{const d=document.querySelector('#student .personal-settings');if(!d)return false;const f=d.querySelector('input[name="words"]');if(!f||f.value.trim()||d.dataset.urHint)return true;
    d.dataset.urHint='1';d.open=true;const p=document.createElement('p');p.className='ur-settings-hint';p.textContent='第一次来？先填一下「当前词汇量」（不确定就写大概，比如 1500），题目会更贴合你的水平。';d.querySelector('form').before(p);
    d.querySelector('form').addEventListener('submit',()=>{if(f.value.trim())p.remove()});return true};
  if(!go()){const mo=new MutationObserver(()=>{if(go())mo.disconnect()});mo.observe(document.body,{childList:true,subtree:true});setTimeout(()=>mo.disconnect(),8000)}
})();
// 英语学习: once the word search scrolls out of view, show a small 查词 button in the header (opens the dictionary search).
(()=>{
  const header=document.querySelector('header');if(!header)return;
  const btn=document.createElement('button');btn.type='button';btn.className='ur-head-search';btn.hidden=true;btn.innerHTML='<span aria-hidden="true">⌕</span> 查词';btn.setAttribute('aria-label','查词');
  btn.onclick=()=>window.PathlessLexicon?.open('');
  const nav=header.querySelector('nav');(nav||header).before(btn);
  let visible=true;
  const update=()=>{const box=document.querySelector('#student .ur-search');btn.hidden=!(box&&box.offsetParent&&!visible)};
  const watch=()=>{const box=document.querySelector('#student .ur-search');if(!box)return false;new IntersectionObserver(([e])=>{visible=e.isIntersecting;update()},{rootMargin:'-'+(Math.ceil(header.getBoundingClientRect().height)||0)+'px 0px 0px 0px'}).observe(box);return true};
  if(!watch()){const mo=new MutationObserver(()=>{if(watch())mo.disconnect()});mo.observe(document.body,{childList:true,subtree:true});setTimeout(()=>mo.disconnect(),8000)}
  addEventListener('hashchange',()=>setTimeout(update,50));document.addEventListener('click',()=>setTimeout(update,60));
})();

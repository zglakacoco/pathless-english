(()=>{
  const role=window.PathlessRole||'student',entry=window.PathlessEntry||'landing';
  const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
  const studentPages=new Set(['student','context-lab','vocab','subjects','econ-studio','econ-pack']);
  const teacherPages=new Set(['teacher','reading']);
  const route=(kind,page)=>'/?role='+kind+(page?'#'+page:'');
  const baseGo=window.go;
  // This is navigation separation; actual persistence is isolated at the server.
  window.go=function(page){
    if(teacherPages.has(page)&&(role!=='teacher'||entry==='landing')){location.href=route('teacher',page);return}
    if(studentPages.has(page)&&entry==='landing'){location.href=route('student',page);return}
    baseGo(page);
    const parent = ['context-lab','vocab'].includes(page) ? 'student' : page === 'econ-studio' || page === 'econ-pack' ? 'subjects' : page;
    for (const button of nav.querySelectorAll('[data-page]')) {
      const active = button.dataset.page === parent;
      button.classList.toggle('active', active);
      if (active) button.setAttribute('aria-current','page');
      else button.removeAttribute('aria-current');
    }
  };
  const nav=$('header nav');
  const brand=$('header .brand');
  brand.style.cursor='pointer';brand.setAttribute('role','link');brand.tabIndex=0;
  brand.onclick=()=>location.href='/';brand.onkeydown=e=>{if(e.key==='Enter')location.href='/'};
  const home=$("#home");
  const hero=home.querySelector('.hero');
  hero.innerHTML=`<div class="entry-copy"><div class="eyebrow">YOUR LEARNING PATH · 无径英语</div><h1>让英语学习<br>真正看见进步。</h1><p>以真实语境掌握词汇，针对薄弱点练习；老师用课堂记录与学生表现设计下一步学习路径。</p><div class="entry-metrics"><span><b>${(window.PathlessTopicGroups||[]).length}</b> 主题词库</span><span><b>${(window.PathlessTopicGroups||[]).reduce((n,g)=>n+g.words.length,0).toLocaleString('en-US')}</b> 词条</span><span><b>4</b> 学科能力</span></div><a class="btn" href="#pathless-demo" id="demoJump">观看网站演示</a></div><div class="entry-rolecards"><a class="entry-card" href="${route('student','student')}"><div class="entry-role-icon">S</div><div><div class="eyebrow">FOR LEARNERS</div><h3>我是学生 / 家长</h3><p>个人练习、主题词汇、学科课程与复习进度。</p><span>进入学习空间</span></div></a><a class="entry-card teacher-entry" href="${route('teacher','teacher')}"><div class="entry-role-icon">T</div><div><div class="eyebrow">FOR EDUCATORS</div><h3>我是老师</h3><p>学生档案、课堂记录、AI 辅助精读备课与教学诊断。</p><span>进入教学工作台</span></div></a><small>家长可陪同孩子体验学习空间；教师工作区独立保存。</small></div>`;
  const demo=document.createElement('section');
  demo.id='pathless-demo';demo.className='entry-demo';
  demo.innerHTML=`<div class="demo-text"><div class="eyebrow">GET STARTED · 功能导览</div><h2>第一次使用？<br>40 秒了解 Pathless。</h2><p>从身份选择、词汇训练到错题复测，再到教师工作台，一次了解核心操作。</p><ol><li>选择学生或教师身份</li><li>选择主题并完成语境题</li><li>查看解释与下一次复习</li><li>教师记录课堂和备课</li></ol><span class="demo-note">中文字幕 · 无需声音 · 示例界面与示例数据</span></div><div class="demo-media"><video id="pathless-demo-video" controls playsinline preload="metadata" poster="/demo-poster.jpg" aria-label="Pathless 网站使用演示"><source src="/pathless-demo.mp4" type="video/mp4">当前浏览器无法播放视频。</video><div class="demo-caption"><span>Pathless English · 网站功能导览</span><a href="/pathless-demo.mp4" download>下载视频</a></div></div>`;
  hero.after(demo);
  $('#demoJump').onclick=e=>{e.preventDefault();demo.scrollIntoView({behavior:'smooth',block:'start'})};
  const pageButtons=new Map([...nav.querySelectorAll('[data-page]')].map(button=>[button.dataset.page,button]));
  const primary=[['home','首页'],['student','英语学习'],['subjects','学科能力'],['about','About']];
  nav.replaceChildren(...primary.map(([page,label])=>{
    const button=pageButtons.get(page);
    button.textContent=label;
    return button;
  }));
  pageButtons.get('home').setAttribute('aria-current','page');
  const makeShortcut=(title,desc,action)=>{const b=document.createElement('button');b.type='button';b.className='role-shortcut';const strong=document.createElement('strong');strong.textContent=title;const p=document.createElement('span');p.textContent=desc;b.append(strong,p);b.onclick=action;return b};
  const navClick=page=>()=>{const el=pageButtons.get(page);if(el)el.click();else go(page)};
  const studentHub=document.createElement('div');studentHub.className='role-hub student-hub';
  studentHub.innerHTML=`<div class="role-hub-head"><div><h2>英语学习</h2></div></div><div class="role-shortcuts"></div><details class="personal-settings"><summary>我的学习设置</summary><form><label>昵称<input name="name" maxlength="60" placeholder="我的学习"></label><label>学习方向<input name="desc" maxlength="100" placeholder="例如 高三高考英语"></label><label>当前词汇量<input name="words" maxlength="50" placeholder="例如 1500–2000"></label><label>阶段目标<input name="target" maxlength="50" placeholder="例如 90/150"></label><button type="submit" class="btn">保存设置</button><span role="status"></span></form></details>`;
  const daily=document.createElement('section');daily.className='daily-round';
  function refreshDaily(){
    const plan=window.PathlessDailyRound.describe();
    daily.innerHTML='<div class="daily-rank">'+plan.rank+'</div><h3>'+(plan.due?'词典例句 · '+plan.due+' 个待复习':'词典例句 · 每日练习')+'</h3><p>'+plan.words.map(word=>String(word).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]))).join(' · ')+'</p><button class="btn">'+(plan.due?'复习例句':'练习例句')+' · '+plan.count+' 题</button>';
    daily.querySelector('button').onclick=()=>window.PathlessDailyRound.start();
  }
  refreshDaily();document.addEventListener('pathless-round-progress',refreshDaily);
  studentHub.querySelector('.role-hub-head').after(daily);
  const shortcuts=studentHub.querySelector('.role-shortcuts');
  shortcuts.append(makeShortcut('词汇语境','在阅读中辨析词义与用法',navClick('context-lab')),makeShortcut('主题词汇','按话题巩固高中词汇',()=>{navClick('context-lab')();const topic=document.querySelector('[data-ctx="topic"]');topic?.click()}),makeShortcut('专项自测','多题型验证词汇掌握',()=>$('#testStage')?.scrollIntoView({behavior:'smooth'})),makeShortcut('个人词汇库','复习已积累的单词',()=>$('#bankList')?.scrollIntoView({behavior:'smooth'})));
  $('#student').prepend(studentHub);
  if(role!=='student')studentHub.querySelector('.personal-settings').remove();
  if(role==='student'){
    const profile=window.PathlessStudents.byId('self'),form=studentHub.querySelector('form');
    if(profile){for(const k of ['name','desc','words','target'])form.elements[k].value=profile[k]||'';
      form.onsubmit=e=>{e.preventDefault();for(const k of ['name','desc','words','target'])profile[k]=form.elements[k].value.trim();if(!profile.name)profile.name='我的学习';window.PathlessStorage.setItem('pathless-students-v1',JSON.stringify([profile]));form.querySelector('[role="status"]').textContent='已保存';document.dispatchEvent(new CustomEvent('pathless-students-change',{detail:{id:'self'}}))};
    }
  }
  const teacherHub=document.createElement('div');teacherHub.className='role-hub teacher-hub';
  teacherHub.innerHTML=`<div class="role-hub-head"><div><div class="eyebrow">TEACHER WORKSPACE</div><h2>我的教学空间</h2><p>管理在读学生，记录课堂反馈，准备下一节课。</p></div><span class="pill">${window.__PATHLESS_BOOT__?.signedIn?'独立云端工作区':'本地体验工作区'}</span></div><div class="role-shortcuts"></div><p class="role-footnote">你的学生档案与个人学习模式分开保存。从课堂作业邀请学生，只有确认关联后才可布置任务。</p>`;
  teacherHub.querySelector('.role-shortcuts').append(makeShortcut('学生档案','能力诊断与课堂备注',()=>$('#teacher .workspace')?.scrollIntoView({behavior:'smooth'})),makeShortcut('精读备课','导入文本、分析词句',navClick('reading')),makeShortcut('词汇训练','预览语境题与复习记录',navClick('context-lab')),makeShortcut('学科能力','课程与知识点诊断',navClick('subjects')));
  if(role==='teacher')$('#teacher').prepend(teacherHub);
  if(entry!=='landing'){
    const classroom=document.createElement('a');
    classroom.className='btn';
    classroom.href='/classroom?role='+role;
    classroom.textContent=role==='teacher'?'课堂作业 · 邀请与讲评':'今天 · 我的课堂作业';
    (role==='teacher'?teacherHub:studentHub).querySelector('.role-hub-head').after(classroom);
    const allowed=role==='teacher'?[...studentPages,...teacherPages,'home','about']:[...studentPages,'home','about'];
    const page=location.hash.slice(1);
    const target=allowed.includes(page)&&$('#'+page)?page:role==='teacher'?'teacher':'student';
    const button=pageButtons.get(target);
    if(button)button.click();else baseGo(target);
    const drill=new URLSearchParams(location.search).get('drill');
    if(drill)window.PathlessDailyRound.practice(drill);
  }
})();

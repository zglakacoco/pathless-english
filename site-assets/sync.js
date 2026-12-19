(()=>{
  const boot=window.__PATHLESS_BOOT__||{};
  const role=boot.role==='teacher'?'teacher':'student';
  window.PathlessRole=role;
  window.PathlessEntry=boot.entry||'landing';
  document.documentElement.dataset.role=role;
  document.documentElement.dataset.entry=window.PathlessEntry;
  const native=window.localStorage;
  const key='pathless-students-v1';
  const data={...(boot.data||{})};
  let revision=boot.revision||0, dirty=false, sending=false, stopped=!!boot.error, timer;
  const setStatus=(message)=>{const el=document.getElementById('cloudStatus');if(el)el.textContent=message};
  const schedule=()=>{dirty=true;setStatus('待同步…');clearTimeout(timer);timer=setTimeout(flush,250)};
  async function flush(){
    if(!boot.signedIn||!dirty||sending||stopped)return;
    dirty=false;sending=true;setStatus('正在同步…');
    try{
      const body=JSON.stringify({revision,data,account:boot.account});
      const res=await fetch('/api/workspace?role='+role,{method:'POST',signal:AbortSignal.timeout(15000),headers:{'Content-Type':'application/json'},body,keepalive:new TextEncoder().encode(body).length<60000});
      if(!res.ok){dirty=true;if(res.status===412){setStatus("账号已变化，请在另一页登录原账号后重试")}else if(res.status===409){stopped=true;setStatus('其他设备已有更新，请刷新后再编辑');}else setStatus('同步失败 · 点击重试');return;}
      revision=(await res.json()).revision;setStatus(dirty?'待同步…':'云端已同步');
    }catch{dirty=true;setStatus('同步失败 · 点击重试')}
    finally{sending=false;if(dirty&&!stopped&&document.getElementById('cloudStatus')?.textContent==='待同步…')schedule()}
  }
  const prefix='pathless-self:';
  const localKeys=()=>Array.from({length:native.length},(_,i)=>native.key(i)).filter(k=>k?.startsWith(prefix)).map(k=>k.slice(prefix.length));
  const studentLocal={getItem:k=>native.getItem(prefix+k),setItem:(k,v)=>native.setItem(prefix+k,v),removeItem:k=>native.removeItem(prefix+k),get length(){return localKeys().length},key:i=>localKeys()[i]??null};
  const landingStore={getItem:k=>Object.hasOwn(data,k)?data[k]:null,setItem:(k,v)=>{data[k]=String(v)},removeItem:k=>{delete data[k]},get length(){return Object.keys(data).length},key:i=>Object.keys(data)[i]??null};
  window.PathlessStorage=window.PathlessEntry==='landing'?landingStore:boot.signedIn?{
    getItem:k=>Object.hasOwn(data,k)?data[k]:null,
    setItem:(k,v)=>{k=String(k);v=String(v);if(data[k]!==v){data[k]=v;schedule()}},
    removeItem:k=>{if(Object.hasOwn(data,k)){delete data[k];schedule()}},
    get length(){return Object.keys(data).length},
    key:i=>Object.keys(data)[i]??null
  }:role==='student'?studentLocal:native;
  window.addEventListener('pagehide',()=>{if(dirty)flush()});
  window.addEventListener('beforeunload',event=>{if(boot.signedIn&&(dirty||sending)){event.preventDefault();event.returnValue=''}});
  document.addEventListener('DOMContentLoaded',()=>{
    const bar=document.createElement('div');bar.className='cloud-sync-bar';
    bar.style.cssText='margin:12px 0;padding:12px 16px;border:1px solid #dce3e7;border-radius:12px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;font-size:14px';
    const status=document.createElement('button');status.id='cloudStatus';status.type='button';status.className='btn secondary';
    status.textContent=boot.error?'云端暂不可用 · 请刷新':boot.signedIn?(dirty?'待同步…':'云端已同步'):'本机模式 · 未登录';status.onclick=()=>{if(boot.error||stopped)location.reload();else if(dirty)flush()};
    const description=document.createElement('span');description.textContent=role==='student'?(boot.signedIn?'个人学习进度仅属于当前登录账户。':'登录后可跨设备保存个人练习记录。'):(boot.signedIn?'档案、课堂、词汇与学科训练记录仅属于当前登录账户。':'登录 ChatGPT 后可跨设备查看学生档案与学习记录。');
    const actions=document.createElement('div');actions.style.cssText='display:flex;gap:8px;flex-wrap:wrap';
    const signed=boot.signedIn, tail=signed?boot.account.slice(-6):'';
    const switching=new URLSearchParams(location.search).has('switch');
    const trigger=document.createElement('button');
    trigger.id='accountSwitch';
    trigger.style.cssText='position:fixed;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:10000;background:#153e48;color:white;border:1px solid #65949b;border-radius:24px;padding:11px 16px;font:600 14px system-ui;box-shadow:0 4px 16px #14374130;cursor:pointer';
    trigger.textContent=signed?'#'+tail+' · 切换账号':'访客 · 登录账号';
    trigger.setAttribute('aria-haspopup','dialog');
    const panel=document.createElement('dialog');
    panel.style.cssText='margin:auto;width:min(390px,92vw);padding:24px;border:1px solid #cadadd;border-radius:20px;color:#153e48;background:white;overflow-wrap:anywhere';
    panel.setAttribute('aria-labelledby','accountTitle');
    panel.innerHTML='<h2 id="accountTitle"></h2><strong></strong><p style="margin:14px 0;line-height:1.6"></p><div role="status" style="margin-bottom:16px"></div><div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn" target="_top"></a><button class="btn secondary">返回</button></div>';
    const go=panel.querySelector('a'),note=panel.querySelector('[role=status]');
    panel.querySelector('h2').textContent=signed?'切换账号':switching?'登录另一个账号':'登录账号';
    panel.querySelector('strong').textContent=signed?(boot.label||'当前账号')+' · #'+tail:'访客 · 本机记录共用';
    panel.querySelector('p').textContent=signed?'先同步已提交的记录，再退出本站。未提交的答案可能丢失。':'用自己的 ChatGPT 账号登录。本机记录不会自动导入。如果仍登录原账号，请先在 ChatGPT 切换账号，再回来登录。';
    go.textContent=signed?'保存并退出本站':'用 ChatGPT 登录';
    const dest='/?role='+role;
    const logout='/signout-with-chatgpt?return_to='+encodeURIComponent(dest+'&switch=1');
    go.href=signed?'#':'/signin-with-chatgpt?return_to='+encodeURIComponent(dest);
    let busy=false;
    panel.querySelector('button').onclick=()=>panel.close();
    if(signed)go.onclick=async e=>{
      e.preventDefault();if(busy)return;
      busy=true;note.textContent='正在确认同步…';
      while(sending&&panel.open)await new Promise(r=>setTimeout(r,80));
      if(panel.open&&dirty)await flush();
      busy=false;
      if(!panel.open)return;
      if(dirty||sending){note.textContent='尚未退出。'+status.textContent+'。请保留本页，核对账号或网络后重试。';return}
      window.top.location.href=logout;
    };
    trigger.onclick=()=>{note.textContent=signed&&boot.entry!=='landing'?status.textContent:'';panel.showModal()};
    document.body.append(trigger,panel);
    document.body.style.paddingBottom='80px';
    if(switching){history.replaceState(null,'',dest);trigger.click()}
    if(!boot.signedIn){
      const a=document.createElement('a');a.className='btn';a.href='/signin-with-chatgpt?return_to='+encodeURIComponent('/?role='+role);a.target='_top';a.textContent='登录并同步';actions.append(a);
    }else{
      const importButton=document.createElement('button');importButton.className='btn secondary';importButton.textContent='导入本机旧记录';importButton.onclick=async()=>{
        if(stopped||sending){alert('请先完成同步或刷新后再导入。');return}
        if(!native.getItem(key)){alert('本浏览器没有旧版学生档案。');return}
        if(!confirm('将当前浏览器的旧学生档案与缺失学习记录导入当前登录账户？现有云端记录将保留。'))return;
        try{
          const current=JSON.parse(data[key]||'[]'), old=JSON.parse(native.getItem(key)||'[]');
          if(!Array.isArray(current)||!Array.isArray(old))throw Error();
          for(const person of old){
            const existing=current.find(s=>s.id===person.id||s.name.toLowerCase()===person.name.toLowerCase());
            if(!existing)current.push(person);
            else if(existing.id!=='demo-learner'&&!existing.demo){for(const field of ['desc','score','target','words','rec','profile'])if(!existing[field]||existing[field].includes('待完善'))existing[field]=person[field]||existing[field];if(existing.a?.every(n=>n==null)&&person.a)existing.a=person.a;if(!existing.topics?.length&&person.topics)existing.topics=person.topics;}
            const targetId=existing?.id||person.id;
            for(let i=0;i<native.length;i++){
              const k=native.key(i);
              const prefixes=['pathless-reading-bank-','pathless-reading-history-','pathless-notes-id-','pathless-priority-','pathless-assessment-','pathless-subjects-'];
              const prefix=prefixes.find(p=>k===p+person.id);
              const manual=k?.startsWith('pathless-manual-'+person.id+'-');
              if(!prefix&&!manual)continue;
              const mapped=prefix?prefix+targetId:'pathless-manual-'+targetId+k.slice(('pathless-manual-'+person.id).length);
              if(!Object.hasOwn(data,mapped))data[mapped]=native.getItem(k);
            }
          }
          for(let i=0;i<native.length;i++){const k=native.key(i);if(k==='pathless-imported-lessons'&&!Object.hasOwn(data,k))data[k]=native.getItem(k)}
          data[key]=JSON.stringify(current);dirty=true;await flush();if(!dirty&&!sending)location.reload();
        }catch{alert('导入失败，旧记录仍保留在本机。')}
      };if(role==='teacher')actions.append(importButton);
      else{
        const localImport=document.createElement('button');localImport.className='btn secondary';localImport.textContent='导入本机学习记录';
        localImport.onclick=async()=>{
          if(stopped||sending){alert('请先完成同步或刷新后重试。');return;}
          const keys=localKeys();if(!keys.length){alert('本浏览器没有学生模式的本机记录。');return;}
          if(!confirm('将本机尚未存在于云端的个人学习记录导入当前账户？已有云端记录不会覆盖。'))return;
          let changed=false;
          for(const k of keys){if(Object.hasOwn(data,k))continue;data[k]=studentLocal.getItem(k);changed=true}
          if(changed){dirty=true;await flush();if(!dirty&&!sending)location.reload();}
          else alert('没有可导入的缺失记录。');
        };actions.append(localImport);
      }
      const a=document.createElement("button");a.className="btn secondary";a.textContent="切换账号 / 退出";a.onclick=trigger.onclick;actions.append(a);
    }
    bar.append(description,status,actions);if(role==='teacher')document.querySelector('#teacher .section-head').after(bar);else document.querySelector('#student').prepend(bar);
    if(role==='student'){
      panel.style.maxHeight='88dvh';panel.style.overflowY='auto';
      trigger.textContent=(signed?'#'+tail:'访客')+' · 切换账号';
      panel.querySelector('h2').textContent='学生账号';
      if(signed&&!boot.learner)panel.querySelector('strong').prepend('ChatGPT · ');
      panel.querySelector('p').textContent='切换前会同步已提交的云端记录。请先提交当前题。访客记录留在本机，原 ChatGPT 记录留在原账号。';
      const list=document.createElement('section');
      list.style.cssText='display:grid;gap:10px;margin-bottom:14px';
      note.before(list);
      async function change(action,params={}){
        if(busy)return;
        busy=true;panel.inert=true;note.textContent='正在处理…';
        try{
          while(sending)await new Promise(r=>setTimeout(r,80));
          if(dirty)await flush();
          if(dirty||sending)throw Error('尚未切换。'+status.textContent);
          const res=await fetch('/api/learner',{method:'POST',headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout(15000),body:JSON.stringify({current:boot.learner||'',action,...params})});
          if(!res.ok)throw Error((await res.json()).error||'操作失败，请重试');
          try{localStorage.setItem('pl-classroom-refresh',String(Date.now()))}catch{}
          location.replace(dest);
        }catch(err){note.textContent=err.message;busy=false;panel.inert=false}
      }
      panel.oncancel=e=>{if(busy)e.preventDefault()};
      for(const {uid,label} of boot.accounts||[]){
        const row=document.createElement('div');row.style.cssText='display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px';
        const pick=document.createElement('button'),remove=document.createElement('button');
        pick.className='btn '+(uid===boot.learner?'':'secondary');pick.style.cssText='white-space:normal;overflow-wrap:anywhere;display:block;text-align:left';
        pick.textContent=label+' · #'+uid.slice(-6)+(uid===boot.learner?' ✓ 当前':'');
        pick.onclick=()=>uid===boot.learner?panel.close():change('select',{uid});
        remove.className='btn secondary';remove.textContent='移除';remove.onclick=()=>{if(confirm('从本机退出 '+label+' #'+uid.slice(-6)+'？云端记录保留，再登录需要原密钥。'))change('remove',{uid})};
        row.append(pick,remove);list.append(row)
      }
      const box=document.createElement('details');box.open=!boot.accounts?.length;
      box.innerHTML='<summary style="cursor:pointer;font-weight:bold;padding:10px 0">＋ 添加邮箱账号</summary><form style="display:grid;gap:10px"><select aria-label="登录或创建"><option>登录已有账号</option><option>创建新账号</option></select><input type="email" required aria-label="邮箱" placeholder="邮箱" autocomplete="username"><input type="password" required aria-label="登录密钥" placeholder="粘贴登录密钥" autocomplete="current-password"><button type="button">复制密钥</button><small>邮箱仅作标识，不验证归属。密钥丢失无法找回。同一邮箱创建新账号会生成独立档案。</small><label><input type="checkbox"> 我已保存密钥</label><label><input type="checkbox"> 在私人设备记住 30 天，任何使用者都能切换</label><small>共用设备请勿勾选，用完点「移除」。</small><button class="btn" type="submit">登录并切换</button></form>';
      list.append(box);
      const form=box.querySelector('form'),[mode,address,key,copy,saved,remember,submit]=form.elements;
      for(const el of [mode,address,key])el.style.cssText='min-width:0;width:100%;padding:10px;font-size:16px;border:1px solid #adc4ca;border-radius:9px';
      for(const el of [saved,remember])el.style.width='auto';
      mode.onchange=()=>{
        const create=!!mode.selectedIndex;
        key.type=create?'text':'password';key.readOnly=create;
        key.value=create?Array.from(crypto.getRandomValues(new Uint8Array(20)),b=>b.toString(16).padStart(2,'0')).join(''):'';
        copy.style.display=saved.parentElement.style.display=create?'block':'none';
        saved.required=create;saved.checked=false;submit.textContent=create?'创建并切换':'登录并切换';
      };
      mode.onchange();
      copy.onclick=async()=>{key.select();try{await navigator.clipboard.writeText(key.value);note.textContent='已复制，请存到密码管理器'}catch{note.textContent='请手动复制选中的密钥'}};
      form.onsubmit=e=>{e.preventDefault();change(mode.selectedIndex?'create':'login',{email:address.value,secret:key.value.trim(),remember:remember.checked})};
      panel.onclose=()=>{form.reset();mode.onchange()};
      if(boot.learner){go.textContent='返回 ChatGPT / 访客';go.onclick=e=>{e.preventDefault();change('default')}}
      else if(signed)go.textContent='退出本站 ChatGPT 登录';
      else {const login=actions.querySelector('a');if(login){login.textContent='登录 / 切换账号';login.onclick=e=>{e.preventDefault();trigger.click()}}}
    }
    const footer=document.querySelector('footer');if(footer)footer.textContent='Pathless English · 登录后学习记录云端同步；未登录使用本机演示。AI 教案通过 ChatGPT 导入。';
    const formPill=document.querySelector('.student-form .pill');if(formPill)formPill.textContent=boot.signedIn?'云端保存':'本机保存';
    if(boot.error){alert('云端记录暂时无法读取，本次不会覆盖已有记录；请刷新重试。')}
  });
})();

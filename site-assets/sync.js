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
      const body=JSON.stringify({revision,data});
      const res=await fetch('/api/workspace?role='+role,{method:'POST',headers:{'Content-Type':'application/json'},body,keepalive:new TextEncoder().encode(body).length<60000});
      if(!res.ok){dirty=true;if(res.status===409){stopped=true;setStatus('其他设备已有更新，请刷新后再编辑');}else setStatus('同步失败 · 点击重试');return;}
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
      const a=document.createElement('a');a.className='btn secondary';a.href='/signout-with-chatgpt?return_to='+encodeURIComponent('/?role='+role);a.target='_top';a.textContent='退出登录';actions.append(a);
    }
    bar.append(description,status,actions);if(role==='teacher')document.querySelector('#teacher .section-head').after(bar);else document.querySelector('#student').prepend(bar);
    const footer=document.querySelector('footer');if(footer)footer.textContent='Pathless English · 登录后学习记录云端同步；未登录使用本机演示。AI 教案通过 ChatGPT 导入。';
    const formPill=document.querySelector('.student-form .pill');if(formPill)formPill.textContent=boot.signedIn?'云端保存':'本机保存';
    if(boot.error){alert('云端记录暂时无法读取，本次不会覆盖已有记录；请刷新重试。')}
  });
})();

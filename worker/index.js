// Identity headers are supplied by the Sites gateway, not by the page.
// Configure the teacher account only in its deployment environment.
const boquan = {id:'demo-learner',name:'Demo Learner',desc:'示例学生',score:'',target:'',words:'',a:[null,null,null,null,null,null],rec:'',topics:[],profile:'',demo:true};
const json=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'private, no-store'}});
const safeJson=value=>JSON.stringify(value).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');
async function readState(env,id){
  const row=await env.DB.prepare('SELECT data,revision FROM workspace_state WHERE user_id=?').bind(id).first();
  return row?{data:JSON.parse(row.data),revision:row.revision}:{data:{},revision:0};
}
// Public dictionary lookups never access student records or forward session headers.
const dictCache=new Map(),dictPending=new Map();
const boundedText=(v,max=350)=>typeof v==='string'?v.slice(0,max):'';
const validWord=w=>/^[a-z]+(?:[-'][a-z]+)*(?: [a-z]+(?:[-'][a-z]+)*){0,7}$/.test(w)&&w.length<=100;
async function fetchDictionary(word){
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),5500);
  try{
    const response=await fetch('https://freedictionaryapi.com/api/v1/entries/en/'+encodeURIComponent(word)+'?translations=true',{signal:controller.signal,headers:{Accept:'application/json'},redirect:'error'});
    if(response.status===404)return {status:404,data:{error:'not_found'}};
    if(!response.ok)return {status:503,data:{error:'temporarily_unavailable'}};
    const d=await response.json(),senses=[];let phonetic='';
    for(const e of (Array.isArray(d.entries)?d.entries:[])){
      if(!phonetic)phonetic=boundedText(e.pronunciations?.find(x=>x.type==='ipa')?.text,80);
      for(const s of (Array.isArray(e.senses)?e.senses:[])){
        if(!s.definition||senses.length>=6)continue;
        const zh=(Array.isArray(s.translations)?s.translations:[]).filter(t=>['zh','cmn','zho','zh-Hans','zh-Hant'].includes(t.language?.code)).map(t=>boundedText(t.word,60)).filter(Boolean).slice(0,3);
        senses.push({definition:boundedText(s.definition),pos:boundedText(e.partOfSpeech,50),example:boundedText(s.examples?.[0],220),meaning:[...new Set(zh)].join('；')});
      }
    }
    if(!senses.length)return {status:404,data:{error:'not_found'}};
    return {status:200,data:{word,phonetic,senses,source:'FreeDictionaryAPI.com / Wiktionary',sourceUrl:'https://en.wiktionary.org/wiki/'+encodeURIComponent(word)+'#English',license:'CC BY-SA 4.0',licenseUrl:'https://creativecommons.org/licenses/by-sa/4.0/'}};
  }catch{return {status:503,data:{error:'temporarily_unavailable'}}}finally{clearTimeout(timer)}
}
async function dictionaryResponse(word){
  const old=dictCache.get(word);if(old&&old.expires>Date.now())return Response.json(old.result.data,{status:old.result.status,headers:{'Cache-Control':'public, max-age=86400'}});
  let pending=dictPending.get(word);if(!pending){if(dictPending.size>=12)return json({error:'temporarily_unavailable'},503);pending=fetchDictionary(word);dictPending.set(word,pending)}
  let result;try{result=await pending}finally{dictPending.delete(word)}
  if(result.status!==503){if(dictCache.size>=400)dictCache.delete(dictCache.keys().next().value);dictCache.set(word,{result,expires:Date.now()+(result.status===200?86400000:3600000)})}
  return Response.json(result.data,{status:result.status,headers:{'Cache-Control':result.status===200?'public, max-age=86400':result.status===404?'public, max-age=3600':'no-store'}});
}
export default {async fetch(request,env){
  const url=new URL(request.url);
  if(url.pathname==='/api/dictionary'){
    if(request.method!=='GET')return json({error:'Method not allowed'},405);
    const word=(url.searchParams.get('word')||'').trim().toLowerCase().replace(/\s+/g,' ');
    if(!validWord(word))return json({error:'invalid_word'},400);
    return dictionaryResponse(word);
  }
  const id=request.headers.get('oai-authenticated-user-id');
  const email=request.headers.get('oai-authenticated-user-email')?.toLowerCase();
  // Student and teacher workspaces belong to the same authenticated user but
  // are stored independently. The legacy (unqualified) API remains teacher-only.
  const role=url.searchParams.get('role')==='teacher'?'teacher':'student';
  const workspaceId=role==='teacher'?id:id+':student';
  if(url.pathname==='/api/workspace'){
    if(!id)return json({error:'请先登录'},401);
    const stateId=url.searchParams.get('role')==='student'?id+':student':id;
    if(request.method!=='POST')return json({error:'Method not allowed'},405);
    if(request.headers.get('Origin')!==url.origin)return json({error:'Forbidden'},403);
    try{
      const raw=await request.text();
      if(raw.length>800000)return json({error:'记录超过容量'},413);
      const body=JSON.parse(raw);
      if(!Number.isInteger(body.revision)||body.revision<0||!body.data||Array.isArray(body.data)||typeof body.data!=='object'||Object.entries(body.data).some(([k,v])=>!k.startsWith('pathless-')||k.length>250||typeof v!=='string'))return json({error:'Invalid data'},400);
      const encoded=JSON.stringify(body.data);
      if(body.revision===0){
        const result=await env.DB.prepare('INSERT INTO workspace_state(user_id,data,revision) VALUES(?,?,1) ON CONFLICT(user_id) DO NOTHING').bind(stateId,encoded).run();
        if(result.meta.changes)return json({revision:1});
      }else{
        const result=await env.DB.prepare('UPDATE workspace_state SET data=?, revision=revision+1 WHERE user_id=? AND revision=?').bind(encoded,stateId,body.revision).run();
        if(result.meta.changes)return json({revision:body.revision+1});
      }
      return json({error:'其他设备已更新，请刷新后重试'},409);
    }catch{return json({error:'云端保存失败，请重试'},500)}
  }
  const path=url.pathname==='/'?'/index.html':url.pathname;
  const asset=ASSETS[path];
  if(!asset)return new Response('Not found',{status:404});
  if(path==='/index.html'){
    let boot={signedIn:!!id,revision:0,data:{},seed:null,role,entry:url.searchParams.has('role')?role:'landing'};
    if(id&&boot.entry!=='landing'){
      try{Object.assign(boot,await readState(env,workspaceId));if(role==='teacher'&&env.OWNER_EMAIL && email===env.OWNER_EMAIL){if(!('pathless-students-v1' in boot.data))boot.seed=boquan;boot.preparedLessons=yizeLessons;}}
      catch{boot.error=true;}
    }
    const html=asset.data.replace('<head>','<head><script>window.__PATHLESS_BOOT__='+safeJson(boot)+'</script><script src="/sync.js"></script>');
    return new Response(html,{headers:{'Content-Type':asset.type,'Cache-Control':'private, no-store','Vary':'Cookie'}});
  }
  if(asset.type==='video/mp4'){
    const bytes=Uint8Array.from(atob(asset.data),c=>c.charCodeAt(0));
    const headers={'Content-Type':asset.type,'Cache-Control':'public, max-age=86400','Accept-Ranges':'bytes'};
    const range=request.headers.get('Range');
    if(range){
      const match=/^bytes=(\d*)-(\d*)$/.exec(range);
      if(!match||(!match[1]&&!match[2]))return new Response(null,{status:416,headers:{...headers,'Content-Range':'bytes */'+bytes.length}});
      const start=match[1]?Number(match[1]):Math.max(0,bytes.length-Number(match[2]));
      const end=match[1]&&match[2]?Math.min(bytes.length-1,Number(match[2])):bytes.length-1;
      if(start>=bytes.length||end<start)return new Response(null,{status:416,headers:{...headers,'Content-Range':'bytes */'+bytes.length}});
      return new Response(request.method==='HEAD'?null:bytes.slice(start,end+1),{status:206,headers:{...headers,'Content-Range':'bytes '+start+'-'+end+'/'+bytes.length,'Content-Length':String(end-start+1)}});
    }
    return new Response(request.method==='HEAD'?null:bytes,{headers:{...headers,'Content-Length':String(bytes.length)}});
  }
  return new Response(asset.binary?Uint8Array.from(atob(asset.data),c=>c.charCodeAt(0)):asset.data,{headers:{'Content-Type':asset.type,'Cache-Control':'no-cache'}});
}};

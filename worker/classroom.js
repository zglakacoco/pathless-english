// Authenticated teacher / learner boundary. The gateway or the existing learner
// cookie resolver sets account. Body identifiers are never used as authority.
const Classroom = (() => {
  const {norm,clean,issues,checkQ,stages,sense}=PLCore;
  const requireThat=(condition,message='该记录不存在或已失效',status=404)=>{
    if(!condition)throw Object.assign(new Error(message),{status});
  };
  const valid=(v,m='请检查输入')=>requireThat(v,m,400);
  const conflict='记录已有更新，请刷新后核对';
  const uid=()=>crypto.randomUUID();
  async function digest(token) {
    const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token));
    return Array.from(new Uint8Array(bytes),v=>v.toString(16).padStart(2,'0')).join('');
  }
  // Randomize once, inside the saved version. Refreshing cannot change an option's position.
  function prepareQuestion({text,key,options,kind,hint,why}){
    const choices=[...options];
    for(let i=choices.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [choices[i],choices[j]]=[choices[j],choices[i]];
    }
    return {text,key,options:choices,kind,hint,why};
  }
  function snapshot(input){
    valid(clean(input.title,72)&&Array.isArray(input.rows)&&input.rows.length>0&&input.rows.length<=30);
    const rows=input.rows.map(r=>{
      valid(r && typeof r==='object' && r.confirmed===true && !r.excluded && !r.warning,'请核对并确认每条材料');
      valid(r.questions && typeof r.questions==='object');
      return {word:r.word,meaning:r.meaning,phrase:r.phrase,example:r.example,
        source:clean(r.source,70)?r.source:'教师自拟',line:Number.isSafeInteger(r.line)?r.line:0,
        questions:Object.fromEntries(Object.keys(stages).filter(k=>r.questions[k]).map(k=>{
          const {text,key,options,kind,hint,why}=r.questions[k];
          return [k,{text,key,options,kind,hint,why}];
        }))};
    });
    rows.forEach(r=>{
      const errors=issues(r,rows);
      valid(!errors.length,errors[0]);
      for(const stage in r.questions)r.questions[stage]=prepareQuestion(r.questions[stage]);
      r.sense=sense(r.word,r.meaning);
      r.item=uid();
    });
    return {version:1,title:input.title.trim(),rows};
  }
  function project(task,events,teacher,now){
    const base=JSON.parse(task.snapshot), log=events.map(e=>JSON.parse(e.payload));
    const rows=base.rows.map(r=>({...r,versions:{first:1,retry:1,later:1}}));
    for(const e of log)if(e.type==='replace'){
      const row=rows.find(x=>x.item===e.item);
      // A new first attempt changes eligibility for subsequent stages.
      // A disputed variant must never erase a valid first attempt.
      for(const k of Object.keys(stages))if(e.stage==='first'||e.stage===k)row.versions[k]++;
      row.questions={...row.questions,[e.stage]:e.replacement};
    }
    const active=e=>rows.some(r=>r.item===e.item&&r.versions[e.stage]===e.version);
    const current=log.filter(active);
    const answers=current.filter(e=>e.type==='answer');
    const done=(row,stage)=>answers.find(a=>a.item===row.item&&a.stage===stage);
    const first=rows.filter(r=>done(r,'first'));
    const weak=first.filter(r=>!done(r,'first').ok);
    const retry=weak.filter(r=>r.questions.retry);
    const needLater=rows.filter(r=>r.questions.later);
    const mainDone=first.length===rows.length;
    const pendingFirst=rows.find(r=>!done(r,'first'));
    const pendingRetry=retry.find(r=>!done(r,'retry'));
    // Keep this scheduling calculation pure. No second write to the learner's XP or vocabulary log.
    const last=Math.max(task.created,...answers.filter(a=>a.stage!=='later').map(a=>a.at));
    const due=mainDone&&!pendingRetry&&needLater.length?
      PL_QUEUE.applyVocabResult({},'classroom',true,last).due:null;
    const pendingLater=needLater.find(r=>!done(r,'later'));
    let phase=pendingFirst?'first':pendingRetry?'retry':pendingLater?(now<due?'waiting':'later'):'end';
    const row=pendingFirst||pendingRetry||(phase==='later'?pendingLater:null);
    const q=row?.questions[phase];
    const stats={};
    for(const [stage,items] of Object.entries({first:rows,retry,later:needLater})){
      const list=answers.filter(a=>a.stage===stage);
      stats[stage]={total:items.length,count:list.length,right:list.filter(a=>a.ok).length,
        independent:list.filter(a=>a.ok&&!a.help).length,help:list.filter(a=>a.help).length};
    }
    const history=log.filter(e=>e.type==='answer').map(e=>({...e,void:!active(e),
      flagged:current.some(a=>a.type==='flag'&&a.target===e.id)}));
    const summary={id:task.id,link:task.link_id,title:base.title,revision:task.revision,created:task.created,
      phase,due,stats,history,missingRetry:weak.filter(r=>!r.questions.retry).length,
      missingLater:rows.length-needLater.length,remaining:weak.filter(r=>!done(r,'retry')?.ok).length,
      flags:current.filter(e=>e.type==='flag'),voidCount:history.filter(a=>a.void).length};
    const help=row&&current.some(e=>e.item===row.item&&e.type==='hint'&&e.stage===phase);
    if(teacher)summary.rows=rows;
    if(q&&!teacher)summary.next={item:row.item,stage:phase,kind:q.kind,text:q.text,options:q.options,
      meaning:phase!=='later'&&q.kind==='fill'?row.meaning:'',
      hint:help?q.hint:null,source:phase==='first'&&row.source.startsWith('站内专项题库')?'站内题库':'自拟练习'};
    return {summary,row,q,rows,help};
  }
  async function api(request,env,id,role,url){
    try{
      requireThat(request.method==='POST'&&request.headers.get('Origin')===url.origin,'请求来源不符',403);
      requireThat(id,'请先登录',401);
      const raw=await request.text();
      requireThat(raw.length<170000,'请拆分为更小的作业',413);
      const b=JSON.parse(raw);
      valid(b&&typeof b==='object');
      requireThat(b.account===id,'账号已变更，请重新进入',412);
      const now=Date.now(),teacher=role==='teacher';
      const db=(sql,...values)=>env.DB.prepare(sql).bind(...values);
      const all=async(sql,...v)=>(await db(sql,...v).all()).results;
      const side=teacher?'teacher':'learner';
      const roster=async tid=>{
        const data=(await readState(env,tid)).data;
        const list=JSON.parse(data['pathless-students-v1']||'[]');
        return Array.isArray(list)?list.filter(r=>r&&clean(r.id,150)&&!r.archived).map(r=>({id:r.id,name:String(r.name||'学生')})):[];
      };
      const active=async link=>{
        requireThat(typeof link==='string');
        const l=await db(`SELECT * FROM pl_links WHERE id=? AND ${side}=? AND revoked IS NULL`,link,id).first();
        requireThat(l);
        return l;
      };
      const profileOk=async l=>requireThat((await roster(l.teacher)).some(r=>r.id===l.profile),'教师档案已停用',410);
      const publicLink=l=>({id:l.id,label:l.teacher_label,...(teacher?{profile:l.profile}:{}),
        state:l.learner?'active':l.expires<=now?'expired':'pending',expires:l.expires});
      if(b.op==='invite'&&teacher){
        valid(clean(b.label,32)&&clean(b.profile,150));
        await profileOk({teacher:id,profile:b.profile});
        const token=uid(),key=await digest(token),link=uid(),expires=now+1800000;
        await db('UPDATE pl_links SET revoked=?,token_hash=NULL WHERE teacher=? AND profile=? AND learner IS NULL AND expires<=? AND revoked IS NULL',now,id,b.profile,now).run();
        const res=await db('INSERT OR IGNORE INTO pl_links(id,teacher,profile,teacher_label,token_hash,expires) VALUES(?,?,?,?,?,?)',link,id,b.profile,b.label.trim(),key,expires).run();
        requireThat(res.meta.changes,'档案已关联或有未撤销的邀请',409);
        return json({token,expires,link});
      }
      if((b.op==='inspect'||b.op==='accept')&&!teacher){
        valid(clean(b.token,72));
        const hash=await digest(b.token.trim());
        const l=await db('SELECT * FROM pl_links WHERE token_hash=? AND learner IS NULL AND revoked IS NULL AND expires>?',hash,now).first();
        requireThat(l&&l.teacher!==id,'邀请码无效、已使用或已过期',410);
        await profileOk(l);
        if(b.op==='inspect')return json({label:l.teacher_label,expires:l.expires,link:l.id});
        valid(b.confirm===true&&b.link===l.id,'请先确认教师信息');
        const res=await db('UPDATE OR IGNORE pl_links SET learner=?,token_hash=NULL WHERE id=? AND token_hash=? AND revoked IS NULL AND expires>? AND learner IS NULL',id,l.id,hash,now).run();
        requireThat(res.meta.changes,'邀请已失效或已关联该教师',409);
        return json({ok:true});
      }
      if(b.op==='revoke'){
        await active(b.link);
        await db(`UPDATE pl_links SET revoked=?,token_hash=NULL WHERE id=? AND ${side}=? AND revoked IS NULL`,now,b.link,id).run();
        return json({ok:true});
      }
      const history=async tid=>all('SELECT payload FROM pl_events WHERE task_id=? ORDER BY seq',tid);
      if(b.op==='list'){
        const profiles=teacher?await roster(id):[];
        const links=await all(`SELECT * FROM pl_links WHERE ${side}=? AND revoked IS NULL ORDER BY rowid DESC`,id);
        const tasks=[],visible=[],allowed=new Set();
        for(const l of links){
          const present=(teacher?profiles:await roster(l.teacher)).some(p=>p.id===l.profile);
          if(present||teacher)visible.push(publicLink(l));
          if(l.learner&&present)allowed.add(l.id);
        }
        if(allowed.size){
          // Read once per account, not once per assignment. Both queries enforce ownership.
          const owned=` JOIN pl_links l ON t.link_id=l.id
            WHERE l.${side}=? AND l.revoked IS NULL AND l.learner IS NOT NULL`;
          const list=await all('SELECT t.* FROM pl_tasks t'+owned+' ORDER BY t.created DESC',id);
          const events=await all('SELECT e.task_id,e.seq,e.payload FROM pl_events e JOIN pl_tasks t ON t.id=e.task_id'+owned+' ORDER BY e.task_id,e.seq',id);
          const grouped=new Map();
          for(const event of events){
            if(!grouped.has(event.task_id))grouped.set(event.task_id,[]);
            grouped.get(event.task_id).push(event);
          }
          for(const task of list)if(allowed.has(task.link_id)){
            const log=(grouped.get(task.id)||[]).filter(e=>e.seq<=task.revision);
            tasks.push(project(task,log,teacher,now).summary);
          }
        }
        return json({profiles,links:visible,tasks,now,...(teacher?{bank:classroomBank()}:{})});
      }
      if(b.op==='assign'&&teacher){
        const l=await active(b.link);
        requireThat(l.learner,'学生尚未确认邀请',409);
        await profileOk(l);
        valid(clean(b.requestId,80));
        const data=snapshot(b);
        await db(`INSERT OR IGNORE INTO pl_tasks(id,link_id,created,snapshot,request_id)
          SELECT ?,id,?,?,? FROM pl_links WHERE id=? AND teacher=? AND revoked IS NULL AND learner IS NOT NULL`,
          uid(),now,JSON.stringify(data),b.requestId,l.id,id).run();
        const saved=await db('SELECT id FROM pl_tasks WHERE link_id=? AND request_id=?',l.id,b.requestId).first();
        requireThat(saved);
        return json(saved);
      }
      valid(['answer','hint','flag','replace'].includes(b.op)&&clean(b.task,72)&&clean(b.requestId,80));
      requireThat((b.op==='replace')===teacher,'此操作不适用于当前身份',403);
      const task=await db(`SELECT t.* FROM pl_tasks t JOIN pl_links l ON t.link_id=l.id
        WHERE t.id=? AND l.${side}=? AND l.revoked IS NULL AND l.learner IS NOT NULL`,b.task,id).first();
      requireThat(task);
      await profileOk(await active(task.link_id));
      const replay=await db('SELECT payload FROM pl_events WHERE task_id=? AND event_id=?',b.task,b.requestId).first();
      if(replay)return json({ok:true,repeated:true});
      requireThat(b.revision===task.revision,conflict,409);
      const {summary,row,q,rows,help}=project(task,await history(task.id),teacher,now);
      const e={id:b.requestId,type:b.op,at:now};
      if(b.op==='replace'||b.op==='flag'){
        const orig=summary.history.find(a=>a.id===b.target&&!a.void);
        requireThat(orig&&!(!teacher&&orig.flagged),'这次作答已处理',409);
        Object.assign(e,{target:b.target,item:orig.item,version:orig.version,stage:orig.stage});
        if(teacher){
          const r=rows.find(x=>x.item===orig.item);
          const msg=checkQ(b.replacement,r.word);
          valid(!msg,msg);
          valid(b.replacement.kind===orig.kind,'替换题需保持相同能力');
          valid(!Object.values(r.questions).some(x=>norm(x.text)===norm(b.replacement.text)),'请换一个新场景');
          valid(b.confirm===true,'请确认替换题已通过核对');
          e.replacement=prepareQuestion(b.replacement);
        } else {
          valid(clean(b.reason,240),'请说明疑点');
          e.reason=b.reason.trim();
        }
      }else{
        requireThat(q&&row.item===b.item&&summary.phase===b.stage,conflict,409);
        Object.assign(e,{item:row.item,version:row.versions[b.stage],stage:b.stage});
        if(b.op==='hint')valid(!help&&b.stage!=='later','该阶段不可使用提示');
        else{
          valid(clean(b.given,150)&&(!q.options.length||q.options.includes(b.given)),'请提交有效答案');
          const ok=norm(q.key)===norm(b.given);
          Object.assign(e,{ok,given:b.given.trim(),help:!!help,key:q.key,kind:q.kind,word:row.word,
            sense:row.sense,meaning:row.meaning,phrase:row.phrase,why:q.why,question:q.text,
            sentence:q.text.replace(/_{3,}/,()=>q.key).replace(/[{}]/g,''),
            feedback:ok?'':({context:'结合上下文再辨认这个义项。',fill:'核对语境、拼写和词形。',collocation:'连读空格前后的完整搭配。'})[q.kind]});
        }
      }
      const res=await db(`INSERT OR IGNORE INTO pl_events(task_id,seq,event_id,payload)
        SELECT t.id,t.revision+1,?,? FROM pl_tasks t JOIN pl_links l ON l.id=t.link_id
        WHERE t.id=? AND t.revision=? AND l.${side}=? AND l.revoked IS NULL`,
        e.id,JSON.stringify(e),task.id,task.revision,id).run();
      if(!res.meta.changes){
        const repeat=await db('SELECT 1 FROM pl_events WHERE task_id=? AND event_id=?',task.id,e.id).first();
        requireThat(repeat,conflict,409);
      }
      return json({ok:true});
    }catch(err){
      if(err instanceof SyntaxError)return json({error:'数据格式有误'},400);
      if(err.status)return json({error:err.message},err.status);
      return json({error:'课堂服务暂不可用，请检查数据库迁移或稍后重试'},503);
    }
  }
  return {api};
})();

/* Teacher-only view derived from one active classroom link. No additional data storage. */
(() => {
  'use strict';
  const norm = x => String(x ?? '').normalize('NFKC').trim().toLowerCase().replace(/\s+/g,' ');
  const escape = x => String(x ?? '').replace(/[&<>"']/g, c =>
    ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const label = {context:'语境辨义',fill:'句子填空',collocation:'搭配补全'};
  const round = {first:'首轮',retry:'即时重测',later:'延迟验证'};
  const empty = () => ({right:0,count:0});
  const ratio = m => m.count ? m.right+'/'+m.count : '暂无';
  const keyOf = r => JSON.stringify([norm(r.word),norm(r.meaning)]);
  const valid = (obj,k) => Object.prototype.hasOwnProperty.call(obj,k);
  const byTime = (a,b) => a.answer.at-b.answer.at || a.task.created-b.task.created || a.index-b.index;

  // A later result is evidence only for the skill actually tested. A new mistake
  // after a successful delayed check reopens that skill. Hints never close it.
  function classify(skill){
    const history = skill.events.sort(byTime);
    let proof=null, concern=null, misses=0, lateMiss=false;
    for(const event of history){
      const a=event.answer;
      if(a.stage==='later' && a.ok && !a.help){
        proof=event;concern=null;misses=0;lateMiss=false;
      }else if(!a.ok || a.help){
        if(!a.ok){misses++;lateMiss=lateMiss||a.stage==='later'}
        if(!concern || !a.ok)concern=event;
      }
    }
    const latest=history[history.length-1];
    const focus=concern||proof||latest;
    const recovered=!!concern && latest!==concern && latest.answer.ok && !latest.answer.help;
    let state='待延迟验证',priority=1;
    if(!concern && proof){state='延迟独立答对';priority=0}
    else if(lateMiss){state='延迟答错';priority=6}
    else if(misses>1){state='多次答错';priority=5}
    else if(misses){
      state=recovered?'订正后待验证':round[concern.answer.stage]+'答错';
      priority=recovered?3:4;
    }else if(concern){state='用过提示';priority=2}
    return {...skill,latest,focus,priority,state,misses};
  }

  function analyze(tasks){
    const counts={independent:empty(),hinted:empty(),retry:empty(),later:empty()};
    const result={counts,skills:[],weak:[],flags:[],senses:0,pending:0};
    if(!Array.isArray(tasks)||!tasks.length)return result;
    if(!tasks[0]?.link||tasks.some(t=>t?.link!==tasks[0].link||!Array.isArray(t.rows)))return result;
    const groups=new Map(),seen=new Set(),senses=new Set(),seenTasks=new Set();
    for(const task of tasks){
      if(seenTasks.has(task.id))continue;
      seenTasks.add(task.id);
      const rows=new Map(task.rows.map(r=>[r.item,r]));
      const entries=(task.history||[]).filter(a=>!a.void);
      // A disputed prompt can affect eligibility for retesting. Quarantine the
      // entire item in this assignment while still using other valid evidence.
      const flagged=new Set(entries.filter(a=>a.flagged).map(a=>a.item));
      if(flagged.size)result.flags.push({task,count:flagged.size});
      const started=new Set();
      for(const [index,answer] of entries.entries()){
        const row=rows.get(answer.item);
        if(!row||flagged.has(row.item)||!valid(round,answer.stage)||!valid(label,answer.kind))continue;
        const eventId=JSON.stringify([task.id,row.item,answer.stage]);
        if(seen.has(eventId))continue;
        seen.add(eventId);
        if(answer.stage==='first')started.add(row.item);
        const metric=answer.stage==='first' ? (answer.help?'hinted':'independent') : answer.stage;
        counts[metric].count++;
        if(answer.ok)counts[metric].right++;
        const sense=keyOf(row),key=sense+answer.kind;
        senses.add(sense);
        if(!groups.has(key))groups.set(key,{sense,kind:answer.kind,events:[]});
        groups.get(key).events.push({task,row,answer,index});
      }
      result.pending+=task.rows.filter(r=>!flagged.has(r.item)&&!started.has(r.item)).length;
    }
    result.senses=senses.size;
    result.skills=Array.from(groups.values(),classify).sort((a,b)=>
      b.priority-a.priority||b.misses-a.misses||byTime(b.focus,a.focus));
    const selected=new Set();
    for(const skill of result.skills){
      if(skill.priority<2||selected.has(skill.sense))continue;
      result.weak.push(skill);selected.add(skill.sense);
    }
    return result;
  }

  function rows(tasks){
    return analyze(tasks).weak.slice(0,8).map(({focus:{row}})=>({
      word:row.word,meaning:row.meaning,example:row.example,phrase:row.phrase,
      line:0,source:'课堂复习 · 待编新题',confirmed:false,questions:{}
    }));
  }

  // Original prompts for oral practice, distinct from the graded questions.
  // Match a complete sense, never the spelling alone.
  const examples = new Map([
    ['charge','ask someone to pay','The gym will charge visitors $3 for a locker, but members use one for free.','谁要付钱？付给谁？把 visitors 换成 members 后，收费规则如何改变？'],
    ['maintain','keep at the same level','To maintain a depth of 40 cm, we add water whenever the level drops.','用 keep 改述。若目标从 40 cm 变成 50 cm，应该用哪个动词描述变化？'],
    ['attention','careful listening or watching','Pay attention to where the goalkeeper is standing.','用 the goalkeeper’s position 替换 where 从句。哪一个介词必须留下？'],
    ['borrow','use something that belongs to someone else and give it back','Can I borrow your scarf until the end of the match?','请以围巾主人的口吻用 lend 回答，并说明什么时候归还。'],
    ['avoid','take action to stay away from something','We left the arena early to avoid getting stuck in traffic.','把 getting stuck in traffic 换成一个名词短语，保持原意。'],
    ['require','make something a condition that must be met','Both teams require players to wear shin guards. Without them, players must sit out.','把 require 换成 encourage 后，第二句的禁赛规定还能从第一句推出吗？'],
    ['consider','think carefully about a possible choice','We could consider taking the ferry, but we have not checked the fares yet.','乘船定下来了吗？请圈出表明还在考虑的线索，并另提一个建议。'],
    ['distinguish','recognize how two things differ','The stripe on its tail helps us distinguish this fish from its close relative.','指出区分依据。用 distinguish A from B 介绍两种外观相似的东西。'],
    ['infer','reach a conclusion using clues','The soup was still warm, so we could infer that someone had left recently.','哪部分能直接观察到？哪部分是推断？再给出一种合理解释。'],
    ['reluctant','hesitant because you would prefer not to do something','Rita was reluctant to cross the bridge. She took a deep breath and stepped onto it.','她最后上桥了吗？哪一个动作体现了她最初的犹豫？'],
    ['scarce','available in smaller quantities than people need','At the festival, shade was scarce. Fifty people crowded under one tree.','从需求量和供应量各找一条线索。把场景改为雨天借伞。'],
    ['preserve','keep something from being lost or damaged','Pickling helped families preserve vegetables through the winter.','说说冬季来临前为什么要腌菜，再把这个词用于保存老照片。'],
    ['attribute','identify something as a cause of a result','Farmers attribute the smaller harvest to an unusually dry spring.','圈出结果与原因。把整句改写成以 They believe 开头的句子。'],
    ['verify','check whether a claim or detail is accurate','To verify the address, I compared the invitation with the school map.','哪两份信息被拿来对照？再举一个需要核实数字的例子。'],
    ['eligible','meeting the conditions for participation','Only residents are eligible to apply for one of the ten garden plots.','如果有 30 位居民申请，是否每人都能分到地？用英文说出理由。'],
    ['allocate','set aside part of a resource for a particular purpose','The editor can allocate one of the five pages to sport.','还剩几页？给其余版面安排用途，用 allocate 说明一次取舍。'],
    ['plausible','reasonable enough to be believed','A flat tyre was a plausible reason for the delay. We had no way to check.','说话人有多确定？找出限制确定性的线索，再补充一种可验证的证据。'],
    ['contradict','state or show something incompatible with another claim','The photos contradict his claim that the entire stadium was empty. Several fans are clearly visible.','把照片内容和原说法并排比较。请把原说法改到和照片一致。']
  ].map(([word,meaning,line,ask])=>[keyOf({word,meaning}),{line,ask}]));

  function exampleFor(skill){
    const r=skill.focus.row;
    return examples.get(skill.sense)||{line:r.example,ask:'找出能支持这一义项的线索。用自己的话解释，再给一个新例子。'};
  }
  function activity(skill){
    const r=skill.focus.row;
    const sample=exampleFor(skill);
    const use={
      context:'不展示词义。请学生先读句子，指出一条线索，再用英文解释 '+r.word+' 在这里的意思。',
      fill:'遮住句中的目标词。让学生从刚学过的词中独立填空，再读出完整句，检查词形和拼写。',
      collocation:'先听学生说出完整搭配，再请学生把「'+r.phrase+'」放进自己的句子，检查搭配。'
    }[skill.kind];
    const end={
      context:'换一个从未练过的场景，要求学生用英文释义并引用句中证据。',
      fill:'换一个句子，让学生从本课词表中独立填词，并说明词形依据。',
      collocation:'换掉搭配周围的人物和地点，遮住搭配的一部分，让学生独立补全。'
    }[skill.kind];
    return [
      ['独立回忆',use],
      [examples.has(skill.sense)?'口头例句':'复用原例',sample.line,sample.ask],
      ['迁移表达','请学生在校园、运动或旅行中任选一个场景，用 '+r.word+' 讲一段两句的小故事。让同伴或老师猜出目标词义。'],
      ['离堂检查',end+' 分开记录独立答对、提示后答对和仍需复讲。']
    ];
  }

  const durations={15:[3,5,4,3],30:[5,10,10,5],45:[7,15,15,8],60:[10,20,20,10]};
  function timing(minutes){
    let start=0;
    return (durations[minutes]||durations[15]).map(span=>{
      const s=start;start+=span;return s+'–'+start+' 分';
    });
  }

  // Longer blocks bring in distinct senses in priority order. Extra oral
  // prompts never reuse hidden future questions or reveal student responses.
  function extensions(skills){
    const targets=new Set([skills[0].sense]);
    const extra=[];
    for(const skill of skills){
      if(targets.has(skill.sense)||(!skill.priority&&skills[0].priority>0))continue;
      targets.add(skill.sense);
      const {line,ask}=exampleFor(skill), r=skill.focus.row;
      extra.push(`<div class="lp-extra" data-lp-extra="${30+extra.length*15}" hidden>
        <h4>加练 · ${escape(r.word)} · ${label[skill.kind]}</h4>
        <p class="lp-sentence" lang="en">${escape(line)}</p>
        <p>${escape(ask)}</p></div>`);
      if(extra.length===3)break;
    }
    return extra.join('');
  }

  function reportButton(task,text='查看原作业'){
    return `<button type="button" class="link" data-do="report" data-value="${escape(task.id)}">${escape(text)}</button>`;
  }
  function metric(count,title){
    return `<div><b>${ratio(count)}</b><span>${title}</span></div>`;
  }
  function note(skill,now){
    const {task,row,answer}=skill.focus;
    if(skill.priority===0)return '已有同题型延迟独立答对的记录。下节课尝试主动表达。';
    const attempts=task.history.filter(a=>a.item===row.item&&!a.void);
    const retry=attempts.find(a=>a.stage==='retry');
    const later=attempts.find(a=>a.stage==='later');
    let reason=round[answer.stage]+(answer.ok?(answer.help?'使用了提示。':'独立答对。'):(answer.help?'使用提示后仍答错。':'答错。'));
    if(answer.stage==='first'&&retry){
      reason+=label[retry.kind]+'重测'+(retry.help?'用过提示，':'')+(retry.ok?'答对。':'仍错。');
    }
    if(answer.stage==='later')return reason+'请复讲并重新安排独立验证。';
    if(answer.stage==='retry'&&row.questions?.first?.kind!==answer.kind)return reason+'请另编一道同题型新题。';
    if(!row.questions?.later)return reason+'缺少延迟题，请补编同题型新题。';
    if(!later&&task.due&&task.due<=now)return reason+'延迟验证已到期。';
    return reason+'仍待同题型独立验证。';
  }

  function evidence(skill,now){
    const {task,answer,row}=skill.focus;
    const when=new Date(answer.at).toLocaleDateString('zh-CN',{month:'short',day:'numeric'});
    const first=skill.events.filter(e=>e.answer.stage==='first');
    const errors=first.filter(e=>!e.answer.ok).length;
    return `<li>
      <div class="lp-skill"><b lang="en">${escape(row.word)}</b><span>${label[skill.kind]}</span>
        <strong class="lp-state lp-s${skill.priority}">${skill.state}</strong></div>
      <div lang="en">${escape(row.meaning)}</div>
      <p>${escape(note(skill,now))}</p>
      <div class="lp-origin"><span>${escape(task.title)} · ${escape(when)}${first.length?' · 此题型首轮错 '+errors+'/'+first.length+' 次':''}</span>
      ${reportButton(task)}</div>
    </li>`;
  }

  function html(tasks,name,serverNow=Date.now()){
    if(!tasks?.length)return '';
    const d=analyze(tasks),s=d.skills[0];
    const disputed=d.flags.reduce((n,f)=>n+f.count,0);
    const warning=disputed?`<div class="lp-alert">${disputed} 项存在争议，已暂时排除该作业相关题项的各轮记录。${reportButton(d.flags[0].task,'核对争议')}</div>`:'';
    if(!s)return `<section class="lp lp-empty">${warning}<p>收到有效首答后，这里会显示备课建议。</p></section>`;
    const {row}=s.focus;
    const c=d.counts;
    const agenda=activity(s), bounds=timing(15);
    const size=Math.min(8,d.weak.length);
    return `<section class="lp" aria-label="下节课建议">
      ${warning}
      <div class="lp-head"><span>${escape(name||'当前学生')} · 下节课</span><span>已练 ${d.senses} 个义项</span></div>
      <h3><span lang="en">${escape(row.word)}</span> · ${label[s.kind]}</h3>
      <p>${escape(note(s,serverNow))}</p>
      <details class="lp-body">
        <summary>查看教案和作答依据</summary>
        <div class="lp-controls">
          <label>课堂时长
            <select data-lp-length>${Object.keys(durations).map(m=>`<option value="${m}">${m} 分钟</option>`).join('')}</select>
          </label>
          <button type="button" data-lp-copy>复制教案</button>
        </div>
        <div role="status" class="lp-status" data-lp-status></div>
        <div data-lp-plan>
          <div class="lp-target" data-lp-target>${escape(row.word)} · ${escape(row.meaning)} · ${label[s.kind]}</div>
          <ol class="lp-agenda">${agenda.map(([title,body,question],i)=>`<li>
            <span data-lp-min>${bounds[i]}</span>
            <div><h4>${title}</h4><p${question?' class="lp-sentence" lang="en"':''}>${escape(body)}</p>
            ${question?`<p>${escape(question)}</p>`:''}
            ${i===1?extensions(d.skills):''}
            ${i===2?'<p class="lp-extra" data-lp-extra="30" hidden>把本课词串成一段对话。说完后修改一处表达，指出线索怎样帮助听者判断词义。</p><p class="lp-extra" data-lp-extra="45" hidden>写一段 60 至 80 词的英文短文，遮住目标词，请老师试填。如果有多种合理答案，补一条线索再读。</p>':''}</div>
          </li>`).join('')}</ol>
        </div>
        <div class="lp-tools">
          <h4>课堂作答依据</h4>
          ${size?`<button type="button" data-do="fromPlan">用 ${size} 个义项备新题</button>`:''}
        </div>
        ${size?'<p class="lp-instruction">只带入有错答或使用提示且仍待验证的词义材料。请另编新题并核对后布置。</p>':''}
        <div class="lp-counts">${metric(c.independent,'首轮独立')+metric(c.hinted,'首轮有提示')+metric(c.retry,'即时重测')+metric(c.later,'延迟验证')}</div>
        <p class="lp-legend">答对数 / 有效作答数 · 共 ${tasks.length} 份作业，首轮还有 ${d.pending} 题未答。重测含使用提示的作答，作废题不参与统计。</p>
        <p class="lp-legend">同义项按题型分别跟踪。延迟答错、多次出错优先。下方列出建议所依据的作业。</p>
        <ul class="lp-evidence">${d.skills.slice(0,3).map(item=>evidence(item,serverNow)).join('')}</ul>
        ${d.skills.length>3?`<details class="lp-more"><summary>其余 ${d.skills.length-3} 项作答依据</summary>
          <ul class="lp-evidence">${d.skills.slice(3).map(item=>evidence(item,serverNow)).join('')}</ul></details>`:''}
      </details>
    </section>`;
  }

  // The clipboard receives the lesson text only. Never append profiles or student answers.
  function planText(container){
    const content=[container.querySelector('[data-lp-target]').textContent];
    for(const item of container.querySelectorAll('.lp-agenda li')){
      content.push([...item.querySelectorAll('[data-lp-min],h4,p')]
        .filter(node=>!node.closest('[hidden]')).map(node=>node.textContent).join(' '));
    }
    return content.join('\n\n');
  }
  if(typeof document!=='undefined'){
    document.addEventListener('change',e=>{
      if(!e.target.matches('.lp [data-lp-length]'))return;
      const block=e.target.closest('.lp'),times=timing(e.target.value);
      block.querySelectorAll('[data-lp-min]').forEach((node,i)=>node.textContent=times[i]);
      block.querySelectorAll('[data-lp-extra]').forEach(node=>node.hidden=Number(e.target.value)<Number(node.dataset.lpExtra));
      block.querySelector('[data-lp-status]').textContent='';
    });
    document.addEventListener('click',async e=>{
      const button=e.target.closest('.lp [data-lp-copy]');
      if(!button)return;
      const block=button.closest('.lp'),status=block.querySelector('[data-lp-status]');
      const text=planText(block);
      try{
        await navigator.clipboard.writeText(text);
        if(block.isConnected)status.textContent='已复制课堂活动，未附加学生档案或作答记录。';
      }catch{
        if(!block.isConnected)return;
        status.textContent='浏览器未允许复制，请手动复制下方文字。';
        const area=document.createElement('textarea');
        area.setAttribute('aria-label','手动复制教案');
        area.readOnly=true;area.value=text;status.append(area);area.select();
      }
    });
  }
  window.PathlessLessonPlanner=Object.freeze({html,rows,analyze,timing,planText});
})();

// Reading Studio. The scored texts, distractors and evidence are authored pairs.
// Personal passages stay in this dialog's memory. Only an explicit bank action
// saves a word, with sentence context opt-in. No network service is required.
(() => {
  'use strict';
  const W = window;
  const skills = {word:'语境词义', reference:'指代关系', inference:'推理判断'};
  const keys = Object.keys(skills);
  const q = (ask, choices, right, line, hint, why) => ({ask, choices, right, line, hint, why});
  const passage = (title, text, word, reference, inference) => ({
    title, text, questions:{word,reference,inference}
  });
  // Evidence lines use the same 1-based numbering as the reading view.
  const units = [
    {id:'street', level:'基础', theme:'生活与运动', focus:'用前后的动作判断词义', main:passage(
      'A Different Kind of Goal',
      [
        'Mia wanted to join the school football club, but she had no boots.',
        'The club had a box of spare boots by the door.',
        'Players had left some extra pairs there for new members.',
        'Mia picked a red pair and wore them to practice every Tuesday.',
        'In June, the boots became too small for her.',
        'She cleaned them and put them back in the box with a note saying, “For the next player.”'
      ],
      q('What does “spare” mean here?', ['Expensive','Extra','Damaged'],1,3,
        '找出另一种描述这些球鞋数量的说法。','extra pairs 直接换了一种说法。这些球鞋是多出来、可以给别人用的。'),
      q('In “wore them to practice”, what does “them” refer to?', ['The new members','The players','The red boots'],2,4,
        '试着把候选对象放进 wore 后面，看看哪样东西可以穿在脚上。','picked a red pair 和 wore them 紧挨着。这里的 them 指刚选中的那双红球鞋。'),
      q('What does Mia most likely want to do in June?', ['Help another player get started','Sell her boots to the club','Stop new members from joining'],0,6,
        '留意球鞋最后去了哪里，以及纸条是写给谁的。','Mia 把球鞋洗干净、放回箱子，又写下 For the next player。这些行动支持她想帮助下一个人的推断。')
    ), next:passage(
      'The Last Seat',
      [
        'Noah had two tickets to a school concert.',
        'His sister was ill, so he had a spare ticket.',
        'He only needed one for himself.',
        'Outside the hall, a boy was counting coins for a ticket.',
        'Noah handed him the spare one.',
        'When the boy offered to pay, Noah smiled and pointed to a sign that said, “Please give to the music fund.”'
      ],
      q('Which meaning of “spare” fits the ticket?', ['Not needed by its owner','Only valid tomorrow','Already used'],0,3,
        '比较 Noah 拥有的票数和他自己需要的票数。','only needed one 说明有一张自己用不上。spare 在这里表示多余的、可以让给别人的。'),
      q('Who is “him” in “handed him the spare one”?', ['Noah','The boy counting coins','The concert leader'],1,4,
        '找出递票动作发生前刚出现的人。','前一句引入了正在数硬币的男孩，他是接过票的人。'),
      q('What would Noah probably like the boy to do with the money?', ['Buy a second ticket','Pay Noah’s sister','Support the music fund'],2,6,
        '男孩提出付钱时，Noah 指向了什么？','Noah 指向募捐标志，提示男孩可以把钱捐给音乐基金。文章没有说男孩已经照做。')
    )},
    {id:'market', level:'进阶', theme:'经济与选择', focus:'区分资源限制和实际选择', main:passage(
      'One Oven, Two Orders',
      [
        'At seven, a bakery received orders for bread and cakes, both due at eight.',
        'Oven time was scarce that morning.',
        'Only one oven was working, and each order needed a full hour in it.',
        'A café had already paid for the bread.',
        'The baker called the cake buyers and asked them to collect their order at nine.',
        'At eight, the café driver left with a van full of fresh bread.'
      ],
      q('What does “scarce” tell us about oven time?', ['It cost more than usual','It was easy to replace','There was not enough for both orders'],2,3,
        '把设备数量、每单所需时长和交货时间放在一起看。','一台烤箱一小时只能完成一单。scarce 指资源相对需求不足，这里并没有提供价格。'),
      q('Whom did the baker ask to come at nine?', ['The cake buyers','The café staff','The oven repair team'],0,5,
        '找出 called 的宾语，再看紧接着的 asked them。','called the cake buyers and asked them 的两个动作指向同一批人。'),
      q('Which order did the bakery actually finish first?', ['The cake order','The bread order','Both at the same time'],1,6,
        '分清推测动机的线索与证明实际结果的线索。','八点司机已经取走新鲜面包，才直接证明哪一单先完成。提前付款本身无法证明生产顺序。')
    ), next:passage(
      'Two Teams, One Court',
      [
        'The town needed a place for two basketball teams to practise before a tournament.',
        'Indoor space was scarce after a storm.',
        'There was just one safe court for both teams, and each needed the whole court.',
        'The coaches offered the early session to the visiting players.',
        'They accepted the offer and arrived at six in their blue uniforms.',
        'The local players warmed up outside until the first session ended.'
      ],
      q('What does “scarce” mean in this setting?', ['Recently repaired','Limited compared with demand','Reserved for officials'],1,3,
        '留意场地数量和两队能否共用。','只有一个安全球场，两队都需要整个场地。scarce 在这里仍表示供不应求。'),
      q('Who does “They” refer to in “They accepted the offer”?', ['The local players','The coaches','The visiting players'],2,4,
        '谁提出安排，谁接受安排？寻找收到邀请的一方。','offered ... to the visiting players 中，to 引出获邀者。下一句的 They 正是接受这个安排的客队球员。'),
      q('What did the local team give up by letting the visitors practise first?', ['Indoor practice during the early session','A place in the tournament','Its right to use the court all day'],0,6,
        '留意主队在第一时段实际上在哪里。','主队在室外热身，直到第一场训练结束。它让出的是这个时段的室内场地，文章没有说它失去了全天的使用权。')
    )},
    {id:'signal', level:'挑战', theme:'研究与判断', focus:'区分观察结果和因果解释', main:passage(
      'Do Longer Hours Work?',
      [
        'A library stayed open two hours later in May, and its weekly visitor count rose by a third.',
        'The director called the longer opening hours a plausible explanation for the increase.',
        'In her view, the idea made sense, though it had yet to be tested.',
        'A free exam workshop also began in May.',
        'It attracted sixty students every Friday afternoon, well before the old closing time.',
        'The library kept only weekly totals, with no breakdown by time of day.'
      ],
      q('What does “plausible” mean in the director’s statement?', ['Believable but not yet proven','Ruled out by the data','Already established as a fact'],0,3,
        '想一想 made sense 和 had yet to be tested 合起来限定了什么。','这个解释讲得通，但还没有经过验证。plausible 表达可信程度，没有确认因果关系。'),
      q('Which activity does “It” refer to in the sentence about sixty students?', ['The increase in visits','The exam workshop','The extension of opening hours'],1,4,
        '回到上一句，找出能吸引学生参加的具体活动。','紧前一句的 a free exam workshop 是具体活动，下一句继续交代它的参与人数。'),
      q('What prevents the library from counting how many visits occurred during the extra hours?', ['All workshops were cancelled','No students arrived on Fridays','The records lack visit times'],2,6,
        '先确定问题需要哪一种数据，再对照实际记录。','weekly totals 只能说明一周有多少访客。没有按时段拆分，就无法算出延长开放期间的访问量。')
    ), next:passage(
      'The Quiet Carriage',
      [
        'After a railway introduced a quiet carriage, complaints on the route fell by half.',
        'A reporter suggested that the new carriage was responsible for the drop.',
        'The claim sounded plausible to the editor.',
        'She found the proposed link convincing enough to investigate, but far from certain.',
        'The company had also replaced its one-click complaint form with a longer survey that same week.',
        'It required a booking code and answers to twelve questions.'
      ],
      q('How does the editor view a “plausible” claim?', ['Too strange to examine','Definitely correct','Worth considering, but uncertain'],2,4,
        '同时注意调查的意愿和对结果的保留态度。','convincing enough to investigate 和 far from certain 共同说明这个解释值得考虑，仍需要证据。'),
      q('What does “It” in the final sentence refer to?', ['The longer survey','The quiet carriage','The old one-click form'],0,5,
        '哪个新事物替换了旧表格？','replaced A with B 表示用 B 换掉 A。下一句列出的是新问卷的要求。'),
      q('Which change, apart from the quiet carriage, could make complaint figures difficult to compare across weeks?', ['A new train route','A change in how complaints were collected','A fall in ticket prices'],1,5,
        '找出另一个同时发生、会影响记录方式的变化。','同一周投诉渠道也变了。更复杂的流程可能降低提交意愿，因此投诉量下降不能单独证明乘车体验变好。')
    )}
  ];


  const h = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const known = (obj,k) => Object.prototype.hasOwnProperty.call(obj,k);
  const makeId = (unit,part,skill) => [unit.id,part,skill].join('.');
  const prompts = new Map();
  for(const unit of units)for(const part of ['main','next'])for(const skill of keys){
    prompts.set(makeId(unit,part,skill),{unit,part,skill,story:unit[part],question:unit[part].questions[skill]});
  }
  const empty = () => ({rows:{},drafts:{},last:''});
  function grade(id, answer, line, assisted=false){
    const item=prompts.get(id);
    if(!item || !Number.isInteger(answer) || answer<0 || answer>=item.question.choices.length ||
       !Number.isInteger(line) || line<1 || line>item.story.text.length)return null;
    const correct=answer===item.question.right, evidence=line===item.question.line;
    return {answer,line,assisted:!!assisted,correct,evidence,independent:correct&&evidence&&!assisted};
  }
  function unpack(raw){
    const state=empty();
    try {
      const data=JSON.parse(raw);
      for(const [id,item] of prompts){
        const r=data?.rows?.[id],d=data?.drafts?.[id];
        const g=r&&grade(id,r.answer,r.line,r.assisted);
        if(g){state.rows[id]=g;continue}
        if(d)state.drafts[id]={answer:Number.isInteger(d.answer)&&item.question.choices[d.answer]?d.answer:null,assisted:!!d.assisted};
      }
      if(prompts.has(data?.last))state.last=data.last;
    } catch { /* A blank or invalid payload has no trustworthy evidence. */ }
    return state;
  }
  function commit(state,id,line){
    const d=state.drafts[id];
    if(state.rows[id]||!d)return null;
    const row=grade(id,d.answer,line,d.assisted);
    if(row){state.rows[id]=row;delete state.drafts[id]}
    return row;
  }
  function results(state,unit,part){
    return keys.map(k=>state.rows[makeId(unit,part,k)]);
  }
  function totals(rows){
    const answered=rows.filter(Boolean);
    return {attempted:answered.length,correct:answered.filter(a=>a.correct).length,evidence:answered.filter(a=>a.evidence).length,
      independent:answered.filter(a=>a.independent).length,helped:answered.filter(a=>a.assisted).length};
  }
  function report(state){
    const rows=units.flatMap(u=>results(state,u,'main')), transfer=units.flatMap(u=>results(state,u,'next'));
    return {...totals(rows),completed:units.filter(u=>results(state,u,'main').every(Boolean)).length,total:units.length,
      transfer:totals(transfer),skills:Object.fromEntries(keys.map((k,i)=>[k,{...totals(rows.filter((_,j)=>j%3===i)),transfer:totals(transfer.filter((_,j)=>j%3===i))}]))};
  }
  // A weakness gets the first question in the unfamiliar passage. Its remaining
  // questions are still accessible, and never count towards the original score.
  function queue(state,unit,part){
    const ids=keys.filter(k=>!state.rows[makeId(unit,part,k)]);
    const priority=k=>Number(!!state.rows[makeId(unit,'main',k)]?.independent);
    if(part==='next')ids.sort((x,y)=>priority(x)-priority(y));
    return ids.map(k=>makeId(unit,part,k));
  }
  function segment(text){
    text=text.trim().replace(/\r\n?/g,'\n');
    if(!text || text.length>12000)throw Error('请粘贴 1 至 12,000 个字符，长文请分段导入。');
    const breaker=typeof Intl.Segmenter==='function'?new Intl.Segmenter('en',{granularity:'sentence'}):null;
    const lines=text.split(/\n+/).flatMap(p=>breaker?Array.from(breaker.segment(p),x=>x.segment):p.match(/[^.!?。！？]*[.!?。！？]+["”’']?|[^.!?。！？]+$/g)||[]);
    const out=lines.map(s=>s.trim()).filter(Boolean);
    if(!out.length||out.length>220)throw Error('请将文本分成不超过 220 句的片段。');
    return out;
  }
  const tags=['不懂词义','指代不明','逻辑转折','推断依据'];
  let lookupMap;
  function lookup(raw){
    const token=raw.toLowerCase().trim().replace(/’/g,"'").replace(/\s+/g,' ');
    if(!/^[a-z]+(?:[-' ][a-z]+)*$/.test(token)||token.length>70)return [];
    const phrase=W.PathlessPhraseTools, key=phrase?.resolve(token);
    if(key)return phrase.senses.get(key).map(s=>({word:key,definition:s.definition,meaning:s.meaning}));
    if(!lookupMap){
      lookupMap=new Map();
      const add=(word,definition,meaning)=>{
        if(!word||!definition)return;
        const w=word.toLowerCase(),list=lookupMap.get(w)||[];
        if(list.length<5&&!list.some(e=>e.definition===definition))list.push({word:w,definition,meaning});
        lookupMap.set(w,list);
      };
      add('spare','extra and available for someone to use','备用的，多余的');
      for(const [w,,,zh,en] of W.PathlessSkillCards||[])add(w,en,zh);
      for(const [w,en,zh] of W.PathlessOfflineDictionary||[])add(w,en,zh);
      for(const v of W.PathlessTransferBank||[])add(v.word,v.def,v.zh);
      for(const g of W.PathlessTopicGroups||[])for(const v of g.words)add(v.word,v.definition,v.meaning);
      for(const v of W.PathlessTopicVocab||[])add(v.word,v.definition,v.meaning);
    }
    const forms=[token,token.replace(/'s$/,''),token.replace(/ies$/,'y'),token.replace(/s$/,''),token.replace(/es$/,''),
      token.replace(/ied$/,'y'),token.replace(/ed$/,''),token.replace(/ed$/,'e'),token.replace(/ing$/,''),token.replace(/ing$/,'e')];
    return forms.map(w=>lookupMap.get(w)).find(Boolean)||[];
  }
  const bankKey=id=>'pathless-reading-bank-'+id;
  function saveWord(store,id,entry,sentence=''){
    if(!store||!id||!entry||!/^[a-z]+(?:[-' ][a-z]+)*$/.test(entry.word)||entry.word.length>70)throw Error('请先选择有效词条和档案。');
    const raw=store.getItem(bankKey(id));
    const bank=raw===null?{}:JSON.parse(raw);
    if(!bank||Array.isArray(bank)||typeof bank!=='object')throw Error('生词本格式异常，原记录已保留。');
    if(known(bank,entry.word))return false;
    const due=new Date();due.setDate(due.getDate()+1);
    bank[entry.word]={word:entry.word,meaning:entry.meaning||'待补充释义',definition:entry.definition||'',
      definitionSource:'Pathless',source:'证据精读',level:1,due:due.toLocaleDateString('zh-CN'),example:sentence.slice(0,400)};
    store.setItem(bankKey(id),JSON.stringify(bank));
    return true;
  }
  const teacher=()=>W.PathlessRole==='teacher';
  const storageKey='pathless-manual-self-reading-studio-v1';
  const read=()=>{
    if(teacher())return empty();
    try{return unpack(W.PathlessStorage?.getItem(storageKey))}catch{return empty()}
  };
  let active=null;
  const summary=()=>report(active?.state||read());
  const btn=(op,label,value='',cls='')=>`<button type="button" class="${cls}" data-rs="${op}" data-v="${h(value)}">${h(label)}</button>`;
  const mainBtn=(op,label,value='')=>btn(op,label,value,'rs-primary');
  const pill=(label,tone='')=>`<span class="rs-pill ${tone}">${h(label)}</span>`;
  const score=(n,label)=>`<div><strong>${h(n)}</strong><span>${h(label)}</span></div>`;
  const status=row=>!row?'未作答':row.independent?'独立双对':row.correct&&row.evidence?'提示后双对':!row.correct&&!row.evidence?'两步待复习':row.correct?'证据待复习':'判断待复习';
  const label=part=>part==='main'?'首篇':'迁移篇';
  const strategy={
    word:'把候选释义代回原句，再从别处找一个同义表达或限制条件。',
    reference:'先圈出指代词，检查前后的人物、物品和动作能否搭配。',
    inference:'用“原文明确说了什么”和“我推测了什么”两栏整理证据。'
  };
  function direction(row,skill){
    if(!row)return '待作答';
    if(row.independent)return '尝试脱离选项，用英文复述线索。';
    if(row.correct&&row.evidence)return '本题看过提示，换一篇文章再独立验证。';
    if(row.evidence)return '已经找到关键句，再检查它能支持哪一个判断。';
    if(row.correct)return '判断正确，下一步找能直接支持它的具体句子。';
    return strategy[skill];
  }
  // Each illustration has an intentional relationship to the corresponding story.
  const drawings=[
    '<circle cx="46" cy="38" r="27" fill="#f8fff7"/><path d="M46 26 57 34 53 47 39 47 35 34Z" fill="currentColor"/><path d="M46 26V11M57 34l14-4M53 47l9 12M39 47l-9 12M35 34l-14-4M27 21l10-3 4-6M51 12l6 6 9 3M20 41l7 7-1 8M72 41l-7 7 1 8M38 64l8-6 8 6"/>',
    '<path d="M17 53c-4-14 5-34 29-34s33 20 29 34q-30 9-58 0Z" fill="#fff9de"/><path d="M39 21q10 7 8 17M54 21q10 6 8 16M29 26q8 6 7 14M11 60h70"/>',
    '<path d="M12 14v46h68M22 47l17-14 13 5 19-22M27 59V48m13 11V40m13 19V45m13 14V33"/><circle cx="52" cy="38" r="5" fill="#fff"/><circle cx="39" cy="33" r="5" fill="#fff"/><circle cx="71" cy="16" r="5" fill="#fff"/>'
  ];
  function image(i){
    return `<svg class="rs-art" viewBox="0 0 92 76" aria-hidden="true" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none">${drawings[i]}</svg>`;
  }


  function open(mode){
    if(active?.dialog.open){active.dialog.focus();return}
    const dialog=document.createElement('dialog');
    dialog.id='pl-rs';dialog.setAttribute('aria-labelledby','rs-brand');
    const state=read(), preview=teacher(), previous=document.activeElement;
    const oldOverflow=document.documentElement.style.overflow;
    let page='home',id='',unit=units[0],part='main',storageFailed=!preview&&!W.PathlessStorage;
    let raw='',lines=[],selected=0,marks={},term='',senseIndex=0,saveContext=false;
    let practice=false,scratch=empty(),message='';
    const book=()=>practice?scratch:state;
    const profile=()=>preview?W.PathlessStudents?.selected?.():'self';
    const privateCount=()=>Object.values(marks).filter(Boolean).length;
    active={dialog,state};
    document.body.append(dialog);
    function save(){
      if(preview||practice)return;
      try{
        if(!W.PathlessStorage)throw Error('storage');
        W.PathlessStorage.setItem(storageKey,JSON.stringify(state));storageFailed=false;
        document.dispatchEvent(new CustomEvent('pathless-reading-progress',{detail:report(state)}));
      }catch{storageFailed=true}
    }
    function workspace(){
      if(preview)return '教师试讲 · 答题不计入学生成绩';
      if(storageFailed)return '进度暂存当前窗口，请先检查存储';
      if(!W.__PATHLESS_BOOT__?.signedIn)return '访客 · 本机共用记录';
      return '个人学习 · 同步状态见工作台';
    }
    function home(){
      const sum=report(state),last=prompts.get(state.last);
      return `<div class="rs-banner"><div>
        <div class="rs-kicker">Read for evidence</div><h2>你的判断，依据在哪一句？</h2>
        <p>先选答案，再点原文证据句。读完首篇，系统会优先用新文章检验薄弱项。</p>
        ${last?mainBtn('resume','继续 · '+last.story.title):mainBtn('unit','从基础篇开始',0)}
        </div><div class="rs-score">${score(sum.independent+'/'+sum.attempted,'首篇独立双对')+score(sum.helped,'首篇提示题')+score(sum.transfer.independent+'/'+sum.transfer.attempted,'迁移独立双对')}</div></div>
        <div class="rs-head"><h3>分级双篇练习</h3><span>完成首篇 ${sum.completed} / ${sum.total}</span></div>
        <div class="rs-cards">${units.map((u,i)=>{
          const a=results(state,u,'main').filter(Boolean).length,t=results(state,u,'next').filter(Boolean).length;
          return `<div class="rs-box rs-unit"><div class="rs-cover">${image(i)}<span>${h(u.theme)}</span></div>
            <div class="rs-info"><div>${pill(u.level)} <span>${a<3?'首篇 '+a:'迁移 '+t} / 3</span></div>
            <h3 lang="en">${h(u.main.title)}</h3><p>${h(u.focus)}</p><small>迁移篇 · ${h(u.next.title)}</small>
            ${btn('unit',a===3?'查看复盘与迁移':a?'接着读':'开始精读',i)}</div></div>`;
        }).join('')}</div>
        <div class="rs-box rs-import"><div><h3>带一篇自己的文章</h3><p>粘贴文本，标出读不懂的句子，点击单词查看站内释义。原文默认只在当前窗口保留。</p></div>
        ${btn('paste',raw?'返回我的文章':'粘贴英文材料')}</div>
        <p class="rs-note">6 篇 Pathless 原创教学短文，含 18 道判断与证据配对题。独立双对指没有使用提示、判断与证据均正确。分母为已完成的题数。</p>`;
    }
    function prompt(){
      const {story,question:f,skill}=prompts.get(id),r=book().rows[id],d=book().drafts[id]||{};
      const stage=r?'feedback':d.answer!=null?'evidence':'answer',evidence=stage==='evidence';
      const answered=r?.answer??d.answer,order=results(book(),unit,part).filter(Boolean).length;
      const guide=r?'回到原文核对':evidence?'点击最能支持你判断的一句，点击即提交。':'点选答案或按 A、B、C，再回原文找依据。';
      const title=r?(r.independent?'判断与证据都正确':status(r)):evidence?'找出关键句':'做出判断';
      const reading=`<div class="rs-box rs-paper"><div class="rs-kicker">${h(unit.theme)} · ${label(part)}</div>
        <h2 lang="en">${h(story.title)}</h2><p class="rs-note">${r?'绿色为推荐证据，琥珀色标出选错的句子。':evidence?'点选句子，或按句子编号对应的数字键':'阅读短文 · 共 '+story.text.length+' 句'}</p>
        <div class="rs-lines" lang="en">${story.text.map((s,i)=>{
          const n=i+1, tone=r?(f.line===n?'rs-good':r.line===n?'rs-miss':''):'';
          const inner=`<span>${n}</span><span>${h(s)}${r&&tone?`<small lang="zh-CN">${f.line===n?'推荐证据':'你的选择'}</small>`:''}</span>`;
          return evidence?`<button type="button" data-rs="line" data-v="${n}" class="rs-line">${inner}</button>`:`<div class="rs-line ${tone}">${inner}</div>`;
        }).join('')}</div></div>`;
      const hint=d.assisted?`<div class="rs-hint">提示 · ${h(f.hint)}</div>`:btn('hint','给我一点提示 · 计为辅助作答','','rs-quiet');
      const options=`<div class="rs-options">${f.choices.map((c,i)=>`<button type="button" data-rs="answer" data-v="${i}" aria-pressed="${answered===i}">
        <span>${'ABC'[i]}</span><span>${h(c)}</span></button>`).join('')}</div>`;
      const more=queue(book(),unit,part).length;
      const fb=r?`<div class="rs-check" role="status">
        <p>${pill(r.correct?'判断正确':'判断待订正',r.correct?'rs-ok':'rs-warn')} ${pill(r.evidence?'证据正确':'证据待订正',r.evidence?'rs-ok':'rs-warn')} ${r.assisted?pill('使用提示','rs-warn'):''}</p>
        <p>你的选择　${h(f.choices[r.answer])} · 第 ${r.line} 句</p>
        <p><b>答案　${h(f.choices[f.right])} · 第 ${f.line} 句</b></p>
        <blockquote lang="en">${h(story.text[f.line-1])}</blockquote><p>${h(f.why)}</p>
        <div class="rs-hint">${h(direction(r,skill))}</div>
        ${mainBtn('next',more?'下一题':'查看双步复盘')}</div>`:'';
      const task=`<div class="rs-box rs-task">
        <div class="rs-head">${pill(skills[skill])}<span>${practice?'重练不计分':label(part)} · ${r?order:order+1} / 3</span></div>
        <h3>${title}</h3><p class="rs-question" lang="en">${h(f.ask)}</p>
        ${r?fb:evidence?`<div class="rs-picked"><b>${'ABC'[answered]}　${h(f.choices[answered])}</b> ${btn('change','改选','','rs-quiet')}</div>`:options}
        ${r?'':`<p class="rs-guide">${guide}</p>${hint}`}</div>`;
      return `<div class="rs-layout ${evidence||r?'rs-task-first':''}">${reading}${task}</div>`;
    }
    function recap(){
      const rows=results(book(),unit,part),count=totals(rows),other=results(state,unit,'next');
      const first=part==='main',toNext=first&&other.some(r=>!r);
      const weak=keys.filter((_,i)=>rows[i]&&!rows[i].independent);
      const peek=first?unit.next.title:unit.main.title;
      const word=!preview&&W.PathlessReadingWords?.get(unit.id);
      return `<div class="rs-recap"><div class="rs-banner">
        <div><div class="rs-kicker">${practice?'重练 · 不改变首次记录':label(part)+' · 双步复盘'}</div><h2 lang="en">${h(unit[part].title)}</h2>
        <p>独立双对 ${count.independent}/${count.attempted}　使用提示 ${count.helped} 题</p></div>
        <div class="rs-score">${score(count.correct+'/3','判断正确')+score(count.evidence+'/3','证据正确')}</div></div>
        ${toNext?`<div class="rs-box rs-import"><div><h3>新文迁移 · ${h(peek)}</h3>
         <p>${weak.length?'先练 '+weak.map(k=>skills[k]).join('、')+'，再核验其余能力。':'换一个故事，再独立找出证据。'}迁移成绩单独记录。</p></div>
         ${mainBtn('transfer',other.some(Boolean)?'继续迁移':'开始迁移')}</div>`:''}
        ${word?`<div class="rs-box rs-import"><div><h3>把 ${h(word.word)} 用到新场景</h3>
           <p>加入「复习收藏」，用短文以外的例句和搭配再练。</p></div>
           ${word.saved?pill('已加入词汇收藏','rs-ok'):btn('word-pin','加入词汇收藏')}</div>`:''}
        <div class="rs-head"><h3>逐项核对</h3><span>展开查看原题</span></div>
        ${keys.map((k,i)=>{
          const r=rows[i],f=unit[part].questions[k],paired=other[i],a=results(state,unit,'main')[i];
          if(!r)return '';
          return `<details class="rs-box" ${!r.independent?'open':''}><summary>${h(skills[k])}　${pill(status(r),r.independent?'rs-ok':'rs-warn')}
          ${practice?'':`<span>${first?'迁移':'首篇'} · ${status(first?paired:a)}</span>`}</summary>
          <p lang="en">${h(f.ask)}</p><p>你的选择 · ${h(f.choices[r.answer])}　证据 ${r.line}</p>
          <p><b>答案 · ${h(f.choices[f.right])}　证据 ${f.line}</b></p>
          <blockquote lang="en">${h(unit[part].text[f.line-1])}</blockquote><p>${h(f.why)}</p><p>${h(direction(r,k))}</p>
          </details>`;
        }).join('')}
        <div class="rs-actions">${!first||other.every(Boolean)?btn('other',first?'查看迁移篇记录':'查看首篇记录'):''}
        ${btn('again','再练本篇 · 不计分')+btn('home','返回选文')}</div></div>`;
    }


    function paste(){
      return `<div class="rs-box rs-paste"><div class="rs-kicker">My text</div><h2>粘贴自己的英文材料</h2>
        <p>自动分句后，选一句标记疑点，再点词查阅站内释义。这里提供手动精读，没有自动出题或评分。</p>
        <label for="rs-private">原文 · 最多 12,000 个字符</label>
        <textarea id="rs-private" rows="10" spellcheck="false" autocomplete="off" autocapitalize="off" placeholder="Paste a passage here…">${h(raw)}</textarea>
        <p class="rs-note">仅在本窗口内处理，关闭后清空。请先去掉姓名等私人信息。重新分句会清空原标记。</p>
        <div class="rs-actions">${mainBtn('segment','开始分句')+btn('home','返回选文')}</div></div>`;
    }
    function privateArticle(){
      const id=profile(),who=preview?(id?W.PathlessStudents?.name(id):'未选择学生'):'我的生词本';
      const options=lookup(term);
      const current=options[senseIndex];
      return `<div class="rs-layout"><div class="rs-box rs-paper rs-custom"><div class="rs-head">
        <h3>我的文章</h3>${btn('edit','编辑原文','','rs-quiet')}</div><p>共 ${lines.length} 句 · 已标 ${privateCount()} 句。点击句子查看详情。</p>
        <div class="rs-lines" lang="en">${lines.map((l,i)=>`<button class="rs-line ${selected===i?'rs-good':''}" type="button" data-rs="sentence" data-v="${i}" aria-pressed="${i===selected}"><span>${i+1}</span><span>${h(l)}${marks[i]?`<small lang="zh-CN">${h(marks[i])}</small>`:''}</span></button>`).join('')}</div></div>
        <div class="rs-box rs-task rs-personal" tabindex="-1"><div class="rs-head"><h3>第 ${selected+1} 句</h3>${btn('locate','回到原句','','rs-quiet')}</div>
        <p class="rs-question" lang="en">${lines[selected].split(/([a-zA-Z]+(?:[-’'][a-zA-Z]+)*)/g).map((w,i)=>i%2?btn('word',w,w,'rs-token'):h(w)).join('')}</p>
        <div class="rs-actions">${tags.map((t,i)=>btn('tag',t,i,marks[selected]===t?'rs-primary':'')).join('')}</div>
        <p class="rs-note">可点选上方单词，也可以输入一个短语。再次点击同一标记即可取消。</p>
        <form id="rs-search"><input aria-label="查询单词或短语" maxlength="70" autocomplete="off" spellcheck="false" value="${h(term)}" placeholder="pay attention to"><button type="submit">查词</button></form>
        ${term?`<div class="rs-entry"><h3 lang="en">${h(current?.word||term)}</h3>
          ${options.length>1?`<div class="rs-actions">${options.map((_,i)=>btn('sense','词义 '+(i+1),i,senseIndex===i?'rs-primary':'')).join('')}</div>`:''}
          ${current?`<p lang="en">${h(current.definition)}</p><p>${h(current.meaning)}</p>`:'<p>站内词典暂未收录，请检查原形或手动记录待查词。</p>'}
          <label class="rs-include"><input type="checkbox" id="rs-context" ${saveContext?'checked':''}> 同时保存原句（前 400 字符）</label>
          <p class="rs-note">${preview?'教师工作区 · ':''}${h(who)}。仅主动收藏会保存。已有同名词条将保留。</p>
          ${id?mainBtn('save',current?'收藏这个词义':'收藏待查词',id):'请先在工作台选择档案。'}</div>`:''}
        </div></div>`;
    }
    function draw(keep=false){
      const old=dialog.scrollTop;
      const body={home,prompt,recap,paste,article:privateArticle}[page]();
      dialog.innerHTML=`<div class="rs-top"><div class="rs-wrap">
        <div class="rs-head"><div id="rs-brand"><b aria-hidden="true">P</b> 证据精读</div><span class="rs-status">${h(workspace())}</span></div>
        <div class="rs-actions">${page!=='home'?btn('home','选文','','rs-quiet'):''}${btn('close','关闭','','rs-quiet')}</div>
        </div></div>
        <div class="rs-wrap rs-shell" tabindex="-1"><div class="rs-mobile-status">${h(workspace())}</div><div id="rs-notice" role="status" aria-live="polite" ${message?'':'hidden'}>${h(message)}</div>${body}</div>`;
      dialog.scrollTop=keep?old:0;
      dialog.querySelector('.rs-shell').focus({preventScroll:true});
    }
    function alertUser(msg){
      const note=dialog.querySelector('#rs-notice');
      if(note){note.textContent=msg;note.hidden=false;note.scrollIntoView({block:'nearest'})}
    }
    function start(){
      const pending=queue(book(),unit,part);
      if(!pending.length){
        page='recap';if(!practice){state.last='';save()}
      }else{
        id=pending[0];book().last=id;page='prompt';save();
      }
      draw();
    }
    function search(s){
      term=s.trim().toLowerCase().replace(/’/g,"'").replace(/\s+/g,' ');
      if(!/^[a-z]+(?:[-' ][a-z]+)*$/.test(term)||term.length>70){term='';alertUser('请输入英文单词或短语。');return}
      senseIndex=0;saveContext=false;draw(true);
      dialog.querySelector('.rs-entry')?.scrollIntoView({block:'nearest'});
    }
    function action(op,v){
      const store=book(),d=store.drafts[id]||{};
      message='';
      switch(op){
        case 'close':dialog.close();return;
        case 'home':practice=false;page='home';break;
        case 'unit':unit=units[+v];part='main';practice=false;start();return;
        case 'resume':{
          const p=prompts.get(state.last);if(!p)return;
          unit=p.unit;part=p.part;id=state.last;page='prompt';practice=false;break;
        }
        case 'hint':case 'change':case 'answer':
          if(page!=='prompt'||store.rows[id])return;
          if(op==='hint')d.assisted=true;
          else d.answer=op==='answer'?Number(v):null;
          store.drafts[id]=d;save();draw(op==='hint');return;
        case 'line':
          if(page!=='prompt'||!commit(store,id,Number(v)))return;
          save();break;
        case 'next':if(store.rows[id])start();return;
        case 'transfer':practice=false;part='next';start();return;
        case 'other':practice=false;part=part==='main'?'next':'main';start();return;
        case 'word-pin':
          if(page!=='recap'||preview||!W.PathlessReadingWords)return;
          if(!W.PathlessReadingWords.pin(unit.id)){alertUser('暂时无法持久保存，请检查学习空间的存储状态。');return}
          draw(true);return;
        case 'again':practice=true;scratch=empty();start();return;
        case 'paste':page=lines.length?'article':'paste';break;
        case 'edit':page='paste';break;
        case 'segment':
          raw=dialog.querySelector('#rs-private').value;
          lines=segment(raw);selected=0;marks={};term='';saveContext=false;page='article';break;
        case 'sentence':
          selected=Number(v);term='';saveContext=false;draw(true);
          dialog.querySelector('.rs-personal').scrollIntoView({block:'nearest'});return;
        case 'locate':dialog.querySelector('.rs-line.rs-good').scrollIntoView({block:'center'});return;
        case 'word':search(v);return;
        case 'tag':marks[selected]=marks[selected]===tags[v]?'':tags[v];draw(true);return;
        case 'sense':senseIndex=Number(v);draw(true);return;
        case 'save':{
          if(!v||v!==profile())throw Error('档案发生变更，请重新打开。');
          const entry=lookup(term)[senseIndex]||{word:term};
          const saved=saveWord(W.PathlessStorage,v,entry,saveContext?lines[selected]:'');
          if(saved)document.dispatchEvent(new CustomEvent('pathless-word-saved',{detail:{id:v,word:entry.word}}));
          alertUser(saved?'已加入生词本。':'已收藏该词，原有词义和进度保持不变。');return;
        }
        default:return;
      }
      draw();
    }
    dialog.addEventListener('click',e=>{
      const b=e.target.closest('[data-rs]');
      if(!b||!dialog.contains(b))return;
      e.stopPropagation();
      try{action(b.dataset.rs,b.dataset.v)}
      catch(err){alertUser(b.dataset.rs==='segment'?err.message:'暂时无法完成操作，请检查档案和存储。原记录已保留。')}
    });
    dialog.addEventListener('submit',e=>{
      e.preventDefault();e.stopPropagation();
      if(e.target.id==='rs-search')search(e.target.querySelector('input').value);
    });
    dialog.addEventListener('input',e=>{
      if(e.target.id==='rs-private'){
        raw=e.target.value;
        // A changed draft should reopen in the editor, even if the last parsed
        // article is still present in memory.
        if(page==='paste')lines=[];
      }
      if(e.target.id==='rs-context')saveContext=e.target.checked;
    });
    dialog.addEventListener('keydown',e=>{
      e.stopPropagation();
      if(page!=='prompt'||e.repeat||e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return;
      const k=e.key.toLowerCase();
      const selector=/^[abc]$/.test(k)?'[data-rs="answer"][data-v="'+('abc'.indexOf(k))+'"]':
        /^[1-6]$/.test(k)?'[data-rs="line"][data-v="'+k+'"]':k==='enter'&&!e.target.closest('button')?'[data-rs="next"]':null;
      const b=selector&&dialog.querySelector(selector);
      if(b){e.preventDefault();b.click()}
    });
    const onChange=e=>{if(e.type!=='storage'||e.key==='pl-classroom-refresh'||e.key===null)dialog.close()};
    W.addEventListener('storage',onChange);
    W.addEventListener('pagehide',onChange);
    document.addEventListener('pathless-students-change',onChange);
    dialog.addEventListener('close',()=>{
      W.removeEventListener('storage',onChange);
      W.removeEventListener('pagehide',onChange);
      document.removeEventListener('pathless-students-change',onChange);
      raw='';lines=[];marks={};term='';dialog.replaceChildren();dialog.remove();
      document.documentElement.style.overflow=oldOverflow;
      active=null;previous?.focus?.({preventScroll:true});
    },{once:true});
    if(mode==='paste')page='paste';
    draw();dialog.showModal();document.documentElement.style.overflow='hidden';
    dialog.querySelector('.rs-shell').focus({preventScroll:true});
  }
  W.PathlessReadingStudio={open,summary};
})();

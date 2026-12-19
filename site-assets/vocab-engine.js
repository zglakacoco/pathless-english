/* Vocabulary Engine 2.0.1: canonical catalogue and evidence ledger. */
(()=>{
  'use strict';
  const W=window, VERSION='2.0.1', norm=s=>String(s??'').normalize('NFKC').toLowerCase().trim().replace(/\s+/g,' ');
  const token=s=>encodeURIComponent(norm(s));
  const aliases=new Map(), senses=new Map(), lexemes=new Map(), questions=new Map(), sources=new Map();
  const hash=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return (h>>>0).toString(36)};
  const dimensions={meaning:'词义识别',context:'语境理解',synonym:'近义替换',collocation:'搭配辨析',spelling:'拼写',listening:'听音辨词',transfer:'知识迁移',other:'未分类'};
  const reminders = {
    meaning: '先用自己的话解释这个词，再找范围和程度都相符的释义。',
    context: '读完整句，找出能判断词义的动作、结果或转折，再把选项代回原句。',
    synonym: '把候选表达代回原句，检查动作方向、语气和强弱是否保留。',
    collocation: '连读空格前后的词，检查动词接什么宾语、介词或动词形式。',
    spelling: '先回忆完整拼写，再检查容易漏写的字母和词尾。',
    listening: '先听一遍抓重音，再听一遍分辨元音和词尾，最后对应到单词。',
    transfer: '找出这个词成立必须具备的条件，再判断哪个新场景符合。'
  };
  function reminder(dimension, focus) {
    if (!reminders[dimension]) return '';
    return '<p class="mini muted"><strong>考察 · '+dimensions[dimension]+'</strong>　'+(focus || reminders[dimension])+'</p>';
  }
  function alias(word,variants=[]){const base=norm(word);if(!base)return;for(const a of variants){const v=norm(a);if(v&&v!==base&&!aliases.has(v))aliases.set(v,base);}}
  function lemma(word){let v=norm(word);const seen=new Set();while(aliases.has(v)&&!seen.has(v)){seen.add(v);v=aliases.get(v)}return v;}
  function sense({word,sourceId,definition='',meaning='',band,topicId,section,source,variants=[]}){
    alias(word,variants);const l=lemma(word);if(!l||!sourceId)return null;
    const signature=norm(definition), wid='word:'+token(l);
    const sid=sources.get(sourceId)||'sense:'+token(l)+(signature?'~'+hash(signature):'~'+token(sourceId));
    sources.set(sourceId,sid);
    if(!lexemes.has(wid))lexemes.set(wid,{id:wid,word:l,senseIds:new Set(),aliases:new Set()});
    const entry=lexemes.get(wid);entry.senseIds.add(sid);for(const a of [word,...variants])entry.aliases.add(norm(a));
    if(!senses.has(sid))senses.set(sid,{id:sid,wordId:wid,word:l,meaning,definition,band,topicId,section,source,sourceIds:new Set()});
    const canonical=senses.get(sid);if(canonical.wordId!==wid||(signature&&norm(canonical.definition)!==signature))throw Error('Conflicting sense ID: '+sid);canonical.sourceIds.add(sourceId);
    return senses.get(sid);
  }
  function question(s,qid,dimension,source){if(!s||!qid)return null;const id='question:'+token(qid), old=questions.get(id);if(old){if(old.senseId!==s.id||old.dimension!==dimension)throw Error('Conflicting question ID: '+id);return old;}
    const q={id,senseId:s.id,wordId:s.wordId,dimension:dimensions[dimension]?dimension:'other',source};questions.set(id,q);return q;}
  function contextDimension(x,q){const kind=q.qtype||q.kind;if(kind==='definition')return 'meaning';if(kind==='fill')return 'context';if(kind==='transfer')return 'transfer';if(kind==='synonym')return x.kind==='weekly'?'synonym':'context';return /closest in meaning|same meaning|almost the same meaning/i.test(q.prompt||q.question||'')?'synonym':'context';}
  function topic(x){const s=sense({word:x.word,sourceId:x.group||x.id,definition:x.definition,meaning:x.meaning,band:x.band,topicId:x.topicId,section:x.section,source:x.source,variants:x.aliases});for(const q of x.questions||[])question(s,q.id,contextDimension(x,q),'topic');return s;}
  function registerContext(x,q){if(x.kind==='subject'||!x.word)return null;if(x.kind==='weekly'||x.kind==='topic'){const s=topic(x);return question(s,q.qkey||q.id,contextDimension(x,q),'topic');}
    const s=sense({word:x.word,sourceId:x.group||x.id,definition:x.definition,meaning:x.meaning,band:x.band,source:x.source});
    const dimension=x.kind==='import'?contextDimension(x,q):q.qkey?.endsWith('-synonym')?'synonym':'context';return question(s,q.qkey||q.id,dimension,'context');}
  const practiceDimension={'听音辨词':'listening','拼写':'spelling','词义识别':'meaning','语境理解':'context','近义替换':'synonym','语境填空':'context','语境多义':'context','知识迁移':'transfer','搭配辨析':'collocation'};
  function registerPractice(q){const s=sense({word:q.word,sourceId:'assessment:'+(q.id.startsWith('extra-')||q.id.endsWith('-c')?q.id:q.word),band:q.band,source:'专项自测'});return question(s,'assessment:'+q.id,practiceDimension[q.type]||'other','assessment');}
  function registerLegacy(w,type){const s=sense({word:w.word,sourceId:'legacy:'+w.word,definition:w.gloss,meaning:w.meaning,band:w.band,source:'基础词库'});return question(s,'legacy:'+w.word+':'+type,({english:'meaning',fill:'context',spell:'spelling',listen:'listening'})[type]||type,'legacy');}
  function catalogue(){const all=(W.PathlessTopicGroups||[]).flatMap(g=>g.words);for(const x of all)alias(x.word,x.aliases||[]);for(const x of all)topic(x);for(const x of W.PathlessWeeklyVocab||[])topic(x);for(const row of W.PathlessContextCorpus||[]){const [word,band,domain,meaning,definition,,,,]=row;const s=sense({word,sourceId:'v-'+word,meaning,definition,band,source:domain});const passages=row[7]||[];passages.forEach((_,i)=>{question(s,'v-'+word+'-'+i+'-synonym','synonym','context');question(s,'v-'+word+'-'+i+'-fill','context','context')});}for(const x of W.PathlessSourceCorpus||[])registerContext(x,x);for(const a of W.PATHLESS_VOCAB||[])for(const t of ['meaning','context','fill','english','spell','listen'])registerLegacy({word:a[0],meaning:a[1],gloss:a[2]},t);for(const q of W.PathlessAssessmentCorpus||[])registerPractice(q);return {lexemes,senses,questions};}
  const key=id=>'pathless-manual-'+id+'-engine-201';
  const empty=()=>({v:VERSION,totals:{},bySense:{},recent:[]});
  function read(id){if(!id)return empty();try{const d=JSON.parse(W.PathlessStorage.getItem(key(id)));return d?.v===VERSION&&d.totals&&Array.isArray(d.recent)?d:empty()}catch{return empty()}}
  // [independent correct, independent incorrect/unknown, assisted correct, retry correct, retry wrong, assisted incorrect].
  function record(id,q,{correct=false,assisted=false,retry=false,unknown=false}={}){if(!id||!q)return;const d=read(id), k=q.dimension, a=d.totals[k]||(d.totals[k]=[0,0,0,0,0,0]);const slot=retry?(correct?3:4):assisted?(correct?2:5):(correct?0:1);a[slot]++;
    // Atlas retains compact per-word skill counters in its own workspace record.
    // Keep legacy totals and recent answers without duplicating 8,000 sense objects.
    if(q.source!=='atlas'&&q.source!=='depth'){d.bySense||={};const b=d.bySense[q.senseId]||(d.bySense[q.senseId]={}), v=b[k]||(b[k]=[0,0,0,0,0,0]);v[slot]++}d.recent.unshift([q.id,q.senseId,q.wordId,k,Date.now(),slot,unknown?1:0,assisted?1:0]);d.recent=d.recent.slice(0,200);W.PathlessStorage.setItem(key(id),JSON.stringify(d));}
  function report(id){const d=read(id);return Object.entries(dimensions).filter(([k])=>k!=='other').map(([k,label])=>{const a=d.totals[k]||[0,0,0,0,0,0],n=a[0]+a[1];return {key:k,label,independent:a[0],incorrect:a[1],assisted:a[2],assistedIncorrect:a[5],retry:a[3]+a[4],total:a.reduce((s,x)=>s+x,0),sample:n,accuracy:n?Math.round(a[0]/n*100):null};});}
  function legacyCounts(id){const get=k=>{try{return JSON.parse(W.PathlessStorage.getItem(k))||{}}catch{return {}}};const p=get('pathless-assessment-'+id),v=get('pathless-manual-'+id+'-vocab-v2'),c=get('pathless-manual-'+id+'-context-v1');return {assessment:p.total||0,basic:Object.values(v).reduce((n,r)=>n+(r.attempts||0),0),context:Object.values(c).reduce((n,r)=>n+(r.attempts||0),0)};}
  function mastery(id){
    const evidence=read(id), rows=[];
    for(const [senseId,skills] of Object.entries(evidence.bySense||{})){
      const sense=senses.get(senseId);
      for(const [skill,counts] of Object.entries(skills)){
        const events=evidence.recent.filter(e=>e[1]===senseId&&e[3]===skill&&e[5]<2);
        const successes=events.filter(e=>e[5]===0);
        const varied=new Set(successes.map(e=>e[0])).size>=2;
        const delayed=successes.some(e=>successes[0][4]-e[4]>=7*86400000);
        let status='待独立验证';
        if(counts[0]+counts[1]>0)status='初步识别';
        if(events[0]?.[5]===1||counts[1]>counts[0])status='需要巩固';
        else if(varied&&counts[0]>=3&&counts[0]>=3*counts[1])status=delayed?'跨周验证通过':'跨题验证通过';
        rows.push({word:sense?.word||decodeURIComponent(senseId.slice(6).split('~')[0]),meaning:sense?.meaning||sense?.definition||'',skill:dimensions[skill],status,count:counts[0]+counts[1],last:events[0]?.[4]||0});
      }
    }
    return rows.sort((a,b)=>b.last-a.last);
  }
  // The adaptive studio shares the existing ledger and uses stable, sense-specific IDs.
  function registerTrail(r,q){
    const s=sense({word:r.word,sourceId:'trail:'+r.key,definition:r.def,meaning:r.zh,source:r.source,band:r.level});
    const dimension=q.type==='recall'?'spelling':['contrast','sense','cloze'].includes(q.type)?'context':q.type;
    return question(s,'trail:'+r.key+':'+q.type+(r.atlas||r.depth?':'+r.questions.indexOf(q):''),dimension,r.depth?'depth':r.atlas?'atlas':'trail');
  }
  W.PathlessVocabEngine={registerTrail,VERSION,reminder,catalogue,registerContext,registerPractice,registerLegacy,record,report,legacyCounts,read,dimensions,lemma,mastery,modelVersion:'2.0.2'};
})();

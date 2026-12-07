// Gap-word question bank (muse, checked by Grok, 2026-12-07).
// Rows live in backfill-bank.json and are fetched only when a page needs them, so first paint is not slowed.
// Row format matches practice.js WORDS: [word, 中文释义, sentence with [word], synonym, fill stem with ___, fill answer, band]
// plus an 8th field: part of speech of the tested sense (n/v/adj/adv/prep/pron/det, from muse's POS table).
(function(){
  let rows=null,loading=null,byWord=new Map();
  const plain=s=>s.replace(/[\[\]]/g,'');
  function load(){
    if(rows)return Promise.resolve(rows);
    return loading||(loading=fetch('/backfill-bank.json').then(r=>r.ok?r.json():[]).catch(()=>[]).then(list=>{
      groups=null;rows=Array.isArray(list)?list.filter(r=>Array.isArray(r)&&(r.length===7||r.length===8)):[];
      byWord=new Map(rows.map(r=>[r[0].toLowerCase(),r]));
      return rows;
    }));
  }
  // three wrong options, never equal to the answer: same part of speech and band first,
  // then same part of speech in any band, then same band, then anything (so the answer can't be spotted by word class)
  let groups=null;
  function group(key){
    if(!groups){groups=new Map();const add=(k,r)=>{if(!groups.has(k))groups.set(k,[]);groups.get(k).push(r)};for(const r of rows){add('pb:'+r[7]+':'+r[6],r);add('p:'+r[7],r);add('b:'+r[6],r);add('all',r)}}
    return groups.get(key)||[];
  }
  function wrong(row,col){
    const out=[],seen=new Set([row[col]]);
    const keys=row[7]?['pb:'+row[7]+':'+row[6],'p:'+row[7],'b:'+row[6],'all']:['b:'+row[6],'all'];
    for(const k of keys){
      const g=group(k);
      for(let tries=0;tries<g.length*2&&tries<200;tries++){
        const x=g[Math.floor(Math.random()*g.length)];const v=x[col];
        if(x!==row&&v&&!seen.has(v)){seen.add(v);out.push(v);if(out.length===3)return out}
      }
    }
    return out;
  }
  // Practice items, same shape and wording as practice.js builds for WORDS rows.
  function practiceItems(){
    const out=[];
    for(const row of rows||[]){
      const [w,meaning,sentence,syn,blank,answer,band]=row;
      out.push(
        {id:'bf-'+w+'-d',word:w,type:'词义识别',stem:`[${w}]`,question:'请选择最准确的基本词义。',options:[meaning,...wrong(row,1)],answer:meaning,explanation:`${w}：${meaning}。例句：${plain(sentence)}`,band},
        {id:'bf-'+w+'-c',word:w,type:'语境理解',stem:sentence,question:'结合上下文，高亮单词是什么意思？',options:[meaning,...wrong(row,1)],answer:meaning,explanation:`在该语境中，${w} 表示「${meaning}」。可用上下文判断，而不只是记住孤立词义。`,band},
        {id:'bf-'+w+'-s',word:w,type:'近义替换',stem:sentence,question:'哪个词最接近高亮单词在当前句中的含义？',options:[syn,...wrong(row,3)],answer:syn,explanation:`在这个语境中，${syn} 与 ${w} 的意思相近。替换时还需留意词形与语法。`,band},
        {id:'bf-'+w+'-f',word:w,type:'语境填空',stem:blank,question:'哪个单词最适合填入空白处？',options:[answer,...wrong(row,5)],answer,explanation:`正确答案是 ${answer}。${blank.replace('___',answer)} ｜ ${meaning}`,band}
      );
    }
    return out;
  }
  // Reading key-word questions, same shape as topic-vocab questions ({kind,passage,prompt,answer,distractors,explanation}).
  function reading(word){
    const row=byWord.get(String(word||'').toLowerCase());if(!row)return null;
    const [w,meaning,sentence,syn,blank,answer]=row;
    const explanation=`${w}：${meaning}。例句：${plain(sentence)}`;
    const make=(kind,passage,prompt,ans,col)=>({id:'bf-'+w+'-'+kind,word:w,kind,passage,prompt,answer:ans,distractors:wrong(row,col),explanation});
    return [
      make('synonym',sentence.replace(/\[([^\]]+)\]/,'{$1}'),'Which word is closest in meaning to the highlighted word?',syn,3),
      make('fill',blank,'Which word or phrase best completes the sentence?',answer,5),
      make('definition','',`哪个单词的意思是「${meaning}」？`,w,0)
    ];
  }
  window.PathlessBackfill={load,practiceItems,reading,has:w=>byWord.has(String(w||'').toLowerCase())};
})();

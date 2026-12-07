// Gap-word question bank (muse, checked by Grok, 2026-12-07).
// Rows live in backfill-bank.json and are fetched only when a page needs them, so first paint is not slowed.
// Row format matches practice.js WORDS: [word, 中文释义, sentence with [word], synonym, fill stem with ___, fill answer, band]
(function(){
  let rows=null,loading=null,byWord=new Map();
  const shuffle=a=>{const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b};
  const plain=s=>s.replace(/[\[\]]/g,'');
  function load(){
    if(rows)return Promise.resolve(rows);
    return loading||(loading=fetch('/backfill-bank.json').then(r=>r.ok?r.json():[]).catch(()=>[]).then(list=>{
      rows=Array.isArray(list)?list.filter(r=>Array.isArray(r)&&r.length===7):[];
      byWord=new Map(rows.map(r=>[r[0].toLowerCase(),r]));
      return rows;
    }));
  }
  // three wrong options from the same band (falls back to all rows), never equal to the answer
  function wrong(row,col){
    const same=rows.filter(x=>x!==row&&x[6]===row[6]);
    const pool=(same.length>=4?same:rows.filter(x=>x!==row)).map(x=>x[col]).filter(x=>x&&x!==row[col]);
    return shuffle([...new Set(pool)]).slice(0,3);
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

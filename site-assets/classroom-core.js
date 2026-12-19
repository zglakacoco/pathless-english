// Shared validation and CSV parsing. No identity, storage or model dependencies.
const PLCore = (() => {
  const norm = value => String(value ?? '').normalize('NFKC').trim().toLowerCase().replace(/\s+/g, ' ');
  const clean = (v, max) => typeof v === 'string' && v.trim().length > 0 && v.length <= max;
  const kinds = {context:'语境辨义', fill:'句子填空', collocation:'搭配补全'};
  const stages = {first:'首轮练习', retry:'变式重测', later:'延迟验证'};
  function sense(word, meaning) {
    // Use the same definition signature as PathlessVocabEngine, without changing legacy IDs.
    let h=2166136261;
    for(const c of norm(meaning)) h=Math.imul(h^c.charCodeAt(0),16777619);
    return 'sense:'+encodeURIComponent(norm(word))+'~'+(h>>>0).toString(36);
  }
  function csv(raw, limit=30) {
    raw=raw.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n');
    const first=raw.split('\n')[0], sep=first.includes('\t')?'\t':first.includes('|')?'|':',';
    const records=[];
    let line=1, start=1, quoted=false, cell='', row=[];
    for(let i=0;i<=raw.length;i++) {
      const c=raw[i]??'\n';
      if(c==='"' && quoted && raw[i+1]==='"'){cell+='"';i++;continue}
      if(c==='"' && (quoted || !cell.trim())) {quoted=!quoted;continue}
      if(!quoted && (c===sep||c==='\n')){
        row.push(cell.trim());cell='';
        if(c==='\n'){
          if(row.some(Boolean)) records.push({cells:row,line:start});
          row=[];start=line+1;
        }
      } else cell+=c;
      if(c==='\n')line++;
    }
    if(quoted)throw Error('引号未闭合，请检查第 '+start+' 行。');
    const labels=records[0]?.cells.map(norm)??[];
    const headers=[['word','单词','词条'],['meaning','definition','释义','义项'],['example','例句'],['phrase','collocation','搭配']];
    const columns=headers.map(keys=>labels.findIndex(k=>keys.includes(k)));
    const named=columns[0]>=0;
    if(named)records.shift();
    if(!records.length||records.length>limit)throw Error('一次请输入 1 至 '+limit+' 条记录。');
    return records.map(({cells,line})=>{
      const [word,meaning,example,phrase]=columns.map((index,i)=>cells[named?index:i]||'');
      return {line,word,meaning,example,phrase,source:'导入材料',confirmed:false,
        warning:cells.length>(named?labels.length:4)?'列数过多，请检查逗号或引号':'',questions:{}};
    });
  }
  function checkQ(q,word) {
    if(!q || !Object.prototype.hasOwnProperty.call(kinds,q.kind))return '缺少题目';
    if(!clean(q.text,600)||!clean(q.key,130)||!clean(q.why,400)||!clean(q.hint,180))return '请补齐题干、答案、提示和解析并检查长度';
    const opts=q.options;
    if(!Array.isArray(opts)||opts.some(v=>!clean(v,130)))return '检查选项内容';
    const n=({context:4,fill:0,collocation:3})[q.kind];
    if(opts.length!==n||new Set(opts.map(norm)).size!==n||(n&&!opts.includes(q.key)))return '选项应互不相同，且包含唯一的标准答案';
    if(q.kind==='context') {
      if(!q.text.includes('{'+word+'}')||q.text.match(/[{}]/g)?.length!==2)return '用 {目标词} 在语境中标记一次';
      if(norm(q.text).includes(norm(q.key)))return '题干包含答案释义';
    } else {
      if(q.text.match(/_{3,}/g)?.length!==1)return '用 ___ 标出一个空格';
      if(q.kind==='fill' && (norm(word)!==norm(q.key)||norm(q.text).split(/[^a-z'-]+/).includes(norm(word))))return '请遮住目标词，答案用词条原形';
      if(q.kind==='collocation'&&!norm(q.text).includes(norm(word)))return '请在搭配题中保留目标词';
      if(/_{3,}\s+(?:(?:close|careful|special|more|full)\s+)?attention\s+to\b/i.test(q.text)
         && ['give','pay'].every(v=>opts.map(norm).includes(v)))return 'pay 和 give 都可成立，请改考介词 to';
    }
    return '';
  }
  function issues(r,rows) {
    const problems=[];
    if(r.warning)problems.push(r.warning);
    if(!clean(r.word,48)||!/^[a-z]+(?:[-' ][a-z]+)*$/i.test(r.word))problems.push('拼写待核对');
    if(!clean(r.meaning,160))problems.push('补充义项');
    if(!clean(r.example,600))problems.push('补充例句');
    if(!clean(r.phrase,120))problems.push('补充搭配');
    if(rows.some(other=>other!==r&&!other.excluded&&norm(other.word)===norm(r.word)&&norm(other.meaning)===norm(r.meaning)))problems.push('相同义项重复');
    const seen=new Set();
    for(const k of Object.keys(stages)){
      const q=r.questions?.[k];
      if(!q&&k!=='first')continue;
      const problem=checkQ(q,r.word);
      if(problem)problems.push(stages[k]+' · '+problem);
      else if(seen.has(norm(q.text)))problems.push('请更换变式的语境');
      else seen.add(norm(q.text));
    }
    if(r.questions?.later && r.questions.later.kind!==r.questions?.first?.kind)problems.push('延迟题请保持首轮题型');
    return problems;
  }
  return {norm,sense,clean,csv,kinds,stages,checkQ,issues};
})();

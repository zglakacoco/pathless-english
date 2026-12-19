/* User-reviewed sets. Only names and confirmed catalogue IDs are persisted.
   The clipboard, unmatched tokens and any extra columns stay out of storage. */
(() => {
  'use strict';
  const E=window.PathlessTrailEngine;
  const MAX_ROWS=100;
  function match(raw,lib){
    if(typeof raw!=='string'||raw.length>64000)throw Error('请分批导入，每批不超过 64,000 个字符。');
    raw=raw.replace(/^\uFEFF/,'').replace(/^\s*\n/,'').trimEnd();
    if(!raw.trim())throw Error('先粘贴单词，或选择一个文本文件。');
    if(raw.includes('\uFFFD')||raw.includes('\0'))throw Error('文件编码无法识别。请另存为 UTF-8 文本，或直接粘贴。');
    // A single plain line is a list. A table takes the word column or first column.
    if(!/[\n\r\t"|]/.test(raw))raw=raw.replace(/[,，;；、]+/g,'\n');
    if(!/[\n\r]/.test(raw)&&E.normal(raw)==='word')raw='word\nword';
    const rows=PLCore.csv(raw,MAX_ROWS);
    const lookup=new Map();
    for(const r of lib)for(const spelling of [r.word,...(r.aliases||[])]){
      const k=E.normal(spelling);
      if(!lookup.has(k))lookup.set(k,[]);
      if(!lookup.get(k).includes(r))lookup.get(k).push(r);
    }
    const seen=new Map();
    return rows.map(({line,word})=>{
      const token=word.replace(/^\s*\d+[.)、]\s*/,'').trim();
      const k=E.normal(token);
      const choices=(lookup.get(k)||[]).slice().sort((a,b)=>Number(!!b.depth)-Number(!!a.depth)||Number(!!b.atlas)-Number(!!a.atlas));
      const id=choices.map(x=>x.key).join('|')||k;
      const duplicate=seen.get(id);
      if(id&&!duplicate)seen.set(id,line);
      return {line,token,duplicate,choices:duplicate?[]:choices};
    });
  }
  const unique=keys=>[...new Set(keys)];
  function editor({lib,state,view,html,btn,show,persist,start,busy}){
    const byKey=new Map(lib.map(r=>[r.key,r]));
    const nameFor=id=>state.lists.find(x=>x.id===id);
    let draft=null;
    const currentList=()=>nameFor(draft?.id);
    const button=(action,text,id='',color='tr-btn')=>btn('list-'+action,text,id,color);
    const link=(action,text,id='')=>button(action,text,id,'tr-link');
    const title=()=>draft?.rows?'核对要练的词义':draft?.id?'编辑词表':'创建词表';
    function saved(){
      const now=Date.now();
      const sets=state.lists.map(item=>{
        const keys=item.keys.filter(k=>byKey.has(k));
        const used=keys.filter(k=>state.stats[k]);
        const due=used.filter(k=>state.stats[k].due<=now).length;
        const fresh=keys.length-used.length;
        const weak=used.filter(k=>state.stats[k].weak).length;
        const label=fresh+due?'开始练习':'提前复习';
        return `<section class="tr-set"><div class="tr-line"><h3>${html(item.name)}</h3>${busy()?'':link('edit','编辑',item.id)}</div>
          <p>${html(keys.slice(0,7).map(k=>byKey.get(k).word).join('　'))}${keys.length>7?' …':''}</p>
          <progress max="${keys.length||1}" value="${used.length}" aria-label="练过的义项"></progress>
          <div class="tr-line"><span>练过 ${used.length}/${keys.length} · 需巩固 ${weak} · 到期 ${due}</span>
          ${!busy()&&keys.length?button('go',label,item.id):''}</div></section>`;
      }).join('');
      return `<div class="tr-line"><h2>我的词表</h2>${link('library','选词与进度')}</div>
        <p class="tr-note">把课本、作业或考纲中的词整理成一组。每轮最多 5 个词，只有选中的义项会出题。</p>
        ${busy()?'':`<div class="tr-actions">${button('new','新建词表')}${link('demo','试用示例词表')}</div>`}
        ${busy()?'<p class="tr-note">还有一轮进行中。完成后可新建、编辑或练习词表。</p>'+btn('start','继续上次练习','','tr-btn tr-pale'):''}
        ${sets||'<p class="tr-empty">还没有保存的词表。试用示例，看看如何核对多义词和拼写疑点。</p>'}
        <p class="tr-note">不同词表共用同一义项的进度。提前复习不会改变原来的间隔。</p>`;
    }
    function form(){
      return `<label class="tr-field">词表名称<input id="tr-list-name" maxlength="38" autocomplete="off" placeholder="例如 第 3 单元" value="${html(draft.name)}"></label>
        <label class="tr-field">粘贴单词或手动转录<textarea id="tr-raw" rows="7" maxlength="64000" spellcheck="false" placeholder="charge&#10;attention&#10;maintain">${html(draft.raw)}</textarea></label>
        <p class="tr-note">每行一词或短语，单行也可用逗号分隔。表格读取 word 或单词列，无表头时只取首列。每次最多 ${MAX_ROWS} 行。</p>
        <label class="tr-file">打开本机 TXT、CSV 或 TSV 文件<input id="tr-local" type="file" accept=".txt,.csv,.tsv"></label>
        <p class="tr-note">Excel 可直接复制单元格。照片请手动转录。只匹配现有练习，未接入照片识别或自动出题。确认后仅保存名称和义项，不保存原文件和其他列。</p>
        <div class="tr-actions">${button('check','先核对词义')}${link('demo','填入示例')}</div>`;
    }
    function review(){
      const rows=draft.rows;
      const unknown=rows.filter(x=>!x.choices.length&&!x.duplicate);
      const multi=rows.filter(x=>x.choices.length>1).length;
      const duplicates=rows.filter(x=>x.duplicate);
      const rejected=unknown.map(x=>'第 '+x.line+' 行 · '+(x.token||'缺少单词')).join('，');
      const repeated=duplicates.map(x=>'第 '+x.line+' 行与第 '+x.duplicate+' 行').join('，');
      return `<p class="tr-note">${html(draft.name)} · ${rows.length} 行 · ${multi} 个词有多个义项，需手动选择。可以同时勾选，同一个词的不同义项会分轮练习。</p>
        ${unknown.length?' <div class="tr-hint"><b>未匹配，不会出题</b><br>'+html(rejected)+'。检查拼写，或留待老师补充题目。</div>':''}
        ${duplicates.length?'<p class="tr-note">已合并重复项 · '+html(repeated)+'</p>':''}
        <p class="tr-note">单一匹配默认选中。核对时看过释义的词，保存后 30 分钟内作答会计为辅助练习。单词来自你的输入，题目来自站内题库，未核验考纲。</p>
        ${rows.filter(x=>x.choices.length).map(x=>{
          const multi=x.choices.length>1;
          return `<section class="tr-row"><div class="tr-line"><b lang="en">${html(x.token)}</b><span>${multi?'选词义 · 可多选':'单一匹配'}</span></div>
            ${x.choices.map(r=>`<div class="tr-row-choice"><label><input type="checkbox" data-list-key="${html(r.key)}" ${draft.selected.has(r.key)?'checked':''} aria-label="${html(r.word+' '+(multi?r.zh+' '+r.source:'选入词表'))}"><span>
             ${multi||draft.revealed.has(r.key)?html(r.zh)+' · '+html(r.def):html(r.word)}<small>${html(r.source)} · ${r.atlas?r.extra?'独立新句':'辨义与填空':r.depth?'多义对比':r.custom?'多场景':'语境与拼写'}</small></span></label>
             ${multi||draft.revealed.has(r.key)?'':link('reveal','看释义',r.key)}</div>`).join('')}</section>`;
        }).join('')}
        <div class="tr-actions tr-save"><strong id="tr-selected" role="status">选中 ${draft.selected.size} 个义项</strong>
          ${button('save','确认保存')}${link('back','返回修改')}</div>`;
    }
    function render(){
      if(!draft)return saved();
      return `<div class="tr-line"><h2>${title()}</h2>${link('home','我的词表')}</div>
      <p id="tr-list-error" role="alert" tabindex="-1"></p>${draft.rows?review():form()}`;
    }
    function warn(msg){
      const box=view.querySelector('#tr-list-error');
      if(box){box.textContent=msg;box.focus()}
    }
    function action(op,id){
      switch(op){
        case 'home':draft=null;break;
        case 'new':draft={name:'',raw:''};break;
        case 'demo':draft={name:'示例 · 期末练习',raw:'charge\nattention\nmaintain\nscarce\nplausible\npr?gress\nattention'};break;
        case 'edit':{
          const item=nameFor(id);if(!item)return;
          draft={id,name:item.name,raw:unique(item.keys.map(k=>byKey.get(k)?.word).filter(Boolean)).join('\n')};break;
        }
        case 'check':{
          draft.name=view.querySelector('#tr-list-name').value.trim();
          draft.raw=view.querySelector('#tr-raw').value;
          if(!draft.name)return warn('先给词表取个名字，方便下次找到。');
          if(state.lists.some(x=>x.id!==draft.id&&E.normal(x.name)===E.normal(draft.name)))return warn('已有同名词表，请换一个名字或编辑原词表。');
          if(!draft.id&&state.lists.length>=24)return warn('最多可保存 24 组词表。请编辑已有词表。');
          try{draft.rows=match(draft.raw,lib)}catch(e){return warn(e.message)}
          const prior=draft.selected||new Set(currentList()?.keys||[]);
          const all=draft.rows.flatMap(x=>x.choices);
          draft.selected=new Set(all.filter(r=>prior.has(r.key)).map(r=>r.key));
          for(const x of draft.rows)if(x.choices.length===1&&!draft.reviewed?.has(x.choices[0].key))draft.selected.add(x.choices[0].key);
          draft.reviewed=new Set(all.map(r=>r.key));
          draft.revealed=new Set(draft.rows.filter(x=>x.choices.length>1).flatMap(x=>x.choices.map(r=>r.key)));
          // A preview is provisional. Persist only the selected senses on confirmation.
          break;
        }
        case 'reveal':draft.revealed.add(id);show(false);return;
        case 'back':draft.rows=null;break;
        case 'save':{
          if(!draft?.rows||!draft.selected.size)return warn('请至少勾选一个可练习的义项。');
          if(draft.id&&state.round?.scope==='list:'+draft.id&&busy())return warn('此词表正在练习。请先完成本轮，原进度已保留。');
          const item={id:draft.id||Date.now().toString(36),name:draft.name,keys:[...draft.selected]};
          E.expose(state,item.keys.filter(k=>draft.revealed.has(k)),Date.now());
          state.lists=[item,...state.lists.filter(x=>x.id!==item.id)];
          persist();draft=null;break;
        }
        case 'go':if(nameFor(id)&&!busy())start('list:'+id);return;
        default:return;
      }
      show();
    }
    async function change(el){
      const key=el.dataset.listKey;
      if(key&&draft?.reviewed?.has(key)){
        if(el.checked)draft.selected.add(key);else draft.selected.delete(key);
        view.querySelector('#tr-selected').textContent='选中 '+draft.selected.size+' 个义项';
      }
      if(el.id!=='tr-local'||!draft||!el.files?.[0])return;
      const file=el.files[0];
      if(!/\.(csv|tsv|txt)$/i.test(file.name)||file.size>256000)return warn('只支持 256 KB 以内的 UTF-8 文本、CSV 和 TSV 文件。');
      try{
        const text=await file.text();
        if(!el.isConnected||!view.open||el.files[0]!==file)return;
        if(text.length>64000||/[\u0000\uFFFD]/.test(text))return warn('请检查 UTF-8 编码并限制在 64,000 个字符内。');
        view.querySelector('#tr-raw').value=text;
        view.querySelector('#tr-list-error').textContent='';
      }catch{if(el.isConnected)warn('读取失败，请复制文本或手动输入。')}
    }
    return {render,action,change,clear(){draft=null}};
  }
  window.PathlessWordLists={match,editor};
})();

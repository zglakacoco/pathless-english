(() => {
  const escape = s => String(s ?? '').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const cards = window.PathlessSkillCards;
  function entries(word) {
    const w=word.toLowerCase().trim(), rows=[];
    const c=cards.find(x=>x[0]===w);
    if(c) rows.push([c[2],c[4],c[3],c[5],c[11],c[12]]);
    for(const [key,def,zh,pos] of window.PathlessOfflineDictionary||[]) if(key===w) rows.push([pos,def,zh]);
    for(const [key,zh,def,line] of window.PATHLESS_VOCAB||[]) if(key===w) rows.push(['',def,zh,line.replace('___',key)]);
    for(const group of window.PathlessTopicGroups||[]) for(const x of group.words) if(x.word.toLowerCase()===w) rows.push(['',x.definition,x.meaning,x.sentence||x.passages?.[0]]);
    const seen=new Set();return rows.filter(r=>r[1]&&!seen.has(r[1])&&seen.add(r[1]));
  }
  function render(word,rows){
    return '<h3>'+escape(word)+'</h3><button type="button" class="btn secondary" data-pronounce="'+escape(word)+'">听发音</button>'+rows.map(([pos,def,zh,line,note,family])=>'<p><b>'+escape(pos)+'</b> '+escape(def)+'<br>'+escape(zh)+'</p>'+(line?'<blockquote>'+escape(line.replace(/[{}\[\]]/g,'')).replaceAll('___',escape(word))+'</blockquote>':'')+(note?'<p>'+escape(note)+'</p>':'')+(family?'<small>关联词形 · '+escape(family)+'</small>':'')).join('');
  }
  // Rank dictionary senses by how well they match this question's explanation, so a
  // generic sense (charge = accusation) never leads when the question tests another one.
  const stop=new Set('that this with from have been their there which what when where about into than then them they will would could should also some such only other more most very used uses using thing things something someone'.split(' '));
  function score(row,detail){
    const d=String(detail||'').toLowerCase(),zh=String(row[2]||''),en=String(row[1]||'').toLowerCase();let n=0;
    for(let i=0;i<zh.length-1;i++){const bi=zh.slice(i,i+2);if(/^[\u4e00-\u9fff]{2}$/.test(bi)&&d.includes(bi))n+=2}
    for(const t of en.match(/[a-z]{4,}/g)||[])if(!stop.has(t)&&new RegExp('\\b'+t.slice(0,Math.max(4,t.length-2))).test(d))n++;
    return n;
  }
  function panel(word,detail,progress){
    const rows=entries(word).map(r=>[r,score(r,detail)]);
    const hit=rows.filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]).map(x=>x[0]),rest=rows.filter(x=>!x[1]).map(x=>x[0]);
    const head='<h3>'+escape(word)+'</h3><button type="button" class="btn secondary" data-pronounce="'+escape(word)+'">听发音</button>';
    const main=hit.length?render(word,hit).replace(/^<h3>.*?<\/button>/,''):'';
    const more=rest.length?'<details class="word-review-more"><summary>'+(hit.length?'其他义项':'查看词典义项')+'（本题考的是上面解析里的用法）</summary>'+render(word,rest).replace(/^<h3>.*?<\/button>/,'')+'</details>':'';
    return '<aside class="word-review"><small>答后精讲</small>'+head+'<p>'+escape(detail)+'</p>'+main+more+'<small>'+escape(progress)+'</small><p><button type="button" class="btn secondary" data-lex-entry="'+escape(word)+'">打开完整词条</button></p></aside>';
  }
  document.addEventListener('click',e=>{
    const button=e.target.closest('[data-pronounce]');if(!button)return;
    if(!window.speechSynthesis){button.textContent='当前设备无法朗读';return}
    const voice=new SpeechSynthesisUtterance(button.dataset.pronounce);voice.lang='en-US';
    voice.onerror=()=>{button.textContent='朗读未完成，点击重试'};speechSynthesis.cancel();speechSynthesis.speak(voice);
  });
  function mount(container){
    window.PathlessLexicon.mount(container);
  }
  window.PathlessWordReview={panel,mount};
})();

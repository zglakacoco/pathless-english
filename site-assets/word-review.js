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
  function panel(word,detail,progress){
    return '<aside class="word-review"><small>答后精讲</small>'+render(word,entries(word))+'<p>'+escape(detail)+'</p><small>'+escape(progress)+'</small><p><button type="button" class="btn secondary" data-lex-entry="'+escape(word)+'">打开完整词条</button></p></aside>';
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

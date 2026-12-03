(() => {
  const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const clean=s=>s.trim().toLowerCase().replace(/[’]/g,"'").replace(/\s+/g,' ');
  const aliases={'résum':'résumé','a.m':'a.m.','p.m':'p.m.'};
  const pos={n:'noun',v:'verb',a:'adjective',r:'adverb'};
  const form={p:'过去式',d:'过去分词',i:'现在分词','3':'第三人称单数',r:'比较级',t:'最高级',s:'复数','0':'原形'};
  const cache=new Map();
  function load(name){
    if(!cache.has(name))cache.set(name,fetch('/lexicon-'+name+'.json').then(r=>{if(!r.ok)throw Error();return r.json()}).catch(e=>{cache.delete(name);throw e}));
    return cache.get(name);
  }
  const link=w=>'<button type="button" class="lex-link" data-lex-entry="'+esc(w)+'">'+esc(w)+'</button>';
  const quote=t=>'<blockquote lang="en">'+esc(t)+'</blockquote>';
  const section=(title,body)=>body?'<section><h3>'+title+'</h3>'+body+'</section>':'';
  function teaching(rows){
    return rows.map(([def,zh,part,line,note,family])=>'<div class="lex-sense"><small>'+esc(part)+'</small><p lang="en"><strong>'+esc(def)+'</strong></p><p>'+esc(zh)+'</p>'+(line?quote(line):'')+(note?'<p>'+esc(note)+'</p>':'')+(family?'<small>关联词形 · '+esc(family)+'</small>':'')+'</div>').join('');
  }
  function reference(s){
    const [part,def,zh,examples,syn,ant,fam,upper]=s;
    const tags=[['近义',syn],['反义',ant],['派生',fam],['上位概念',upper]].filter(([,values])=>values.length).map(([name,values])=>'<div class="lex-rel"><small>'+name+'</small> '+values.map(link).join(' ')+'</div>').join('');
    return '<li><b>'+esc(def.replace(/; e\.g\.,?$/,''))+'</b>'+(zh.length?'<p>'+zh.map(esc).join(' · ')+'</p>':'')+(examples.length?'<small>同义组用例</small>'+examples.map(quote).join(''):'')+tags+'</li>';
  }
  function recall(word,entry){
    const sample=entry.t.find(row=>row[3]&&row[3].toLowerCase().includes(word));
    if(!sample)return '';
    const words=sample[3].split(/([^\p{L}’'-]+)/u);
    let changed=false;
    const masked=words.map(token=>{if(token.toLowerCase()===word){changed=true;return '_____'}return token}).join('');
    if(!changed)return '';
    return section('遮词回想','<p>'+esc(sample[1]||sample[0])+'</p>'+quote(masked)+'<details><summary>核对原句</summary>'+quote(sample[3])+'</details>');
  }
  function body(w,d){
    const senseSections=Object.entries(pos).map(([key,label])=>{const rows=d.s.filter(s=>s[0]===key);return rows.length?'<details><summary>'+label+' · '+rows.length+' 个义项</summary><ol>'+rows.map(reference).join('')+'</ol></details>':''}).join('');
    const published=d.q.map(([line,id,title])=>quote(line)+'<a href="https://www.gutenberg.org/ebooks/'+Number(id)+'" target="_blank" rel="noopener">'+esc(title)+'</a>').join('');
    const parallel=(d.b||[]).map(([line,zh,credit])=>{const id=credit.match(/#(\d+)/)?.[1];return quote(line)+'<p>'+esc(zh)+'</p><small><a href="https://tatoeba.org/en/sentences/show/'+id+'" target="_blank" rel="noopener">'+esc(credit)+'</a></small>'}).join('');
    const guide=d.g?'<div class="lex-guide" lang="en"><p class="lex-lead">'+esc(d.g[0])+'</p><p>'+esc(d.g[1])+'</p></div>':'';
    const forms=section('词形变化',d.f.map(([k,v])=>'<span class="lex-form">'+form[k]+' <b>'+esc(v)+'</b></span>').join(''));
    const definitions=(d.definitions||[]).map(([part,meaning,zh,line,related])=>{
      const forms=new Set([w,...d.f.map(([,value])=>value)]);
      const example=line.split(/([A-Za-z]+)/).map(token=>forms.has(token.toLowerCase())?'<strong>'+esc(token)+'</strong>':esc(token)).join('');
      const synonyms=related?'<div class="lex-rel"><small>近义词</small> '+related.split(', ').map(link).join(' ')+'</div>':'';
      return '<li><span class="lex-pos">'+esc(part)+'</span> <b lang="en">'+esc(meaning)+'</b><p>'+esc(zh)+'</p><blockquote lang="en">'+example+'</blockquote>'+synonyms+'</li>';
    }).join('');
    const senses=definitions?section('常用义项','<ol class="lex-definitions">'+definitions+'</ol>'):'';
    return '<header class="lex-title"><h2>'+esc(w)+'</h2><button type="button" data-pronounce="'+esc(w)+'">听发音</button></header>'+(d.i?'<p class="lex-ipa">美式 '+esc(d.i)+'</p>':'')+guide+senses+
      section('课程中的用法',teaching(d.t))+forms+
      section('搭配与辨析',d.usage?'<p>'+esc(d.usage[0])+'</p>'+quote(d.usage[1]):'')+section(definitions?'完整参考义项':'按词性查义',senseSections)+section('双语语境',parallel)+section('书中用例',published)+recall(w,d)+
      '<footer>课程释义来自 Pathless。参考释义与词汇关系来自 Princeton WordNet，中文对应词来自 Chinese Open WordNet。词形来自 ECDICT，美式音标来自 ipa-dict。 <a href="/lexicon-credits.json" target="_blank">资料署名与许可</a></footer>';
  }
  const dialog=document.createElement('dialog');dialog.className='lex-dialog';
  dialog.innerHTML='<div class="lex-top"><form><label>内置词典<input type="search" required placeholder="搜索英文单词或词组" aria-label="搜索英文单词或词组" list="lex-matches"></label><datalist id="lex-matches"></datalist><button class="btn">查词</button></form><button type="button" class="btn secondary" data-close>关闭</button></div><article aria-live="polite"></article>';
  document.body.append(dialog);
  const input=dialog.querySelector('input'),article=dialog.querySelector('article');let serial=0,keys=[];
  async function open(raw=''){
    const token=++serial,w=aliases[clean(raw)]||clean(raw);input.value=w;
    if(!dialog.open)dialog.showModal();dialog.scrollTop=0;
    load('index').then(x=>{keys=x}).catch(()=>{});
    if(!w){article.textContent='';input.focus();return}
    article.textContent='正在加载 '+w+'…';
    try{
      const shard=/^[a-z]/.test(w)?w[0]:'other';
      const data=/^[a-z]/.test(w)?await load(shard):{};
      if(token!==serial)return;
      if(Object.hasOwn(data,w)){article.innerHTML=body(w,data[w]);return}
      const raw=await window.PathlessReferenceLookup?.(w);if(token!==serial)return;
      if(raw?.entry){const e=raw.entry;article.innerHTML='<h2>'+esc(w)+'</h2><button data-pronounce="'+esc(w)+'">听发音</button><p>'+esc(e.phonetic)+'</p>'+teaching(e.senses.map(s=>[s.definition,s.meaning,s.pos,s.example]))+'<footer><a href="https://en.wiktionary.org/wiki/'+encodeURIComponent(w)+'">Wiktionary</a> · FreeDictionaryAPI · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a></footer>';return}
      article.textContent=raw?.missing?'暂未收录该词。可以尝试词根或另一种拼写。':'暂时无法补充在线词条。请稍后重试。';
    }catch{if(token===serial)article.textContent='词典加载失败，请再次点击查词。'}
  }
  input.oninput=()=>{const q=clean(input.value);dialog.querySelector('datalist').innerHTML=q?keys.filter(w=>w.startsWith(q)).slice(0,15).map(w=>'<option value="'+esc(w)+'"></option>').join(''):''};
  dialog.querySelector('form').onsubmit=e=>{e.preventDefault();open(input.value)};
  dialog.querySelector('[data-close]').onclick=()=>dialog.close();
  document.addEventListener('click',e=>{const b=e.target.closest('[data-lex-entry]');if(b)open(b.dataset.lexEntry)});
  function mount(host){
    host.innerHTML='<div class="lex-discovery"><div><small>每日一词</small><button type="button" class="lex-daily">查看今日词条</button><p class="lex-daily-line" lang="en"></p></div><button type="button" class="btn secondary" data-lex-entry="">打开内置词典</button></div>';
    const b=host.querySelector('.lex-daily');
    load('index').then(list=>{const day=Math.floor((Date.now()+8*3600000)/86400000),w=list[(day*997)%list.length];b.textContent=w;b.dataset.lexEntry=w;return load(w[0]).then(shard=>{const d=shard[w];host.querySelector('.lex-daily-line').textContent=d.g?.[0]||d.t.find(t=>t[3])?.[3]||d.b?.[0]?.[0]||d.q[0]?.[0]||d.s.find(s=>s[3].length)?.[3][0]||''})}).catch(()=>{b.textContent='打开词典';b.dataset.lexEntry=''});
  }
  window.PathlessLexicon={open,mount};
})();

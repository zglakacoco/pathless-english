/* Deterministic packaging. The editorial source is plain UTF-8; no text is
   requested from a remote service during build or study. */
import {readFileSync,readdirSync} from 'node:fs';
const source='content/atlas';
const norm=s=>s.normalize('NFKC').trim().toLowerCase().replace(/\s+/g,' ');
const keyText=s=>norm(s).replace(/[^a-z0-9~]/g,'');
const assert=(ok,msg)=>{if(!ok)throw Error('Atlas: '+msg)};
const hash=str=>{
  let value=7;
  for(const c of str)value=(Math.imul(value,31)+c.charCodeAt(0))>>>0;
  return value;
};
const stop=new Set('the of to a an in or on and at for by that one as with something someone person people who is not from place used having being your its some together very you can make give color colour colored coloured bird animal sport fruit team bird number direction sound a type kind belonging modal verb pronoun refers referring pointing indicating indicates form act action result speaker tool plant part word'.split(' '));
const tokens=s=>new Set(norm(s).split(/[^a-z]+/g).filter(w=>w.length>2&&!stop.has(w)).map(w=>w.replace(/(ing|ed|es|s)$/,'')));
const overlap=(a,b)=>{for(const w of a)if(b.has(w))return true;return false};
const letters=s=>new Set(s.replace(/自己|东西|[的地得了使人具备成为者中色第；，；（）、]/g,''));
const phoneticExceptions=/^(one|once|eu|uni(?:f|on|qu|t|v)|use|usual|util|utensil|unanim)/;
const articleSound=w=>/^(honest|honou?r|hour|heir)/.test(w)?1:phoneticExceptions.test(w)?0:Number(/^[aeiou]/.test(w));
const readRows=(dir,prefix)=>{
  const entries=[];
  for(const file of readdirSync(dir).filter(p=>p.startsWith(prefix)&&p.endsWith('.txt')).sort()){
    const lines=readFileSync(dir+'/'+file,'utf8').replace(/^\uFEFF/,'').split(/\r?\n/);
    for(const [i,line] of lines.entries()){
      if(!line.trim()||line.startsWith('#'))continue;
      entries.push({at:file+':'+(i+1),parts:line.split('|').map(x=>x.trim())});
    }
  }
  return entries;
};
function validateScene(text,word,at,seen){
  assert(text?.length>=13&&text.length<=225&&!/[<>{}|_\u0000-\u001F]/u.test(text),at+' invalid text '+text);
  assert((text.match(/~/g)||[]).length===1&&!/[a-z]~|~[a-z]/i.test(text),at+' missing or inflected blank');
  assert(!new RegExp('\\b'+word+'\\b','i').test(text),at+' answer leaked in sentence');
  assert(text.split(/\s+/).length>=4,at+' context too short');
  const article=text.match(/\b(an?)\s+~/i);
  if(article)assert(articleSound(word)===Number(article[1].toLowerCase()==='an'),at+' check article before '+word);
  const sig=keyText(text);
  assert(!seen.has(sig),at+' repeated frame');seen.add(sig);
}
function distractors(row,pool){
  // Match part of speech and approximate level, length, and (after a/an)
  // article sound. Exclude overlapping glosses, obvious aliases and words
  // already in the sentence. Use semantic groups only after these checks.
  const used=[row],selected=[];
  const start=hash('start:'+row.word)%pool.length;
  // Sample across the alphabet. Contiguous slices give the answer away
  // when all three distractors happen to start with the same letter.
  const rivals=Array.from({length:115},(_,i)=>pool[(start+Math.floor(pool.length*i/115))%pool.length]);
  for(const other of row.group||[])if(other!==row)rivals.push(other);
  const sameArticle=/\b(?:a|an)\s+~/i.test(row.text);
  const near=rivals.map(b=>[b,
    (row.priority?.has(b)?-12:row.group?.has(b)?-8:0)+(b.word[0]===row.word[0] ? -.18 : 0)+
    Math.min(3,Math.abs(row.word.length-b.word.length))*0.5+
    Math.abs(row.level-b.level)*1.3+Math.abs(row.def.length-b.def.length)/12+
    (hash(row.word+':'+b.word)%103)/103]).sort((a,b)=>a[1]-b[1]);
  function take(b){
    if(sameArticle&&articleSound(row.word)!==articleSound(b.word))return;
    if(used.some(a=>a.word===b.word||a.def===b.def||a.zh===b.zh||overlap(a.gloss,b.gloss)||
        overlap(a.chinese,b.chinese)||a.gloss.has(b.stem)||b.gloss.has(a.stem)||a.stem===b.stem||
        a.word.startsWith(b.word.slice(0,4))&&b.word.length>=4||
        b.word.startsWith(a.word.slice(0,4))&&a.word.length>=4))return;
    if(row.lineWords.has(b.word)||used.some(a=>a.excluded?.has(b.word)))return;
    used.push(b);selected.push(b.id);
  }
  for(const [b] of near){take(b);if(selected.length===3)break}
  if(selected.length<3)for(const b of pool){take(b);if(selected.length===3)break}
  assert(selected.length===3,'no distractors for '+row.word);
  return selected;
}
export function compileAtlas(dir=source,{minimum=8000}={}){
  const levels=JSON.parse(readFileSync('site-assets/word-levels.json','utf8'));
  const seen=new Set(),filled=new Set(),byWord=new Map(),byPos=new Map();
  for(const {parts,at} of readRows(dir,'words-')){
    const [word,meaning,def,text]=parts;
    assert(parts.length===4&&/^[a-z]{1,28}$/.test(word),at+' headword or columns');
    assert(!byWord.has(word),at+' duplicate '+word);
    assert(/^[nvarp][\u3400-\u9fff]/.test(meaning)&&meaning.length<=35,at+' translation or POS');
    assert(def.length>=3&&def.length<=125&&/[a-z]/i.test(def)&&!/[<>{}~\u3400-\u9fff]/.test(def),at+' bad gloss');
    assert(!new RegExp('\\b'+word+'\\b','i').test(def),at+' answer leaked in definition');
    validateScene(text,word,at,seen);
    const full=keyText(text.replace('~',word));
    assert(!filled.has(full),at+' duplicate completed context');filled.add(full);
    const pos=meaning[0],zh=meaning.slice(1);
    const rank=levels[word]?.[0];
    // Only initial sorting buckets. They are not claimed exam or CEFR levels.
    const level=rank>0?(rank<=1550?1:rank<=3890?2:rank<=7600?3:4):
      levels[word]?(word.length<=5?2:3):word.length<6?2:word.length<=9?3:4;
    const item={word,pos,zh,def,text,level,gloss:tokens(def),chinese:letters(zh),stem:word.replace(/(ing|ed|es|s)$/,'')};
    byWord.set(word,item);
  }
  const records=[...byWord.values()].sort((a,b)=>a.word<b.word?-1:1);
  assert(records.length>=minimum,'only '+records.length+' unique headwords');
  assert(new Set(records.map(r=>norm(r.def))).size===records.length,'duplicate English gloss');
  const extraKeys=new Set();
  for(const {parts,at} of readRows(dir,'scenes-')){
    const [word,text]=parts,item=byWord.get(word);
    assert(parts.length===2&&item&&!extraKeys.has(word),at+' unmatched or duplicate alternate '+word);
    validateScene(text,word,at,seen);
    const full=keyText(text.replace('~',word));
    assert(!filled.has(full),at+' duplicate completed context');filled.add(full);
    item.extra=text;extraKeys.add(word);
  }
  for(const {parts,at} of readRows(dir,'focus-')){
    const [word,phrase,text,choices,why]=parts,row=byWord.get(word);
    assert(parts.length===5&&row&&!row.focus,at+' unmatched or duplicate focus '+word);
    const opts=choices.split('/');
    assert(!/[<>{}]/.test(parts.join('')),at+' forbidden focus markup');
    assert(opts.length===4&&new Set(opts.map(norm)).size===4&&opts.every(x=>x&&x.length<=38),at+' invalid choices');
    assert(text.includes(word)&&text.match(/~/g)?.length===1&&why.length>=8&&/[\u3400-\u9fff]/.test(why),at+' focus item incomplete');
    assert(phrase.includes(word)&&phrase.includes(opts[0]),at+' answer and phrase mismatch');
    const full=keyText(text.replace('~',opts[0]));
    assert(!filled.has(full),at+' duplicate completed collocation');filled.add(full);
    assert(!seen.has(keyText(text)),at+' repeated focus frame');seen.add(keyText(text));
    row.focus=[phrase,text,choices,why];
  }
  let notes=0;
  for(const {parts,at} of readRows(dir,'notes-')){
    const [word,quote,note]=parts,r=byWord.get(word);
    assert(parts.length===3&&r&&!r.note&&quote.length>=3&&r.text.includes(quote)&&!quote.includes('~'),at+' unmatched evidence');
    assert(note.length>=15&&/[\u3400-\u9fff]/.test(note),at+' short evidence note');
    r.note=[quote,note];notes++;
  }
  const themes=readRows(dir,'groups-');
  const priority=readRows(dir,'priority-');
  for(const {parts:[group],at} of [...themes,...priority]){
    const entries=group.split(/\s+/).map(w=>byWord.get(w)).filter(Boolean);
    for(const r of entries){
      r.group??=new Set();
      for(const s of entries)if(r.pos===s.pos&&r!==s){
        r.group.add(s);
        if(at.startsWith('priority-'))(r.priority??=new Set()).add(s);
      }
    }
  }
  for(const {parts:[group]} of readRows(dir,'exclude')){
    const words=group.split(/\s+/);
    for(const word of words){
      const r=byWord.get(word);if(!r)continue;
      r.excluded??=new Set();
      for(const w of words)r.excluded.add(w);
    }
  }
  for(const [id,row] of records.entries()){
    row.id=id;row.lineWords=new Set(norm(row.text+' '+(row.extra||'')).split(/[^a-z]/));
    if(!byPos.has(row.pos))byPos.set(row.pos,[]);
    byPos.get(row.pos).push(row);
  }
  const coverage=[0,0,0,0];
  const rows=records.map(r=>{
    const peers=distractors(r,byPos.get(r.pos));
    coverage[peers.filter(id=>r.group?.has(records[id])).length]++;
    return [r.word,r.pos+r.zh,r.def,r.text,r.level,peers,r.extra||'',r.focus||null,...(r.note?[r.note]:[])];
  });
  const focus=records.filter(r=>r.focus).length;
  if(minimum>=8000){
    assert(extraKeys.size===records.length,'every word requires an alternate scene');
    assert(focus>=150,'missing usage tasks');
    assert(notes>=100,'missing evidence notes');
    assert(!coverage[0],'some selections have no related distractor');
    assert(coverage[3]>=.80*records.length,'too many unrelated choice sets');
  }
  return {v:1,rows,scenes:extraKeys.size,focus,notes,coverage};
}

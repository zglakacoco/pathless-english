import {readFileSync,readdirSync} from 'node:fs';
const norm=s=>s.normalize('NFKC').toLowerCase().replace(/[^a-z0-9]/g,'');
const check=(ok,at)=>{if(!ok)throw Error('Sense pack: '+at)};
export function compileSenses(atlas,dir='content/senses',minimum=192){
  const words=new Set(atlas.rows.map(r=>r[0]));
  const families=new Map(),seen=new Set();
  for(const name of readdirSync(dir).filter(f=>/^senses-\d+\.txt$/.test(f)).sort()){
    const lines=readFileSync(dir+'/'+name,'utf8').trim().split(/\r?\n/);
    for(const [i,line] of lines.entries()){
      const [w,pos,def,phrase,explain,...scenes]=line.split('|');
      const at=name+':'+(i+1)+' '+w;
      check(words.has(w)&&scenes.length===4&&!/[<>~_\x00-\x1f]/.test(line),at+' shape or word');
      check(/^[nvarp][\u3400-\u9fff]/.test(pos)&&pos.length<38&&phrase.length>=3&&phrase.length<85&&explain.length>=12&&explain.length<=105,at+' usage');
      const literal=new RegExp('\\b'+w+'\\b','gi');
      check(def.split(' ').length>=3&&def.length<=100&&!def.match(literal),at+' gloss');
      for(const text of scenes){
        const cue=text.match(/\[([^\[\]{}]+)\]/);
        check(cue&&text.match(/[\[\]{}]/g)?.length===4&&cue[1].split(/\s+/).length<=10,at+' cue '+text);
        check(text.length>=13&&text.length<=235&&text.toLowerCase().includes('{'+w+'}')&&text.match(literal)?.length===1&&!/[a-z]\{|\}[a-z]/i.test(text),at+' surface '+text);
        const sig=norm(text);check(!seen.has(sig),at+' duplicate sentence');seen.add(sig);
      }
      if(!families.has(w))families.set(w,[]);
      families.get(w).push([pos,def,phrase,explain,...scenes]);
    }
  }
  check(families.size>=minimum,'insufficient families');
  for(const [w,group] of families){
    check(group.length===4&&new Set(group.map(x=>x[0].slice(1))).size===4&&new Set(group.map(x=>norm(x[1]))).size===4,w+' needs four distinct readings');
  }
  return {version:1,families:[...families],contexts:seen.size};
}
